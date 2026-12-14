import { Context } from 'hono'
import { createAddressToken } from '../address_auth';

import i18n from '../i18n'
import { getBooleanValue, trimLower } from '../utils'
import { newAddress, handleListQuery } from '../common'
import { shouldRejectExpiryInput } from '../utils/address_expiry'
import { unbindTelegramByAddress } from '../telegram_api/common'

const listAddresses = async (c: Context<HonoCustomType>) => {
    const { limit, offset, query, sort_by, sort_order } = c.req.query();
    const allowedSortColumns: Record<string, string> = {
        'id': 'a.id',
        'name': 'a.name',
        'created_at': 'a.created_at',
        'updated_at': 'a.updated_at',
        'source_meta': 'a.source_meta',
        'mail_count': 'mail_count',
        'send_count': 'send_count',
    };
    const sortColumn = Object.hasOwn(allowedSortColumns, sort_by) ? allowedSortColumns[sort_by] : 'a.id';
    const sortDirection = sort_order === 'ascend' ? 'asc' : 'desc';
    const orderBy = `${sortColumn} ${sortDirection}`;
    if (query) {
        // D1 caps LIKE pattern length at 50 bytes; fall back to instr() for
        // longer queries to avoid "LIKE or GLOB pattern too complex" (#956).
        const useInstr = new TextEncoder().encode(query).length + 2 > 50;
        const whereClause = useInstr ? `instr(name, ?) > 0` : `name like ?`;
        const param = useInstr ? query : `%${query}%`;
        return await handleListQuery(c,
            `SELECT a.*,`
            + ` (SELECT COUNT(*) FROM raw_mails WHERE address = a.name) AS mail_count,`
            + ` (SELECT COUNT(*) FROM sendbox WHERE address = a.name) AS send_count`
            + ` FROM address a`
            + ` where ${whereClause}`,
            `SELECT count(*) as count FROM address where ${whereClause}`,
            [param], limit, offset, orderBy, ['password']
        );
    }
    return await handleListQuery(c,
        `SELECT a.*,`
        + ` (SELECT COUNT(*) FROM raw_mails WHERE address = a.name) AS mail_count,`
        + ` (SELECT COUNT(*) FROM sendbox WHERE address = a.name) AS send_count`
        + ` FROM address a`,
        `SELECT count(*) as count FROM address`,
        [], limit, offset, orderBy, ['password']
    );
};

const createNewAddress = async (c: Context<HonoCustomType>) => {
    const { name, domain, enablePrefix, customPrefix, randomNameLength, enableRandomSubdomain, expiresAt } = await c.req.json();
    const msgs = i18n.getMessagesbyContext(c);
    if (!name && randomNameLength === undefined) {
        return c.text(msgs.RequiredFieldMsg, 400)
    }
    if (shouldRejectExpiryInput(c, expiresAt)) {
        return c.text(msgs.AddressExpiryDisabledMsg, 403)
    }
    if (customPrefix !== undefined && (typeof customPrefix !== 'string'
        || !/^[a-z0-9_-]{1,34}$/.test(trimLower(customPrefix)))) {
        return c.text(msgs.InvalidCustomAddressPrefixMsg, 400);
    }
    try {
        const res = await newAddress(c, {
            name: name ?? '', domain, enablePrefix, randomNameLength,
            enableRandomSubdomain: getBooleanValue(enableRandomSubdomain),
            checkLengthByConfig: false,
            addressPrefix: enablePrefix ? customPrefix : undefined,
            checkAllowDomains: false,
            enableCheckNameRegex: false,
            sourceMeta: 'admin',
            expiresAt,
        });
        return c.json(res);
    } catch (e) {
        return c.text(`${msgs.FailedCreateAddressMsg}: ${(e as Error).message}`, 400)
    }
};

