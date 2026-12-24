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
        initializeDefaultBalance?: boolean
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
    if (needCheckBalance && options?.initializeDefaultBalance !== false) {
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
        `SELECT balance, enabled, review_status FROM address_sender WHERE address = ?`
    ).bind(address).first<{ balance: number, enabled: number, review_status: string | null }>();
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
    const default_balance = getIntValue(c.env.DEFAULT_SEND_BALANCE, 0);
    if (default_balance > 0) {
        await ensureDefaultSendBalance(c, address);
        const { balance, uninitialized } = await getSendBalanceState(c, address, {
            initializeDefaultBalance: false,
        });
        if (balance && balance > 0) {
            return { status: 'ok' };
        }
        if (!uninitialized) {
            return { status: 'already_requested' };
        }
    }
    try {
        const { success } = await c.env.DB.prepare(
            `INSERT INTO address_sender (address, balance, enabled, review_status) VALUES (?, 0, 0, 'pending')`
        ).bind(address).run();
        if (!success) {
            return { status: 'operation_failed' };
        }
    } catch (e) {
        const message = (e as Error).message;
        if (message && message.includes("UNIQUE")) {
            return { status: 'already_requested' };
        }
        return { status: 'operation_failed' };
    }
    return { status: 'ok' };
}
