import { Context } from "hono";
import { Jwt } from "hono/utils/jwt";
import { validateAddressPayload, verifyAddressToken } from '../address_auth';
import { CONSTANTS } from "../constants";
import { getBooleanValue, getIntValue, getJsonSetting, isAddressCountLimitReached } from "../utils";
import { commonGetUserRole, deleteAddressWithData, newAddress } from "../common";
import { generateRandomName } from "../utils/address_creation";
import { LocaleMessages } from "../i18n/type";
import i18n from '../i18n';
import { createAndBindUserMailbox } from "../user_api/user_mailbox";
import { clearTelegramPushOwner, setTelegramPushOwner } from "./push";

export type TelegramLinkedUser = {
    user_id: number;
    user_email: string;
};

export const getTelegramLinkedUser = async (
    c: Context<HonoCustomType>, telegramId: string
): Promise<TelegramLinkedUser | null> => {
    const row = await c.env.DB.prepare(
        `SELECT id, user_email FROM users WHERE telegram_id = ?`
    ).bind(telegramId).first<{ id: number; user_email: string }>();
    return row ? { user_id: row.id, user_email: row.user_email } : null;
};

export const getTelegramBoundAddressesByUserId = async (
    c: Context<HonoCustomType>, userId: number
): Promise<{ address: string; address_id: number }[]> => {
    const { results } = await c.env.DB.prepare(
        `SELECT a.name AS address, a.id AS address_id`
        + ` FROM address a JOIN users_address ua ON ua.address_id = a.id`
        + ` WHERE ua.user_id = ? ORDER BY a.id DESC`
    ).bind(userId).all<{ address: string; address_id: number }>();
    return results || [];
};

export const linkTelegramUser = async (
    c: Context<HonoCustomType>, telegramId: string, token: string
): Promise<TelegramLinkedUser> => {
    const msgs = i18n.getMessagesbyContext(c);
    const rawToken = (token || '').trim().replace(/^Bearer\s+/i, '');
    if (!rawToken) {
        throw new Error(msgs.TgLoginFailedMsg);
    }
    let payload: Record<string, unknown>;
    try {
        payload = await Jwt.verify(rawToken, c.env.JWT_SECRET, "HS256") as Record<string, unknown>;
    } catch {
        throw new Error(msgs.TgLoginFailedMsg);
    }
    const userId = Number(payload?.user_id);
    if (!Number.isSafeInteger(userId) || userId <= 0 || typeof payload?.user_email !== 'string') {
        throw new Error(msgs.TgLoginFailedMsg);
    }
    const exp = Number(payload?.exp || 0);
    if (!exp || exp < Math.floor(Date.now() / 1000)) {
        throw new Error(msgs.UserTokenExpiredMsg);
    }
    const user = await c.env.DB.prepare(
        `SELECT id, user_email FROM users WHERE id = ?`
    ).bind(userId).first<{ id: number; user_email: string }>();
    if (!user) {
        throw new Error(msgs.UserNotFoundMsg);
    }
    const existing = await c.env.DB.prepare(
        `SELECT id FROM users WHERE telegram_id = ? AND id != ?`
    ).bind(telegramId, user.id).first<number>("id");
    if (existing) {
        throw new Error(msgs.OperationFailedMsg);
    }
    await c.env.DB.prepare(
        `UPDATE users SET telegram_id = ?, updated_at = datetime('now') WHERE id = ?`
    ).bind(telegramId, user.id).run();
    const rows = await getTelegramBoundAddressesByUserId(c, user.id);
    for (const row of rows) {
        await setTelegramPushOwner(c, row.address, telegramId);
    }
    return { user_id: user.id, user_email: user.user_email };
};

export const unlinkTelegramUser = async (
    c: Context<HonoCustomType>, telegramId: string
): Promise<TelegramLinkedUser | null> => {
    const user = await getTelegramLinkedUser(c, telegramId);
    if (!user) {
        return null;
    }
    const rows = await getTelegramBoundAddressesByUserId(c, user.user_id);
    for (const row of rows) {
        await clearTelegramPushOwner(c, row.address, telegramId);
    }
    await c.env.DB.prepare(
        `UPDATE users SET telegram_id = NULL, updated_at = datetime('now') WHERE id = ? AND telegram_id = ?`
    ).bind(user.user_id, telegramId).run();
    return user;
};

