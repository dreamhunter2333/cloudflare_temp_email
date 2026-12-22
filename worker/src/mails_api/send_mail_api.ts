import { Context, Hono } from 'hono'
import { validateAddressPayload, verifyAddressToken } from '../address_auth';
import { createMimeMessage } from 'mimetext';
import { Resend } from 'resend';
import { WorkerMailer, WorkerMailerOptions } from 'worker-mailer';

import i18n from '../i18n';
import { CONSTANTS } from '../constants'
import { getJsonSetting, getDomains, getBooleanValue, getJsonObjectValue, getDomainMapValue, getMailDomain, getStringValue, includesDomain } from '../utils';
import { GeoData } from '../models'
import { handleListQuery, isSendMailBindingEnabled, updateAddressUpdatedAt } from '../common'
import { getSendBalanceState, requestSendMailAccess } from './send_balance';
import { ensureSendMailLimit, increaseSendMailLimitCount } from './send_mail_limit_utils';


export const api = new Hono<HonoCustomType>()

api.post('/api/request_send_mail_access', async (c) => {
    const msgs = i18n.getMessagesbyContext(c);
    const { address } = c.get("jwtPayload")
    if (!address) {
        return c.text(msgs.AddressNotFoundMsg, 400)
    }
    const result = await requestSendMailAccess(c, address);
    if (result.status === "ok") {
        return c.json({ status: "ok" })
    }
    if (result.status === "already_requested") {
        return c.text(msgs.AlreadyRequestedMsg, 400)
    }
    return c.text(msgs.OperationFailedMsg, 500)
})

export const sendMailToVerifyAddress = async (
    c: Context<HonoCustomType>, address: string,
    reqJson: {
        from_name: string, to_mail: string, to_name: string,
        subject: string, content: string, is_html: boolean
    }
): Promise<void> => {
    const {
        from_name, to_mail, to_name,
        subject, content, is_html
    } = reqJson;
    const msg = createMimeMessage();
    msg.setSender(from_name ? { name: from_name, addr: address } : address);
    msg.setRecipient(to_name ? { name: to_name, addr: to_mail } : to_mail);
    msg.setSubject(subject);
    msg.addMessage({
        contentType: is_html ? 'text/html' : 'text/plain',
        data: content
    });
    const { EmailMessage } = await import('cloudflare:email');
    const message = new EmailMessage(address, to_mail, msg.asRaw());
    await c.env.SEND_MAIL.send(message);
}

export const sendMailByBinding = async (
    c: Context<HonoCustomType>, address: string,
    reqJson: {
        from_name: string, to_mail: string, to_name: string,
        subject: string, content: string, is_html: boolean
    }
): Promise<void> => {
    const {
        from_name, to_mail, to_name,
        subject, content, is_html
    } = reqJson;
    await c.env.SEND_MAIL.send({
        from: from_name ? { email: address, name: from_name } : address,
        to: to_name ? { email: to_mail, name: to_name } : to_mail,
        subject,
        ...(is_html ? { html: content } : { text: content }),
    });
}

const sendMailByResend = async (
    token: string, address: string, reqJson: SendMailRequest,
): Promise<void> => {
    const resend = new Resend(token);
    const { data, error } = await resend.emails.send({
        from: reqJson.from_name ? `${reqJson.from_name} <${address}>` : address,
        to: reqJson.to_name ? `${reqJson.to_name} <${reqJson.to_mail}>` : reqJson.to_mail,
        subject: reqJson.subject,
        ...(reqJson.is_html ? {
            html: reqJson.content,
        } : {
            text: reqJson.content,
        })
    });
    if (error) {
        throw Object.assign(new Error(`Resend error: ${error.name} ${error.message}`), { code: error.name });
    }
    console.log(`Resend success: ${JSON.stringify(data)}`);
}

const sendMailBySmtp = async (
    address: string, reqJson: SendMailRequest, smtpOptions: WorkerMailerOptions,
): Promise<void> => {
    const mailer = await WorkerMailer.connect(smtpOptions).catch(() => {
        throw Object.assign(new Error("SMTP connection failed"), { code: "SMTP_CONNECTION_FAILED" });
    });
    try {
        await mailer.send({
            from: {
                name: reqJson.from_name,
                email: address
            },
            to: {
                name: reqJson.to_name,
                email: reqJson.to_mail
            },
            subject: reqJson.subject,
            text: reqJson.is_html ? undefined : reqJson.content,
            html: reqJson.is_html ? reqJson.content : undefined
        });
    } finally {
        await mailer.close().catch(() => console.warn("Failed to close SMTP connection"));
    }
};

type SendMailRequest = {
    from_name: string, to_mail: string, to_name: string,
    subject: string, content: string, is_html: boolean
};