const deleteAddress = async (c: Context<HonoCustomType>) => {
    const msgs = i18n.getMessagesbyContext(c);
    const { id } = c.req.param();
    const address = await c.env.DB.prepare(
        `SELECT name FROM address WHERE id = ?`
    ).bind(id).first<string>('name');
    if (address) await unbindTelegramByAddress(c, address);
    // single batch runs as one transaction: rows keyed by address name are
    // deleted first and the address row last, so the name subqueries still
    // resolve and a failed statement rolls back the whole deletion
    const results = await c.env.DB.batch([
        c.env.DB.prepare(
            `DELETE FROM raw_mails WHERE address IN`
            + ` (select name from address where id = ?) `
        ).bind(id),
        c.env.DB.prepare(
            `DELETE FROM address_sender WHERE address IN`
            + ` (select name from address where id = ?) `
        ).bind(id),
        c.env.DB.prepare(
            `DELETE FROM sendbox WHERE address IN`
            + ` (select name from address where id = ?) `
        ).bind(id),
        c.env.DB.prepare(
            `DELETE FROM auto_reply_mails WHERE address IN`
            + ` (select name from address where id = ?) `
        ).bind(id),
        c.env.DB.prepare(
            `DELETE FROM users_address WHERE address_id = ?`
        ).bind(id),
        c.env.DB.prepare(
            `DELETE FROM address WHERE id = ? `
        ).bind(id),
    ]);
    const success = results.every((result) => result.success);
    if (!success) {
        return c.text(msgs.OperationFailedMsg, 500)
    }
    return c.json({ success })
};

const clearInbox = async (c: Context<HonoCustomType>) => {
    const msgs = i18n.getMessagesbyContext(c);
    const { id } = c.req.param();
    const { success: mailSuccess } = await c.env.DB.prepare(
        `DELETE FROM raw_mails WHERE address IN`
        + ` (select name from address where id = ?) `
    ).bind(id).run();
    if (!mailSuccess) {
        return c.text(msgs.OperationFailedMsg, 500)
    }
    return c.json({ success: mailSuccess });
};

const clearSentItems = async (c: Context<HonoCustomType>) => {
    const msgs = i18n.getMessagesbyContext(c);
    const { id } = c.req.param();
    const { success: sendboxSuccess } = await c.env.DB.prepare(
        `DELETE FROM sendbox WHERE address IN`
        + ` (select name from address where id = ?) `
    ).bind(id).run();
    if (!sendboxSuccess) {
        return c.text(msgs.OperationFailedMsg, 500)
    }
    return c.json({ success: sendboxSuccess });
};

const showPassword = async (c: Context<HonoCustomType>) => {
    const { id } = c.req.param();
    const name = await c.env.DB.prepare(
        `SELECT name FROM address WHERE id = ? `
    ).bind(id).first<string>("name");
    if (!name) return c.text(i18n.getMessagesbyContext(c).AddressNotFoundMsg, 404);
    const jwt = await createAddressToken(c, name, Number(id));
    return c.json({ jwt });
};

const resetPassword = async (c: Context<HonoCustomType>) => {
    const msgs = i18n.getMessagesbyContext(c);
    const { id } = c.req.param();
    const { password } = await c.req.json();
    // NOTE: Keep the admin API field as password, but the value is a frontend SHA-256 hash.
    if (!getBooleanValue(c.env.ENABLE_ADDRESS_PASSWORD)) {
        return c.text(msgs.PasswordChangeDisabledMsg, 403);
    }
    if (!password) {
        return c.text(msgs.NewPasswordRequiredMsg, 400);
    }
    const { success } = await c.env.DB.prepare(
        `UPDATE address SET password = ?, updated_at = datetime('now') WHERE id = ?`
    ).bind(password, id).run();
    if (!success) {
        return c.text(msgs.FailedUpdatePasswordMsg, 500);
    }
    return c.json({ success: true });
};

export default {
    listAddresses, createNewAddress, deleteAddress, clearInbox, clearSentItems,
    showPassword, resetPassword
};