export const getTelegramAddressData = async (
    c: Context<HonoCustomType>, telegramId: string, msgs: LocaleMessages
): Promise<{
    addressList: string[], addressIdMap: Record<string, number>,
    invalidJwtList: string[]
}> => {
    const linked = await getTelegramLinkedUser(c, telegramId);
    if (linked) {
        const rows = await getTelegramBoundAddressesByUserId(c, linked.user_id);
        const addressList = rows.map((row) => row.address);
        const addressIdMap: Record<string, number> = {};
        for (const row of rows) {
            addressIdMap[row.address] = row.address_id;
        }
        return { addressList, addressIdMap, invalidJwtList: [] };
    }
    const jwtList = await c.env.KV.get<string[]>(`${CONSTANTS.TG_KV_PREFIX}:${telegramId}`, 'json') || [];
    return await jwtListToAddressData(c, jwtList, msgs);
};

const createTelegramBindingToken = (c: Context<HonoCustomType>, address: string, addressId: number) =>
    Jwt.sign({ type: 'telegram_binding', address, address_id: addressId }, c.env.JWT_SECRET, 'HS256');

// Only for tokens read from the authenticated Telegram user's stored bindings.
export const verifyTelegramBindingToken = async (c: Context<HonoCustomType>, token: string) => {
    const payload = await Jwt.verify(token, c.env.JWT_SECRET, { alg: 'HS256', exp: false });
    const identity = payload.type === undefined || payload.type === 'telegram_binding'
        || payload.type === 'address_password_login'
        ? await validateAddressPayload(c, payload)
        : null;
    if (!identity) throw new Error(i18n.getMessagesbyContext(c).InvalidAddressCredentialMsg);
    return identity;
};

export const tgUserNewAddress = async (
    c: Context<HonoCustomType>, userId: string, address: string,
    msgs: LocaleMessages,
    enableRandomSubdomain: boolean = false
): Promise<{ address: string, jwt: string, password?: string | null, address_id: number }> => {
    if (c.env.RATE_LIMITER) {
        const { success } = await c.env.RATE_LIMITER.limit(
            { key: `${CONSTANTS.TG_KV_PREFIX}:${userId}` }
        )
        if (!success) {
            throw Error("Rate limit exceeded")
        }
    }
    // Parse address parameter - handle empty or whitespace-only address
    const trimmedAddress = address ? address.trim() : "";
    const [name, domain] = trimmedAddress.includes("@") ? trimmedAddress.split("@") : [trimmedAddress, null];

    const linked = await getTelegramLinkedUser(c, userId);
    if (linked) {
        const res = await createAndBindUserMailbox(c, linked, {
            name: name || null,
            domain: domain ?? null,
            enableRandomSubdomain,
            sourceMeta: `tg:${userId}`,
        });
        await setTelegramPushOwner(c, res.address, userId);
        return res;
    }

    // Check if custom address names are disabled
    const disableCustomAddressName = getBooleanValue(c.env.DISABLE_CUSTOM_ADDRESS_NAME);

    const jwtList = await c.env.KV.get<string[]>(`${CONSTANTS.TG_KV_PREFIX}:${userId}`, 'json') || [];
    if (jwtList.length >= getIntValue(c.env.TG_MAX_ADDRESS, 5)) {
        throw Error(msgs.TgMaxAddressReachedMsg);
    }
    // Generate name if disabled or not provided
    const finalName = (!name || disableCustomAddressName) ? generateRandomName(c) : name;

    // check name block list
    const value = await getJsonSetting(c, CONSTANTS.ADDRESS_BLOCK_LIST_KEY);
    const blockList = (value || []) as string[];
    if (blockList.some((item) => finalName.includes(item))) {
        throw Error(`Name[${finalName}]is blocked`);
    }

    const res = await newAddress(c, {
        name: finalName,
        domain,
        enablePrefix: true,
        enableRandomSubdomain,
        sourceMeta: `tg:${userId}`
    });
    // for mail push to telegram
    const bindingToken = await createTelegramBindingToken(c, res.address, res.address_id);
    await c.env.KV.put(`${CONSTANTS.TG_KV_PREFIX}:${userId}`, JSON.stringify([...jwtList, bindingToken]));
    await c.env.KV.put(`${CONSTANTS.TG_KV_PREFIX}:${res.address}`, userId.toString());
    return res;
}