enum SendMailFallbackProvider {
    Resend = "resend",
    Smtp = "smtp",
}

type SendMailFallbackProviders = (
    | { provider: SendMailFallbackProvider.Resend; resendToken: string }
    | { provider: SendMailFallbackProvider.Smtp; smtpConfig: Record<string, WorkerMailerOptions> }
)[];

const retryableMailErrors = new Set([
    "E_RATE_LIMIT_EXCEEDED", "E_DAILY_LIMIT_EXCEEDED", "E_INTERNAL_SERVER_ERROR",
    "rate_limit_exceeded", "daily_quota_exceeded", "monthly_quota_exceeded", "internal_server_error",
    "SMTP_CONNECTION_FAILED",
]);

const canTryFallback = (error: unknown): boolean =>
    error instanceof Error && "code" in error && typeof error.code === "string"
    && retryableMailErrors.has(error.code);

const sendMailWorkflow = async (
    c: Context<HonoCustomType>, address: string, reqJson: SendMailRequest,
    mailDomain: string, addressId?: number,
): Promise<boolean> => {
    const resendToken = c.env[
        `RESEND_TOKEN_${mailDomain.replace(/\./g, "_").toUpperCase()}`
    ] || c.env.RESEND_TOKEN;
    const smtpConfigMap = getJsonObjectValue<Record<string, WorkerMailerOptions>>(c.env.SMTP_CONFIG);
    const smtpConfig = getDomainMapValue(smtpConfigMap, mailDomain);
    const verifiedAddresses = c.env.SEND_MAIL
        ? await getJsonSetting(c, CONSTANTS.VERIFIED_ADDRESS_LIST_KEY) || []
        : [];
    const verifiedRecipient = verifiedAddresses.includes(reqJson.to_mail);
    let lastError: unknown;
    try {
        if (verifiedRecipient) {
            await sendMailToVerifyAddress(c, address, reqJson);
            return false;
        } else if (resendToken) {
            await sendMailByResend(resendToken, address, reqJson);
        } else if (smtpConfig) {
            await sendMailBySmtp(address, reqJson, smtpConfig);
        } else if (isSendMailBindingEnabled(c, mailDomain)) {
            await sendMailByBinding(c, address, reqJson);
        } else {
            const msgs = i18n.getMessagesbyContext(c);
            throw new Error(`${msgs.EnableResendOrSmtpOrSendMailMsg} (${mailDomain})`);
        }
        return true;
    } catch (error) {
        if (!canTryFallback(error)) throw error;
        lastError = error;
    }

    const secret = c.env.SEND_MAIL_FALLBACK_PROVIDERS;
    if (!secret || !/^[^\s@<>,;:"]+@[^\s@<>,;:"]+$/.test(reqJson.to_mail)) throw lastError;
    let fallbacks: SendMailFallbackProviders;
    try {
        fallbacks = JSON.parse(secret);
    } catch {
        console.warn("Invalid SEND_MAIL_FALLBACK_PROVIDERS JSON");
        throw lastError;
    }
    if (!Array.isArray(fallbacks)) throw lastError;

    const triedResendTokens = new Set<string>();
    if (!verifiedRecipient && resendToken) triedResendTokens.add(resendToken);
    const fallbackRequest = { ...reqJson, to_name: "" };
    for (const fallback of fallbacks) {
        const fallbackToken = fallback?.provider === SendMailFallbackProvider.Resend
            ? getStringValue(fallback.resendToken).trim()
            : "";
        const fallbackSmtp = fallback?.provider === SendMailFallbackProvider.Smtp
            ? getDomainMapValue(fallback.smtpConfig, mailDomain)
            : null;
        if (!fallbackToken && !fallbackSmtp) continue;
        if (fallbackToken && triedResendTokens.has(fallbackToken)) continue;
        if (addressId !== undefined && !await validateAddressPayload(c, { address, address_id: addressId })) {
            throw new Error(i18n.getMessagesbyContext(c).InvalidAddressCredentialMsg);
        }
        try {
            if (fallbackToken) {
                triedResendTokens.add(fallbackToken);
                await sendMailByResend(fallbackToken, address, fallbackRequest);
            } else if (fallbackSmtp) {
                await sendMailBySmtp(address, fallbackRequest, fallbackSmtp);
            }
            return true;
        } catch (error) {
            if (!canTryFallback(error)) throw error;
            lastError = error;
        }
    }
    throw lastError;
};

