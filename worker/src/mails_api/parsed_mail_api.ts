import { Context } from 'hono'
import { mailFolderSource, MAILBOX_MATCH } from '../email/storage';

import { handleMailListQuery, updateAddressUpdatedAt } from '../common'
import { commonParseMail } from '../utils/mail_parser'
import { resolveRawEmailRow } from '../gzip'

const toParsedMailRow = async (row: Record<string, unknown>): Promise<Record<string, unknown>> => {
    const raw = typeof row.raw === 'string' ? row.raw : '';
    const parsed = raw ? await commonParseMail({ rawEmail: raw }) : undefined;
    const { raw: _raw, ...rest } = row;
    return {
        ...rest,
        sender: parsed?.sender?.trim() ?? '',
        subject: parsed?.subject ?? '',
        text: parsed?.text ?? '',
        html: parsed?.html ?? '',
        attachments: (parsed?.attachments ?? []).map(a => ({
            filename: a.filename,
            mimeType: a.mimeType,
            disposition: a.disposition,
            size: a.content?.length ?? 0,
        })),
    };
};

const listParsedMails = async (c: Context<HonoCustomType>) => {
    const { address, address_id } = c.get("jwtPayload");
    if (!address) return c.json({ "error": "No address" }, 400);
    const { limit, offset, folder } = c.req.query();
    const source = await mailFolderSource(c.env, folder);
    const from = `FROM ${source} WHERE ${MAILBOX_MATCH}`;
    if (Number.parseInt(offset) <= 0) updateAddressUpdatedAt(c, address);
    const listRes = await handleMailListQuery(c,
        `SELECT * ${from}`,
        `SELECT count(*) as count ${from}`,
        [String(address_id), address], limit, offset
    );
    if (listRes.status !== 200) return listRes;
    const { results, ...pagination } = await listRes.json() as {
        results: Record<string, unknown>[];
    } & ({ count: number } | { hasMore: boolean });
    const parsed = await Promise.all(results.map(toParsedMailRow));
    return c.json({ results: parsed, ...pagination });
};

const getParsedMail = async (c: Context<HonoCustomType>) => {
    const { address, address_id } = c.get("jwtPayload");
    const { mail_id } = c.req.param();
    const row = await c.env.DB.prepare(
        `SELECT * FROM raw_mails WHERE id = ? AND ${MAILBOX_MATCH}`
    ).bind(mail_id, address_id, address).first();
    if (!row) return c.json(null);
    const resolved = await resolveRawEmailRow(c.env.DB, row);
    return c.json(await toParsedMailRow(resolved as Record<string, unknown>));
};

export default { listParsedMails, getParsedMail };