export const jwtListToAddressData = async (
    c: Context<HonoCustomType>, jwtList: string[],
    msgs: LocaleMessages
): Promise<{
    addressList: string[], addressIdMap: Record<string, number>,
    invalidJwtList: string[]
}> => {
    const addressList = [] as string[];
    const addressIdMap = {} as Record<string, number>;
    const invalidJwtList = [] as string[];
    for (const jwt of jwtList) {
        try {
            const { address, address_id } = await verifyTelegramBindingToken(c, jwt);
            addressList.push(address as string);
            addressIdMap[address as string] = address_id as number;
        } catch (e) {
            addressList.push(msgs.TgInvalidCredentialMsg);
            invalidJwtList.push(jwt);
            console.log(`Failed to get address list: ${(e as Error).message}`);
        }
    }
    return { addressList, addressIdMap, invalidJwtList };
}

export const bindTelegramAddress = async (
    c: Context<HonoCustomType>, userId: string, jwt: string,
    msgs: LocaleMessages
): Promise<string> => {
    const { address, address_id } = await verifyAddressToken(c, jwt);
    const linked = await getTelegramLinkedUser(c, userId);
    if (linked) {
        const existing = await c.env.DB.prepare(
            `SELECT user_id FROM users_address WHERE address_id = ?`
        ).bind(address_id).first<{ user_id: number }>();
        if (existing) {
            if (Number(existing.user_id) === linked.user_id) {
                await setTelegramPushOwner(c, address as string, userId);
                return address as string;
            }
            throw Error(msgs.AddressAlreadyBindedMsg);
        }
        const role = await commonGetUserRole(c, linked.user_id);
        if (await isAddressCountLimitReached(c, linked.user_id, role?.role)) {
            throw Error(msgs.MaxAddressCountReachedMsg);
        }
        const { success } = await c.env.DB.prepare(
            `INSERT INTO users_address (user_id, address_id) VALUES (?, ?)`
        ).bind(linked.user_id, address_id).run();
        if (!success) {
            throw Error(msgs.OperationFailedMsg);
        }
        await setTelegramPushOwner(c, address as string, userId);
        return address as string;
    }

    const jwtList = await c.env.KV.get<string[]>(`${CONSTANTS.TG_KV_PREFIX}:${userId}`, 'json') || [];
    const { addressIdMap } = await jwtListToAddressData(c, jwtList, msgs);
    if (address as string in addressIdMap) {
        await c.env.KV.put(`${CONSTANTS.TG_KV_PREFIX}:${address}`, userId.toString());
        return address as string;
    }
    if (jwtList.length >= getIntValue(c.env.TG_MAX_ADDRESS, 5)) {
        throw Error(msgs.TgMaxAddressReachedCleanMsg);
    }
    const bindingToken = await createTelegramBindingToken(c, address, address_id);
    await c.env.KV.put(`${CONSTANTS.TG_KV_PREFIX}:${userId}`, JSON.stringify([...jwtList, bindingToken]));
    // for mail push to telegram
    await c.env.KV.put(`${CONSTANTS.TG_KV_PREFIX}:${address}`, userId.toString());
    return address as string;
}

const getTelegramBindings = async (c: Context<HonoCustomType>, userId: string) => {
    const jwtList = await c.env.KV.get<string[]>(`${CONSTANTS.TG_KV_PREFIX}:${userId}`, 'json') || [];
    return Promise.all(jwtList.map(async (jwt) => {
        try {
            return { jwt, payload: await Jwt.verify(jwt, c.env.JWT_SECRET, { alg: 'HS256', exp: false }) };
        } catch (e) {
            console.log(`Unbind failed: ${(e as Error).message}`);
            return { jwt, payload: null };
        }
    }));
}

