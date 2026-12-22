import type { Context } from 'hono';
import { createMimeMessage } from 'mimetext';
import { Resend } from 'resend';
import { WorkerMailer, type WorkerMailerOptions } from 'worker-mailer';

import { isSendMailBindingEnabled } from '../common';
import { CONSTANTS } from '../constants';
import i18n from '../i18n';
import { SendMailProvider, type SendMailFallbackProviders, type SendMailRequest } from '../models';
import { getDomainMapValue, getJsonObjectValue, getJsonSetting, getMailDomain, getStringValue } from '../utils';

export const sendMailToVerifyAddress = async (
    c: Context<HonoCustomType>, address: string,
    reqJson: SendMailRequest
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
    reqJson: SendMailRequest
): Promise<void> => {
    const {
        from_name, to_mail, to_name,
        subject, content, is_html
    } = reqJson;
    if (typeof to_mail !== "string") throw new Error(i18n.getMessagesbyContext(c).InvalidToMailMsg);
    await c.env.SEND_MAIL.send({
        from: from_name ? { email: address, name: from_name } : address,
        to: to_name ? { email: to_mail, name: to_name } : to_mail,
        subject,
        ...(is_html ? { html: content } : { text: content }),
    });
}

const sendMailByResend = async (
    c: Context<HonoCustomType>, address: string, reqJson: SendMailRequest,
): Promise<void> => {
    const mailDomain = getMailDomain(address);
    const token = c.env[
        `RESEND_TOKEN_${mailDomain.replace(/\./g, "_").toUpperCase()}`
    ] || c.env.RESEND_TOKEN;
    await sendMailWithResendToken(token, address, reqJson);
}

const sendMailWithResendToken = async (
    token: string | undefined, address: string, reqJson: SendMailRequest,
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
        const cause = error.name === "application_error" ? error.statusCode : error.name;
        throw new Error(`Resend error: ${error.name} ${error.message}`, { cause });
    }
    console.log(`Resend success: ${JSON.stringify(data)}`);
}

const sendMailBySmtp = async (
    c: Context<HonoCustomType>, address: string,
    reqJson: SendMailRequest,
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

const sendMailByFallback = async (
    c: Context<HonoCustomType>, address: string, reqJson: SendMailRequest,
    error: unknown, primaryToken?: string,
): Promise<void> => {
    const secret = c.env.SEND_MAIL_FALLBACK_PROVIDERS;
    if (!secret || typeof reqJson.to_mail !== "string"
        || !/^[^\s@<>,;:"]+@[^\s@<>,;:"]+$/.test(reqJson.to_mail)) throw error;

    let fallbacks: SendMailFallbackProviders;
    try {
        fallbacks = JSON.parse(secret);
    } catch {
        console.warn("Invalid SEND_MAIL_FALLBACK_PROVIDERS JSON");
        throw error;
    }
    if (!Array.isArray(fallbacks)) throw error;

    const fallbackRequest = { ...reqJson, to_name: "" };
    const triedResendTokens = new Set<string>();
    if (primaryToken) triedResendTokens.add(primaryToken);
    const mailDomain = getMailDomain(address);
    let lastError = error;
    for (const fallback of fallbacks) {
        if (!(lastError instanceof Error)) throw lastError;
        const code = "code" in lastError ? lastError.code : lastError.cause;
        const retryable = typeof code === "string" && [
            "E_RATE_LIMIT_EXCEEDED", "E_DAILY_LIMIT_EXCEEDED", "E_INTERNAL_SERVER_ERROR",
            "rate_limit_exceeded", "daily_quota_exceeded", "monthly_quota_exceeded", "internal_server_error",
            "ECONNREFUSED", "ENOTFOUND", "EAI_AGAIN",
        ].includes(code);
        const serviceUnavailable = typeof code === "number" && [500, 502, 503, 504].includes(code);
        if (!retryable && !serviceUnavailable && lastError.message !== "Socket timeout!"
            && !lastError.message.startsWith("Failed to connect to SMTP server:")) throw lastError;

        try {
            if (fallback?.provider === SendMailProvider.Resend) {
                const token = getStringValue(fallback.resendToken).trim();
                if (!token || triedResendTokens.has(token)) continue;
                triedResendTokens.add(token);
                await sendMailWithResendToken(token, address, fallbackRequest);
            } else if (fallback?.provider === SendMailProvider.Smtp) {
                const smtp = getDomainMapValue(fallback.smtpConfig, mailDomain);
                if (!smtp) continue;
                await sendMailBySmtp(c, address, fallbackRequest, smtp);
            } else {
                continue;
            }
            return;
        } catch (fallbackError) {
            lastError = fallbackError;
        }
    }
    throw lastError;
};

export const sendMailWorkflow = async (
    c: Context<HonoCustomType>, address: string, reqJson: SendMailRequest,
    mailDomain: string,
): Promise<boolean> => {
    const resendEnabled = c.env[
        `RESEND_TOKEN_${mailDomain.replace(/\./g, "_").toUpperCase()}`
    ] || c.env.RESEND_TOKEN;
    const smtpConfigMap = getJsonObjectValue<Record<string, WorkerMailerOptions>>(c.env.SMTP_CONFIG);
    const smtpConfig = getDomainMapValue(smtpConfigMap, mailDomain);
    const verifiedAddressList = c.env.SEND_MAIL
        ? await getJsonSetting(c, CONSTANTS.VERIFIED_ADDRESS_LIST_KEY) || []
        : [];
    const sendByVerifiedAddressList = verifiedAddressList.includes(reqJson.to_mail);
    const sendMailBindingEnabled = isSendMailBindingEnabled(c, mailDomain);

    try {
        if (sendByVerifiedAddressList) {
            await sendMailToVerifyAddress(c, address, reqJson);
            return false;
        } else if (resendEnabled) {
            await sendMailByResend(c, address, reqJson);
            return true;
        } else if (smtpConfig) {
            await sendMailBySmtp(c, address, reqJson, smtpConfig);
            return true;
        } else if (sendMailBindingEnabled) {
            await sendMailByBinding(c, address, reqJson);
            return true;
        }
    } catch (error) {
        await sendMailByFallback(c, address, reqJson, error, sendByVerifiedAddressList ? undefined : resendEnabled);
        return true;
    }

    const msgs = i18n.getMessagesbyContext(c);
    throw new Error(`${msgs.EnableResendOrSmtpOrSendMailMsg} (${mailDomain})`);
};
