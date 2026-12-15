import { Context } from 'hono';

import { CONSTANTS } from '../constants';

const pushKey = (address: string) => `${CONSTANTS.TG_KV_PREFIX}:${address}`;

export const setTelegramPushOwner = async (
    c: Context<HonoCustomType>,
    address: string,
    telegramId: string
): Promise<void> => {
    if (!c.env.KV) return;
    await c.env.KV.put(pushKey(address), telegramId);
};

export const clearTelegramPushOwner = async (
    c: Context<HonoCustomType>,
    address: string,
    telegramId?: string | null
): Promise<void> => {
    if (!c.env.KV) return;
    if (!telegramId) {
        await c.env.KV.delete(pushKey(address));
        return;
    }
    const owner = await c.env.KV.get(pushKey(address));
    if (owner === telegramId) {
        await c.env.KV.delete(pushKey(address));
    }
};

export const syncTelegramPushForUserAddress = async (
    c: Context<HonoCustomType>,
    userId: number,
    address: string
): Promise<void> => {
    if (!c.env.KV) return;
    try {
        const row = await c.env.DB.prepare(
            `SELECT telegram_id FROM users WHERE id = ?`
        ).bind(userId).first<{ telegram_id?: string | null }>();
        if (row?.telegram_id) {
            await setTelegramPushOwner(c, address, row.telegram_id);
        }
    } catch (error) {
        console.error('Failed to sync Telegram push owner:', error);
    }
};

export const clearTelegramPushForUserAddress = async (
    c: Context<HonoCustomType>,
    userId: number,
    address: string
): Promise<void> => {
    if (!c.env.KV) return;
    try {
        const row = await c.env.DB.prepare(
            `SELECT telegram_id FROM users WHERE id = ?`
        ).bind(userId).first<{ telegram_id?: string | null }>();
        if (row?.telegram_id) {
            await clearTelegramPushOwner(c, address, row.telegram_id);
        }
    } catch (error) {
        console.error('Failed to clear Telegram push owner:', error);
    }
};
