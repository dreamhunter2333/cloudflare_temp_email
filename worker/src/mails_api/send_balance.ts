import { Context } from 'hono'

import { CONSTANTS } from '../constants'
import { getBooleanValue, getJsonSetting, getIntValue, getSplitStringListValue } from '../utils'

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
    if (getBooleanValue(c.env.DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE)) {
        await c.env.DB.prepare(
            `INSERT INTO address_sender (address, balance, enabled, review_status)
            SELECT a.name, ?, 1, 'reviewed' FROM address a
            JOIN users_address ua ON ua.address_id = a.id
            JOIN users u ON u.id = ua.user_id
            WHERE a.name = ?
            ON CONFLICT(address) DO NOTHING`
        ).bind(default_balance, address).run();
        return;
    }
    // Auto-initialize a sender row only when one does not exist yet.
    // Existing rows — including admin-disabled ones — are never touched.
    await c.env.DB.prepare(
        `INSERT INTO address_sender (address, balance, enabled, review_status) VALUES (?, ?, 1, 'reviewed')
        ON CONFLICT(address) DO NOTHING`
    ).bind(address, default_balance).run();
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
    mailboxId?: number | null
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
    if (needCheckBalance) {
        await ensureDefaultSendBalance(c, address);
    }
    if (isNoLimitSender) {
        return {
            isNoLimitSender: true,
            needCheckBalance: false,
            balance: 99999,
        };
    }
    const sender = await c.env.DB.prepare(
        `SELECT s.balance, s.enabled, s.review_status, a.id AS mailbox_id
         FROM address_sender s LEFT JOIN address a ON a.name = s.address WHERE s.address = ?`
    ).bind(address).first<{ balance: number, enabled: number, review_status: string | null, mailbox_id: number | null }>();
    return {
        isNoLimitSender: false,
        needCheckBalance: needCheckBalance,
        mailboxId: sender?.mailbox_id,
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
    const { success } = await c.env.DB.prepare(
        `INSERT INTO address_sender (address, balance, enabled, review_status)
         SELECT name, 0, 0, 'pending' FROM address WHERE name = ?
         ON CONFLICT(address) DO UPDATE SET review_status = 'pending'
         WHERE address_sender.review_status = 'revoked'`
    ).bind(address).run();
    if (!success) {
        return { status: 'operation_failed' };
    }
    return { status: 'ok' };
}
