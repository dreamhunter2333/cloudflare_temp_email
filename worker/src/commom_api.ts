import { webPushEnabled } from "./email/web_push";
import { Hono } from 'hono'

import utils from './utils';
import { timingSafeEqualStrings } from './utils/crypto';
import { CONSTANTS } from './constants';
import { isS3Enabled } from './mails_api/s3_attachment';
import { isAnySendMailEnabled } from './common';
import { getWebhookAttachment } from './open_api/webhook_attachment';

const api = new Hono<HonoCustomType>

api.get('/open_api/settings', async (c) => {
    // check header x-custom-auth
    let needAuth = false;
    const passwords = utils.getPasswords(c);
    if (passwords && passwords.length > 0) {
        const auth = c.req.raw.headers.get("x-custom-auth");
        needAuth = !auth || !passwords.some(p => timingSafeEqualStrings(p, auth));
    }
    const smtpImapProxyConfig = utils.getJsonObjectValue<SmtpImapProxyConfig>(
        c.env.SMTP_IMAP_PROXY_CONFIG
    ) || {};
    const smtpProxyConfig = smtpImapProxyConfig.smtp || {};
    const imapProxyConfig = smtpImapProxyConfig.imap || {};

    return c.json({
        "title": c.env.TITLE,
        "announcement": utils.getStringValue(c.env.ANNOUNCEMENT),
        "alwaysShowAnnouncement": utils.getBooleanValue(c.env.ALWAYS_SHOW_ANNOUNCEMENT),
        "prefix": utils.trimLower(c.env.PREFIX),
        "addressRegex": utils.getStringValue(c.env.ADDRESS_REGEX),
        "minAddressLen": utils.getIntValue(c.env.MIN_ADDRESS_LEN, 1),
        "maxAddressLen": utils.getIntValue(c.env.MAX_ADDRESS_LEN, 30),
        "defaultDomains": utils.getDefaultDomains(c),
        "domains": utils.getDomains(c),
        "randomSubdomainDomains": utils.getRandomSubdomainDomains(c),
        "domainLabels": utils.getStringArray(c.env.DOMAIN_LABELS),
        "needAuth": needAuth,
        "adminContact": c.env.ADMIN_CONTACT,
        "disableUserSystem": utils.getBooleanValue(c.env.DISABLE_USER_SYSTEM),
        "enableUserCreateEmail": utils.getBooleanValue(c.env.ENABLE_USER_CREATE_EMAIL),
        "disableAnonymousUserCreateEmail": utils.getBooleanValue(c.env.DISABLE_ANONYMOUS_USER_CREATE_EMAIL),
        "disableCustomAddressName": utils.getBooleanValue(c.env.DISABLE_CUSTOM_ADDRESS_NAME),
        "enableUserDeleteEmail": utils.getBooleanValue(c.env.ENABLE_USER_DELETE_EMAIL),
        "enableMailReadStatus": utils.getBooleanValue(c.env.ENABLE_MAIL_READ_STATUS),
        "enableAddressExpiry": utils.getBooleanValue(c.env.ENABLE_ADDRESS_EXPIRY),
        "enableAutoReply": utils.getBooleanValue(c.env.ENABLE_AUTO_REPLY),
        "enableIndexAbout": utils.getBooleanValue(c.env.ENABLE_INDEX_ABOUT),
        "copyright": c.env.COPYRIGHT,
        "cfTurnstileSiteKey": c.env.CF_TURNSTILE_SITE_KEY,
        "webPushPublicKey": webPushEnabled(c.env) ? c.env.VAPID_PUBLIC_KEY : undefined,
        "enableWebhook": utils.getBooleanValue(c.env.ENABLE_WEBHOOK),
        "isS3Enabled": isS3Enabled(c),
        "enableSendMail": isAnySendMailEnabled(c),
        "version": CONSTANTS.VERSION,
        "showGithub": !utils.getBooleanValue(c.env.DISABLE_SHOW_GITHUB),
        "showGithubForUser": !utils.getBooleanValue(c.env.DISABLE_SHOW_GITHUB_FOR_USER),
        "disableAdminPasswordCheck": utils.getBooleanValue(c.env.DISABLE_ADMIN_PASSWORD_CHECK),
        "enableAddressPassword": utils.getBooleanValue(c.env.ENABLE_ADDRESS_PASSWORD),
        "addressPasswordLoginOnly": utils.getBooleanValue(c.env.ENABLE_ADDRESS_PASSWORD)
            && utils.getBooleanValue(c.env.ADDRESS_PASSWORD_LOGIN_ONLY),
        "enableAgentEmailInfo": utils.getBooleanValue(c.env.ENABLE_AGENT_EMAIL_INFO),
        "enableRedeemCode": utils.getBooleanValue(c.env.ENABLE_REDEEM_CODE),
        "redeemCodeUrl": utils.getStringValue(c.env.REDEEM_CODE_URL),
        "smtpImapProxyConfig": {
            "smtp": {
                "host": utils.getStringValue(smtpProxyConfig.host),
                "port": utils.getIntValue(smtpProxyConfig.port, 8025),
                "starttls": utils.getBooleanValue(smtpProxyConfig.starttls),
            },
            "imap": {
                "host": utils.getStringValue(imapProxyConfig.host),
                "port": utils.getIntValue(imapProxyConfig.port, 11143),
                "starttls": utils.getBooleanValue(imapProxyConfig.starttls),
            },
        },
        "statusUrl": utils.getStringValue(c.env.STATUS_URL),
        "enableGlobalTurnstileCheck": utils.isGlobalTurnstileEnabled(c)
    });
})

api.get('/open_api/a/:mail_id/:index/:expires/:signature', getWebhookAttachment)

export { api }