export const sendMail = async (
    c: Context<HonoCustomType>, address: string,
    reqJson: SendMailRequest,
    options?: {
        isAdmin?: boolean
        addressId?: number
    }
): Promise<void> => {
    const msgs = i18n.getMessagesbyContext(c);
    if (!address) {
        throw new Error(msgs.AddressNotFoundMsg)
    }
    // check domain
    const mailDomain = getMailDomain(address);
    const domains = getDomains(c);
    if (!includesDomain(domains, mailDomain)) {
        throw new Error(msgs.InvalidDomainMsg)
    }
    const sendBalanceState = await getSendBalanceState(c, address, {
        isAdmin: options?.isAdmin,
    });
    if (sendBalanceState.needCheckBalance) {
        if (!sendBalanceState.balance || sendBalanceState.balance <= 0) {
            throw new Error(msgs.NoBalanceMsg)
        }
    }
    const { to_mail, subject, content } = reqJson;
    if (typeof to_mail !== "string" || !to_mail) {
        throw new Error(msgs.InvalidToMailMsg)
    }
    // check SEND_BLOCK_LIST_KEY
    const sendBlockList = await getJsonSetting(c, CONSTANTS.SEND_BLOCK_LIST_KEY) as string[];
    if (sendBlockList && sendBlockList.some((item) => to_mail.includes(item))) {
        throw new Error(msgs.AddressBlockedMsg)
    }
    if (!subject) {
        throw new Error(msgs.SubjectEmptyMsg)
    }
    if (!content) {
        throw new Error(msgs.ContentEmptyMsg)
    }
    await ensureSendMailLimit(c);

    const deductBalance = await sendMailWorkflow(c, address, reqJson, mailDomain, options?.addressId);
    await increaseSendMailLimitCount(c);

    // update balance
    if (deductBalance && sendBalanceState.needCheckBalance) {
        try {
            const { success } = await c.env.DB.prepare(
                `UPDATE address_sender SET balance = balance - 1 where address = ?`
            ).bind(address).run();
            if (!success) {
                console.warn(`Failed to update balance for ${address}`);
            }
        } catch (e) {
            console.warn(`Failed to update balance for ${address}`);
        }
    }
    // update address updated_at
    updateAddressUpdatedAt(c, address);
    // save to sendbox
    try {
        const reqIp = c.req.raw.headers.get("cf-connecting-ip")
        const geoData = new GeoData(reqIp, c.req.raw.cf as any);
        const body = {
            version: "v2",
            ...reqJson,
            geoData: geoData,
        };
        const { success: success2 } = await c.env.DB.prepare(
            `INSERT INTO sendbox (address, raw) VALUES (?, ?)`
        ).bind(address, JSON.stringify(body)).run();
        if (!success2) {
            console.warn(`Failed to save to sendbox for ${address}`);
        }
    } catch (e) {
        console.warn(`Failed to save to sendbox for ${address}`);
    }
}

api.post('/api/send_mail', async (c) => {
    const { address, address_id } = c.get("jwtPayload")
    const reqJson = await c.req.json();
    try {
        await sendMail(c, address, reqJson, { addressId: address_id });
    } catch (e) {
        console.error("Failed to send mail", e);
        return c.text(`Failed to send mail ${(e as Error).message}`, 400)
    }
    return c.json({ status: "ok" })
})

api.post('/external/api/send_mail', async (c) => {
    const body = await c.req.json();
    try {
        const { address, address_id } = await verifyAddressToken(c, body?.token);
        const { from_name, to_mail, to_name, subject, content, is_html } = body;
        const reqJson = { from_name, to_mail, to_name, subject, content, is_html };
        await sendMail(c, address, reqJson, { addressId: address_id });
        return c.json({ status: "ok" })
    } catch (e) {
        console.error("Failed to send mail", e);
        return c.text(`Failed to send mail ${(e as Error).message}`, 400)
    }
})

export const getSendbox = async (
    c: Context<HonoCustomType>,
    address: string, limit: string, offset: string
): Promise<Response> => {
    if (!address) {
        return c.json({ "error": "No address" }, 400)
    }
    return await handleListQuery(c,
        `SELECT * FROM sendbox where address = ? `,
        `SELECT count(*) as count FROM sendbox where address = ? `,
        [address], limit, offset
    );
}

api.get('/api/sendbox', async (c) => {
    const { address } = c.get("jwtPayload")
    const { limit, offset } = c.req.query();
    return getSendbox(c, address, limit, offset);
})

api.delete('/api/sendbox/:id', async (c) => {
    const msgs = i18n.getMessagesbyContext(c);
    if (!getBooleanValue(c.env.ENABLE_USER_DELETE_EMAIL)) {
        return c.text(msgs.UserDeleteEmailDisabledMsg, 403)
    }
    const { address } = c.get("jwtPayload")
    const { id } = c.req.param();
    const { success } = await c.env.DB.prepare(
        `DELETE FROM sendbox WHERE address = ? and id = ? `
    ).bind(address, id).run();
    return c.json({
        success: success
    })
})
