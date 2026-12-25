import { Context } from "hono";
import { junkFolderAvailable, mailFolderSource } from '../email/storage';
import { handleMailListQuery } from "../common";
import { resolveRawEmailRow } from "../gzip";

export default {
    getMails: async (c: Context<HonoCustomType>) => {
        const { address, limit, offset, folder } = c.req.query();
        // Only admins can search the original destination of unassigned Junk.
        // The two disjoint index scans merge in rowid order without a sort.
        if (address && folder === 'junk' && await junkFolderAvailable(c.env)) {
            const assigned = 'FROM raw_mails WHERE address = ? AND is_junk = 1';
            const unassigned = 'FROM raw_mails WHERE unassigned_recipient = ? AND is_junk = 1';
            return await handleMailListQuery(c,
                `SELECT * ${assigned} UNION ALL SELECT * ${unassigned}`,
                `SELECT (SELECT count(*) ${assigned}) + (SELECT count(*) ${unassigned}) AS count`,
                [address, address], limit, offset
            );
        }
        const source = await mailFolderSource(c.env, folder);
        const where = address ? ' WHERE address = ?' : '';
        return await handleMailListQuery(c,
            `SELECT * FROM ${source}${where}`,
            `SELECT count(*) as count FROM ${source}${where}`,
            address ? [address] : [], limit, offset
        );
    },
    getUnknowMails: async (c: Context<HonoCustomType>) => {
        const { limit, offset, folder } = c.req.query();
        const source = await mailFolderSource(c.env, folder);
        const where = ` WHERE address IS NULL OR address NOT IN (select name from address)`;
        return await handleMailListQuery(c,
            `SELECT * FROM ${source}${where}`,
            `SELECT count(*) as count FROM ${source}${where}`,
            [], limit, offset
        );
    },
    getMail: async (c: Context<HonoCustomType>) => {
        const { id } = c.req.param();
        const result = await c.env.DB.prepare(
            `SELECT * FROM raw_mails WHERE id = ?`
        ).bind(id).first();
        if (!result) return c.json(null);
        return c.json(await resolveRawEmailRow(c.env.DB, result));
    },
    deleteMail: async (c: Context<HonoCustomType>) => {
        const { id } = c.req.param();
        const { success } = await c.env.DB.prepare(
            `DELETE FROM raw_mails WHERE id = ? `
        ).bind(id).run();
        return c.json({
            success: success
        })
    }
}
