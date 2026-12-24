import { Context } from 'hono'

import { CONSTANTS } from '../constants'
import { getBooleanValue, getJsonSetting, getIntValue, getSplitStringListValue } from '../utils'

const hasReviewStatus = async (c: Context<HonoCustomType>) => {
    const { results } = await c.env.DB.prepare('PRAGMA table_info(address_sender)').all();
    return results.some(column => column.name === 'review_status');
}

export const getSendBalance = async (c: Context<HonoCustomType>) => {
    const { address } = c.get("jwtPayload");
    const { balance, reviewStatus, uninitialized } = await getSendBalanceState(c, address);
    return c.json({
        address,
        send_balance: balance || 0,
        send_access_status: reviewStatus,
        can_claim_send_balance: (uninitialized && getBooleanValue(c.env.DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE)
            && getIntValue(c.env.DEFAULT_SEND_BALANCE, 0) > 0 && !getBooleanValue(c.env.DISABLE_USER_SYSTEM)) || undefined,
    });
}

export const ensureDefaultSendBalance = async (
    c: Context<HonoCustomType>,
    address: string
): Promise<void> => {
    if (!address) {
        return;
    }
    const default_balance = getIntValue(c.env.DEFAULT_SEND_BALANCE, 0);
    if (default_balance <= 0) {
        return;
    }
    const review = await hasReviewStatus(c);
    const boundOnly = getBooleanValue(c.env.DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE);
    await c.env.DB.prepare(
        `INSERT INTO address_sender (address, balance, enabled${review ? ", review_status" : ""})
         SELECT a.name, ?, 1${review ? ", 'reviewed'" : ""} FROM address a
         ${boundOnly ? "JOIN users_address ua ON ua.address_id = a.id JOIN users u ON u.id = ua.user_id" : ""}
         WHERE a.name = ?
         ON CONFLICT(address) DO NOTHING`
    ).bind(default_balance, address).run();
}

export const getSendBalanceState = async (
    c: Context<HonoCustomType>,
    address: string,
    options?: {
        isAdmin?: boolean,
    }
): Promise<{
    isNoLimitSender: boolean,
    needCheckBalance: boolean,
    balance: number | null
    reviewStatus?: 'pending' | 'revoked'
    uninitialized?: boolean
}> => {
    const user_role = c.get("userRolePayload");
    const no_limit_roles = getSplitStringListValue(c.env.NO_LIMIT_SEND_ROLE);
    const is_no_limit_send_balance = typeof user_role === "string"
        && no_limit_roles.includes(user_role);
    const noLimitSendAddressList = is_no_limit_send_balance ?
        [] : await getJsonSetting(c, CONSTANTS.NO_LIMIT_SEND_ADDRESS_LIST_KEY) || [];
    const isNoLimitSendAddress = !!noLimitSendAddressList?.includes(address);
    const isNoLimitSender = is_no_limit_send_balance || isNoLimitSendAddress;
    const needCheckBalance = !options?.isAdmin && !isNoLimitSender;
    if (isNoLimitSender) {
        return {
            isNoLimitSender: true,
            needCheckBalance: false,
            balance: 99999,
        };
    }
    const readSender = () => c.env.DB.prepare(
        `SELECT * FROM address_sender WHERE address = ?`
    ).bind(address).first<{ balance: number, enabled: number, review_status?: string | null }>();
    let sender = await readSender();
    if (!sender && needCheckBalance && getIntValue(c.env.DEFAULT_SEND_BALANCE, 0) > 0) {
        await ensureDefaultSendBalance(c, address);
        sender = await readSender();
    }
    return {
        isNoLimitSender: false,
        needCheckBalance: needCheckBalance,
        balance: sender?.enabled === 1 ? sender.balance : null,
        reviewStatus: sender?.review_status === 'pending' || sender?.review_status === 'revoked'
            ? sender.review_status : undefined,
        uninitialized: !sender,
    };
}

export const requestSendMailAccess = async (
    c: Context<HonoCustomType>,
    address: string
): Promise<{
    status: 'ok' | 'already_requested' | 'operation_failed'
}> => {
    const { balance, uninitialized, reviewStatus } = await getSendBalanceState(c, address);
    if (balance && balance > 0) {
        return { status: 'ok' };
    }
    if (!uninitialized && reviewStatus !== 'revoked') {
        return { status: 'already_requested' };
    }
    const { success } = await c.env.DB.prepare(await hasReviewStatus(c) ?
        `INSERT INTO address_sender (address, balance, enabled, review_status)
         SELECT name, 0, 0, 'pending' FROM address WHERE name = ?
         ON CONFLICT(address) DO UPDATE SET review_status = 'pending'
         WHERE address_sender.review_status = 'revoked'` :
        `INSERT OR IGNORE INTO address_sender (address, balance, enabled)
         SELECT name, 0, 0 FROM address WHERE name = ?`
    ).bind(address).run();
    if (!success) {
        return { status: 'operation_failed' };
    }
    return { status: 'ok' };
}

export const prepareSendBalanceRedemption = async (
    c: Context<HonoCustomType>, address: string, amount: number
) => {
    const update = await hasReviewStatus(c) ?
        `balance = CASE WHEN review_status = 'revoked' THEN excluded.balance
                        ELSE COALESCE(address_sender.balance, 0) + excluded.balance END,
         enabled = CASE WHEN review_status IN ('revoked', 'pending') THEN 1 ELSE enabled END,
         review_status = CASE WHEN review_status IN ('revoked', 'pending') THEN 'reviewed' ELSE review_status END` :
        `balance = COALESCE(address_sender.balance, 0) + excluded.balance`;
    return c.env.DB.prepare(
        `INSERT INTO address_sender(address, balance, enabled)
         SELECT ?, ?, 1 WHERE changes() = 1
         ON CONFLICT(address) DO UPDATE SET ${update}`
    ).bind(address, amount);
}

export const prepareRevokeSender = async (
    c: Context<HonoCustomType>, condition: string, params: (string | number)[]
) => {
    const revoke = await hasReviewStatus(c) ? ", review_status = 'revoked'" : "";
    return c.env.DB.prepare(
        `UPDATE address_sender SET balance = 0, enabled = 0${revoke}
         WHERE address IN (SELECT name FROM address WHERE ${condition})`
    ).bind(...params);
}

export const updateSenderAccess = async (
    c: Context<HonoCustomType>, id: number, balance: number, enabled: boolean
) => {
    const review = await hasReviewStatus(c);
    const address = await c.env.DB.prepare(
        `SELECT address FROM address_sender WHERE id = ? AND ${review
            ? "review_status IS NOT 'revoked'"
            : "address IN (SELECT name FROM address)"}`
    ).bind(id).first<string>('address');
    if (!address) return null;
    const { success } = await c.env.DB.prepare(
        `UPDATE address_sender SET enabled = ?, balance = ?${review ? ", review_status = 'reviewed'" : ""} WHERE id = ?`
    ).bind(enabled ? 1 : 0, balance, id).run();
    return { address, success };
}
