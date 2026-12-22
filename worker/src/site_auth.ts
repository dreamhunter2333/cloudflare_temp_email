import type { Context } from 'hono';
import { verifyAddressToken } from './address_auth';
import { getBooleanValue, getPasswords } from './utils';
import { timingSafeEqualStrings } from './utils/crypto';

// Keep the exception limited to inbox reads, including the two startup requests.
const isInboxRequest = (method: string, path: string): boolean => method === 'GET' && (
    path === '/open_api/settings'
    || path === '/api/settings'
    || path === '/api/mails'
    || path === '/api/parsed_mails'
    || /^\/api\/(?:parsed_)?mail\/\d+$/.test(path)
);

export const getSiteAccess = async (c: Context<HonoCustomType>): Promise<Variables['siteAccess']> => {
    const passwords = getPasswords(c);
    if (!passwords.length) return { mode: 'full' };
    const auth = c.req.header('x-custom-auth');
    if (auth && passwords.some(p => timingSafeEqualStrings(p, auth))) return { mode: 'full' };

    if (!getBooleanValue(c.env.ALLOW_JWT_WITHOUT_SITE_PASSWORD)
        || !isInboxRequest(c.req.method, c.req.path)
        || !c.env.JWT_SECRET || !c.env.DB) return { mode: 'denied' };

    const token = c.req.header('Authorization')?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) return { mode: 'denied' };
    try {
        return { mode: 'inbox', inbox: await verifyAddressToken(c, token) };
    } catch {
        // Keep the site password prompt for invalid or expired mailbox credentials.
        return { mode: 'denied' };
    }
};
