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
        to: to_name ? [{ email: to_mail, name: to_name }] : [to_mail],
        subject,
        ...(is_html ? { html: content } : { text: content }),
    });
}

const sendMailByResend = async (
    token: string, address: string,
    reqJson: {
        from_name: string, to_mail: string, to_name: string,
        subject: string, content: string, is_html: boolean
    }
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
        throw Object.assign(new Error(`Resend error: ${error.name} ${error.message}`), {
            code: error.name,
        });
    }
    console.log(`Resend success: ${JSON.stringify(data)}`);
}

const sendMailBySmtp = async (
    c: Context<HonoCustomType>, address: string,
    reqJson: {
        from_name: string, to_mail: string, to_name: string,
        subject: string, content: string, is_html: boolean
    },
    smtpOptions: WorkerMailerOptions
): Promise<void> => {
    await WorkerMailer.send(
        smtpOptions,
        {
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
        }
    )
}

type SendMailRequest = {
    from_name: string, to_mail: string, to_name: string,
    subject: string, content: string, is_html: boolean
};

type SendMailFallbackConfig =
    | { resendToken: string; smtpConfig?: never }
    | { resendToken?: never; smtpConfig: Record<string, WorkerMailerOptions> };

const fallbackErrorCodes = new Set([
    "E_RATE_LIMIT_EXCEEDED", "E_DAILY_LIMIT_EXCEEDED", "E_INTERNAL_SERVER_ERROR",
    "rate_limit_exceeded", "daily_quota_exceeded", "monthly_quota_exceeded", "internal_server_error",
]);

const sendMailWorkflow = async (
    c: Context<HonoCustomType>, address: string,
    reqJson: SendMailRequest, mailDomain: string, addressId?: number,
): Promise<boolean> => {
    const resendToken = c.env[
        `RESEND_TOKEN_${mailDomain.replace(/\./g, "_").toUpperCase()}`
    ] || c.env.RESEND_TOKEN;
    const smtpConfigMap = getJsonObjectValue<Record<string, WorkerMailerOptions>>(c.env.SMTP_CONFIG);
    const smtpConfig = getDomainMapValue(smtpConfigMap, mailDomain);
    const verifiedAddressList = c.env.SEND_MAIL
        ? await getJsonSetting(c, CONSTANTS.VERIFIED_ADDRESS_LIST_KEY) || []
        : [];
    const verifiedRecipient = verifiedAddressList.includes(reqJson.to_mail);
    const bindingEnabled = isSendMailBindingEnabled(c, mailDomain);
    try {
        if (verifiedRecipient) {
            await sendMailToVerifyAddress(c, address, reqJson);
            return false;
        } else if (resendToken) {
            await sendMailByResend(resendToken, address, reqJson);
        } else if (smtpConfig) {
            await sendMailBySmtp(c, address, reqJson, smtpConfig);
        } else if (bindingEnabled) {
            await sendMailByBinding(c, address, reqJson);
        } else {
            const msgs = i18n.getMessagesbyContext(c);
            throw new Error(`${msgs.EnableResendOrSmtpOrSendMailMsg} (${mailDomain})`);
        }
    } catch (error) {
        const secret = c.env.SEND_MAIL_FALLBACK;
        if (!secret || !(error instanceof Error) || !("code" in error)
            || typeof error.code !== "string" || !fallbackErrorCodes.has(error.code)) throw error;

        let fallback: SendMailFallbackConfig | null;
        try {
            fallback = JSON.parse(secret);
        } catch {
            console.warn("Invalid SEND_MAIL_FALLBACK JSON");
            throw error;
        }
        const fallbackToken = getStringValue(fallback?.resendToken).trim();
        const fallbackSmtp = getDomainMapValue(fallback?.smtpConfig, mailDomain);
        if ((fallbackToken && fallback?.smtpConfig) || (!fallbackToken && !fallbackSmtp)) throw error;
        if (fallbackToken && !verifiedRecipient && fallbackToken === resendToken) throw error;
        if (addressId !== undefined && !await validateAddressPayload(c, { address, address_id: addressId })) {
            throw new Error(i18n.getMessagesbyContext(c).InvalidAddressCredentialMsg);
        }
        const fallbackRequest = { ...reqJson, to_name: "" };
        if (fallbackToken) {
            await sendMailByResend(fallbackToken, address, fallbackRequest);
        } else if (fallbackSmtp) {
            await sendMailBySmtp(c, address, fallbackRequest, fallbackSmtp);
        }
    }
    return true;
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
    const mailDomain = getMailDomain(address);
    if (!includesDomain(getDomains(c), mailDomain)) {
        throw new Error(msgs.InvalidDomainMsg)
    }
    const { balance, needCheckBalance } = await getSendBalanceState(c, address, options);
    if (needCheckBalance && (!balance || balance <= 0)) {
        throw new Error(msgs.NoBalanceMsg)
    }
    const { to_mail, subject, content } = reqJson;
    if (typeof to_mail !== "string" || !/^[^\s@<>,;]+@[^\s@<>,;]+$/.test(to_mail)) {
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
    const addressId = options?.addressId ?? null;

    // update balance
    if (deductBalance && needCheckBalance) {
        try {
            const { success } = await c.env.DB.prepare(
                `UPDATE address_sender SET balance = balance - 1 WHERE address = ?
                 AND (? IS NULL OR EXISTS (SELECT 1 FROM address WHERE id = ? AND name = address_sender.address))`
            ).bind(address, addressId, addressId).run();
            if (!success) {
                console.warn(`Failed to update balance for ${address}`);
            }
        } catch (e) {
            console.warn(`Failed to update balance for ${address}`);
        }
    }
    // update address updated_at
    updateAddressUpdatedAt(c, address, addressId);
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
            `INSERT INTO sendbox (address, raw) SELECT ?, ?
             WHERE ? IS NULL OR EXISTS (SELECT 1 FROM address WHERE id = ? AND name = ?)`
        ).bind(address, JSON.stringify(body), addressId, addressId, address).run();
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