const removeTelegramBinding = async (
    c: Context<HonoCustomType>, userId: string, address: string,
    bindings: Awaited<ReturnType<typeof getTelegramBindings>>
): Promise<boolean> => {
    const newJwtList = bindings.filter(({ payload }) => payload?.address !== address).map(({ jwt }) => jwt);
    await c.env.KV.put(`${CONSTANTS.TG_KV_PREFIX}:${userId}`, JSON.stringify(newJwtList));
    const owner = await c.env.KV.get<string>(`${CONSTANTS.TG_KV_PREFIX}:${address}`);
    if (owner === userId) await c.env.KV.delete(`${CONSTANTS.TG_KV_PREFIX}:${address}`);
    return true;
}

export const unbindTelegramAddress = async (
    c: Context<HonoCustomType>, userId: string, address: string
): Promise<boolean> => {
    const msgs = i18n.getMessagesbyContext(c);
    const linked = await getTelegramLinkedUser(c, userId);
    if (linked) {
        const row = await c.env.DB.prepare(
            `SELECT a.id FROM address a JOIN users_address ua ON ua.address_id = a.id`
            + ` WHERE ua.user_id = ? AND a.name = ?`
        ).bind(linked.user_id, address).first<{ id: number }>();
        if (!row) {
            throw Error(msgs.TgAddressNotYoursMsg);
        }
        const { success } = await c.env.DB.prepare(
            `DELETE FROM users_address WHERE user_id = ? AND address_id = ?`
        ).bind(linked.user_id, row.id).run();
        if (!success) {
            throw Error(msgs.OperationFailedMsg);
        }
        await clearTelegramPushOwner(c, address, userId);
        return true;
    }
    const bindings = await getTelegramBindings(c, userId);
    for (const { payload } of bindings) {
        if (payload?.address !== address) continue;
        if (payload.type !== undefined && payload.type !== 'telegram_binding'
            && payload.type !== 'address_password_login') continue;
        try {
            if (!await validateAddressPayload(c, payload)) continue;
        } catch (e) {
            console.log(`Failed to validate Telegram binding: ${(e as Error).message}`);
            continue;
        }
        return await removeTelegramBinding(c, userId, address, bindings);
    }
    throw Error(msgs.TgAddressNotYoursMsg);
}

export const unbindTelegramByAddress = async (
    c: Context<HonoCustomType>, address: string
): Promise<boolean> => {
    if (!c.env.KV) return true;
    const userId = await c.env.KV.get<string>(`${CONSTANTS.TG_KV_PREFIX}:${address}`)
    if (userId) {
        const bindings = await getTelegramBindings(c, userId);
        return await removeTelegramBinding(c, userId, address, bindings);
    }
    return true;
}


export const deleteTelegramAddress = async (
    c: Context<HonoCustomType>, userId: string, address: string,
    msgs: LocaleMessages
): Promise<boolean> => {
    const linked = await getTelegramLinkedUser(c, userId);
    if (linked) {
        const row = await c.env.DB.prepare(
            `SELECT a.id FROM address a JOIN users_address ua ON ua.address_id = a.id`
            + ` WHERE ua.user_id = ? AND a.name = ?`
        ).bind(linked.user_id, address).first<{ id: number }>();
        if (!row) {
            throw Error(msgs.TgAddressNotYoursMsg);
        }
        await deleteAddressWithData(c, address, row.id);
        return true;
    }
    const jwtList = await c.env.KV.get<string[]>(`${CONSTANTS.TG_KV_PREFIX}:${userId}`, 'json') || [];
    const { addressIdMap } = await jwtListToAddressData(c, jwtList, msgs);
    if (!(address in addressIdMap)) {
        throw Error(msgs.TgAddressNotYoursMsg);
    }
    await deleteAddressWithData(c, null, addressIdMap[address])
    return true;
}
