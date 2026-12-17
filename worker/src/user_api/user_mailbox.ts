import { Context } from 'hono';

import i18n from '../i18n';
import { getBooleanValue, isAddressCountLimitReached } from '../utils';
import { commonGetUserRole, getAddressPrefix, newAddress } from '../common';
import { generateRandomName } from '../utils/address_creation';
import { syncTelegramPushForUserAddress } from '../telegram_api/push';

type UserMailboxPayload = {
    user_id: number;
    user_email: string;
};

type CreateUserMailboxOptions = {
    name?: string | null;
    domain?: string | null;
    enableRandomSubdomain?: boolean;
    expiresAt?: string | number | null;
    sourceMeta?: string | null;
};

const syncTelegramPush = async (
    c: Context<HonoCustomType>,
    userId: number,
    address: string
) => {
    await syncTelegramPushForUserAddress(c, userId, address);
};

export const createAndBindUserMailbox = async (
    c: Context<HonoCustomType>,
    userPayload: UserMailboxPayload,
    options: CreateUserMailboxOptions = {}
): Promise<{ address: string, jwt: string, password?: string | null, address_id: number }> => {
    const msgs = i18n.getMessagesbyContext(c);
    if (!getBooleanValue(c.env.ENABLE_USER_CREATE_EMAIL)) {
        throw new Error(msgs.NewAddressDisabledMsg);
    }
    const userId = Number(userPayload?.user_id);
    if (!Number.isSafeInteger(userId) || userId <= 0) {
        throw new Error(msgs.UserNotFoundMsg);
    }
    const userRow = await c.env.DB.prepare(
        `SELECT id, user_email FROM users WHERE id = ?`
    ).bind(userId).first<{ id: number; user_email: string }>();
    if (!userRow) {
        throw new Error(msgs.UserNotFoundMsg);
    }

    const role = await commonGetUserRole(c, userId);
    if (await isAddressCountLimitReached(c, userId, role?.role)) {
        throw new Error(msgs.MaxAddressCountReachedMsg);
    }

    c.set('userPayload', {
        user_id: userRow.id,
        user_email: userRow.user_email,
        exp: 0,
        iat: 0,
    } as UserPayload);

    let name = options.name?.trim() || '';
    if (!name || getBooleanValue(c.env.DISABLE_CUSTOM_ADDRESS_NAME)) {
        name = generateRandomName(c);
    }
    const addressPrefix = await getAddressPrefix(c);

    const res = await newAddress(c, {
        name,
        domain: options.domain,
        enablePrefix: true,
        enableRandomSubdomain: getBooleanValue(options.enableRandomSubdomain),
        checkLengthByConfig: true,
        addressPrefix,
        sourceMeta: options.sourceMeta ?? 'user_api',
        expiresAt: options.expiresAt ?? null,
    });

    try {
        const { success } = await c.env.DB.prepare(
            `INSERT INTO users_address (user_id, address_id) VALUES (?, ?)`
        ).bind(userId, res.address_id).run();
        if (!success) {
            throw new Error(msgs.OperationFailedMsg);
        }
    } catch (error) {
        try {
            await c.env.DB.prepare(`DELETE FROM address WHERE id = ?`).bind(res.address_id).run();
        } catch (cleanupError) {
            console.error('Failed to rollback address after bind failure:', cleanupError);
        }
        throw error;
    }

    await syncTelegramPush(c, userId, res.address);
    return res;
};

export const createUserMailbox = async (c: Context<HonoCustomType>) => {
    const msgs = i18n.getMessagesbyContext(c);
    if (!getBooleanValue(c.env.ENABLE_USER_CREATE_EMAIL)) {
        return c.text(msgs.NewAddressDisabledMsg, 403);
    }
    const userPayload = c.get('userPayload');
    const body = await c.req.json<{
        name?: string;
        domain?: string;
        enableRandomSubdomain?: boolean;
        expiresAt?: string | number | null;
    }>();
    try {
        const res = await createAndBindUserMailbox(c, userPayload, {
            name: body.name,
            domain: body.domain,
            enableRandomSubdomain: getBooleanValue(body.enableRandomSubdomain),
            expiresAt: body.expiresAt,
            sourceMeta: 'user_api',
        });
        return c.json(res);
    } catch (error) {
        return c.text(`${msgs.FailedCreateAddressMsg}: ${(error as Error).message}`, 400);
    }
};

export default { createUserMailbox };
