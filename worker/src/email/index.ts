import { Context } from "hono";

import { getJsonSetting, normalizeAddressDomain } from "../utils";
import { sendMailToTelegram } from "../telegram_api";
import { auto_reply } from "./auto_reply";
import { isBlocked } from "./black_list";
import { triggerWebhook, triggerAnotherWorker } from "../common";
import { commonParseMail } from "../utils/mail_parser";
import { check_if_junk_mail } from "./check_junk";
import { remove_attachment_if_need } from "./check_attachment";
import { extractEmailInfo } from "../mail_ai_processing/ai_extract";
import { getWebPushAddressId, sendWebPush } from "./web_push";
import { forwardEmail } from "./forward";
import { EmailRuleSettings } from "../models";
import { CONSTANTS } from "../constants";
import { deleteRawMail, storeRawMail } from "./storage";


async function receiveEmail(
    message: ForwardableEmailMessage, env: Bindings, ctx: ExecutionContext,
    allowForward: boolean = true, onStored?: () => void
): Promise<void> {
    const toAddress = normalizeAddressDomain(message.to);
    const blocked = await isBlocked(message, env);
    const readRules = () => getJsonSetting<EmailRuleSettings>(
        { env } as Context<HonoCustomType>, CONSTANTS.EMAIL_RULE_SETTINGS_KEY, { throwOnError: blocked }
    );
    // Only blocked senders need a disposition before reading the body.
    const blockedRules = blocked ? await readRules() : null;
    if (blocked && blockedRules?.moveBlockedToJunk !== true) {
        message.setReject("Reject from address");
        console.log(`Reject message from ${message.from} to ${toAddress}`);
        return;
    }
    const rawEmail = await new Response(message.raw).text();
    const parsedEmailContext: ParsedEmailContext = {
        rawEmail: rawEmail
    };

    // check if junk mail
    try {
        const is_junk = await check_if_junk_mail(env, toAddress, parsedEmailContext, message.headers.get("Message-ID"));
        if (is_junk) {
            message.setReject("Junk mail");
            console.log(`Junk mail from ${message.from} to ${toAddress}`);
            return;
        }
    } catch (error) {
        console.error("check junk mail error", error);
    }

    // check if unknown address mail
    let db_address_id: number | null = null;
    try {
        const emailRuleSettings = blockedRules ?? await readRules();
        if (blocked || emailRuleSettings?.blockReceiveUnknowAddressEmail) {
            db_address_id = await env.DB.prepare(
                `SELECT id FROM address where name = ? `
            ).bind(toAddress).first<number>("id");
            if (!db_address_id && emailRuleSettings?.blockReceiveUnknowAddressEmail) {
                message.setReject("Unknown address");
                console.log(`Unknown address mail from ${message.from} to ${toAddress}`);
                return;
            }
        }
    } catch (error) {
        console.error("check unknown address mail error", error);
        if (blocked) {
            message.setReject("Unable to verify recipient");
            return;
        }
    }

    const pushAddressId = blocked ? null : await getWebPushAddressId(env, toAddress, db_address_id);

    // remove attachment if configured or size > 2MB
    try {
        await remove_attachment_if_need(env, parsedEmailContext, message.from, toAddress, message.rawSize);
    } catch (error) {
        console.error("remove attachment error", error);
    }

    const message_id = message.headers.get("Message-ID");
    const stored = await storeRawMail(
        env, message.from, toAddress, message_id, parsedEmailContext.rawEmail, blocked,
        blocked ? db_address_id : null, blocked ? undefined : crypto.randomUUID()
    ).then(({ success, meta, deliveryId }) => {
        if (!success) {
            message.setReject(`Failed save message to ${toAddress}`);
            console.error(`Failed save message from ${message.from} to ${toAddress}`);
        }
        return success ? { id: meta.last_row_id, deliveryId } : undefined;
    }).catch((error) => {
        console.error("save email error", error);
        if (blocked) message.setReject(`Failed save message to ${toAddress}`);
        return undefined;
    });
    // Only Inbox delivery can authorize deleting the original after an internal forward.
    if (blocked) return;
    const storedMailId = stored?.id;
    const deliveryId = stored?.deliveryId;
    if (storedMailId) onStored?.();

    // forward email
    const { deleteOriginal: deleteAfterForward } = allowForward
        ? await forwardEmail(message, env, rawEmail,
            (targetMessage, onTargetStored) => receiveEmail(targetMessage, env, ctx, false, onTargetStored))
        : { deleteOriginal: false };

    // AI email content extraction
    const aiExtractResult = await extractEmailInfo(parsedEmailContext, env, storedMailId, toAddress, deliveryId);

    // send email to telegram
    try {
        await sendMailToTelegram(
            { env: env } as Context<HonoCustomType>,
            toAddress, parsedEmailContext, storedMailId, aiExtractResult);
    } catch (error) {
        console.error("send mail to telegram error", error);
    }

    // send webhook
    try {
        await triggerWebhook(
            { env: env } as Context<HonoCustomType>,
            toAddress, parsedEmailContext, storedMailId, deliveryId, aiExtractResult
        );
    } catch (error) {
        console.error("send webhook error", error);
    }

    // trigger another worker
    try {
        const parsedEmail = (await commonParseMail(parsedEmailContext));
        const parsedText = parsedEmail?.text ?? ""
        const rpcEmail: RPCEmailMessage = {
            from: message.from,
            to: toAddress,
            rawEmail: rawEmail,
            headers: message.headers
        }
        await triggerAnotherWorker({ env: env } as Context<HonoCustomType>, rpcEmail, parsedText);
    } catch (error) {
        console.error("trigger another worker error", error);
    }

    // auto reply email
    if (allowForward) await auto_reply(message, env, toAddress);

    // Pre-v0.0.4 databases cannot identify the original delivery after a
    // forward. Keep it and notify normally rather than deleting by reused ID.
    const shouldDeleteMail = deleteAfterForward && Boolean(deliveryId);
    if (shouldDeleteMail && storedMailId && deliveryId) await deleteRawMail(env, storedMailId, toAddress, deliveryId);

    if (!shouldDeleteMail && storedMailId && pushAddressId) {
        ctx.waitUntil(sendWebPush(env, pushAddressId, storedMailId, parsedEmailContext.parsedEmail, aiExtractResult)
            .catch(() => console.error("Web Push delivery failed")));
    }
}

async function email(message: ForwardableEmailMessage, env: Bindings, ctx: ExecutionContext): Promise<void> {
    await receiveEmail(message, env, ctx);
}

export { email }
