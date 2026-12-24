import { Context } from 'hono'

import i18n from '../i18n'
import { sendAdminInternalMail } from '../email/storage'
import { handleListQuery } from '../common'

const list = async (c: Context<HonoCustomType>) => {
    const { address, limit, offset } = c.req.query();
    if (address) {
        return await handleListQuery(c,
            `SELECT * FROM address_sender where address = ? `,
            `SELECT count(*) as count FROM address_sender where address = ? `,
            [address], limit, offset
        );
    }
    return await handleListQuery(c,
        `SELECT * FROM address_sender `,
        `SELECT count(*) as count FROM address_sender `,
        [], limit, offset
    );
};

const update = async (c: Context<HonoCustomType>) => {
    const msgs = i18n.getMessagesbyContext(c);
    const { address_id, balance, enabled } = await c.req.json();
    if (!address_id) {
        return c.text(msgs.InvalidAddressIdMsg, 400)
    }
    const address = await c.env.DB.prepare(
        `SELECT address FROM address_sender WHERE id = ? AND review_status IS NOT 'revoked'`
    ).bind(address_id).first<string>('address');
    if (!address) {
        return c.text(msgs.InvalidAddressIdMsg, 409)
    }
    const { success } = await c.env.DB.prepare(
        `UPDATE address_sender SET enabled = ?, balance = ?, review_status = 'reviewed' WHERE id = ?`
    ).bind(enabled ? 1 : 0, balance, address_id).run();
    if (!success) {
        return c.text(msgs.OperationFailedMsg, 500)
    }
    await sendAdminInternalMail(
        c, address, "Account Send Access Updated",
        `Your send access has been ${enabled ? "enabled" : "disabled"}, balance: ${balance}`
    );
    return c.json({ success });
};

const remove = async (c: Context<HonoCustomType>) => {
    const { id } = c.req.param();
    const { success } = await c.env.DB.prepare(
        `DELETE FROM address_sender WHERE id = ? `
    ).bind(id).run();
    return c.json({ success });
};

export default { list, update, remove };
