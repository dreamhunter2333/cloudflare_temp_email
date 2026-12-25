import { Context } from 'hono'

import i18n from '../i18n'
import { deleteSetting, getJsonSetting, saveSetting } from '../utils'
import { getAddressCreationSubdomainMatchStatus } from '../utils/address_creation'
import { CONSTANTS } from '../constants'
import {
    getSendMailLimitConfigToSave,
    validateSendMailLimitConfig
} from '../mails_api/send_mail_limit_utils'
import { AddressCreationSettings, EmailRuleSettings } from '../models'
import { junkFolderAvailable } from '../email/storage'

const normalizeAddressCreationSettingsUpdate = (
    value: unknown
): {
    shouldUpdate: boolean,
    shouldClear: boolean,
    nextEnableSubdomainMatch?: boolean,
} | null => {
    if (typeof value === 'undefined') {
        return { shouldUpdate: false, shouldClear: false };
    }
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
        return null;
    }
    const nextEnableSubdomainMatch = (value as Record<string, unknown>).enableSubdomainMatch;
    if (typeof nextEnableSubdomainMatch === 'undefined') {
        return { shouldUpdate: false, shouldClear: false };
    }
    // null 代表"清空后台覆盖，恢复为未设置并回退到 env"，这是给前端三态显式使用的正式路径。
    if (nextEnableSubdomainMatch === null) {
        return { shouldUpdate: true, shouldClear: true };
    }
    if (typeof nextEnableSubdomainMatch !== 'boolean') {
        return null;
    }
    return {
        shouldUpdate: true,
        shouldClear: false,
        nextEnableSubdomainMatch,
    };
};

const get = async (c: Context<HonoCustomType>) => {
    try {
        // A failed read must not become a default that the next save writes back.
        const read = <T = unknown>(key: string) => getJsonSetting<T>(c, key, { throwOnError: true });
        const blockList = await read(CONSTANTS.ADDRESS_BLOCK_LIST_KEY);
        const sendBlockList = await read(CONSTANTS.SEND_BLOCK_LIST_KEY);
        const verifiedAddressList = await read(CONSTANTS.VERIFIED_ADDRESS_LIST_KEY);
        const fromBlockList = c.env.KV ? await c.env.KV.get<string[]>(CONSTANTS.EMAIL_KV_BLACK_LIST, 'json') : [];
        const emailRuleSettings = await read<EmailRuleSettings>(CONSTANTS.EMAIL_RULE_SETTINGS_KEY);
        const noLimitSendAddressList = await read(CONSTANTS.NO_LIMIT_SEND_ADDRESS_LIST_KEY);
        const addressCreationSettings = new AddressCreationSettings(
            await read<AddressCreationSettings>(CONSTANTS.ADDRESS_CREATION_SETTINGS_KEY)
        );
        const addressCreationSubdomainMatchStatus = await getAddressCreationSubdomainMatchStatus(c, addressCreationSettings);
        const sendMailLimitConfig = getSendMailLimitConfigToSave(await read(CONSTANTS.SEND_MAIL_LIMIT_CONFIG_KEY));
        // The capability probe is independent of saved settings. A failed probe
        // disables enabling Junk, while other settings remain editable.
        let available = false;
        try {
            available = await junkFolderAvailable(c.env);
        } catch (error) {
            console.error('Unable to check Junk support', error);
        }
        return c.json({
            blockList: blockList || [],
            sendBlockList: sendBlockList || [],
            verifiedAddressList: verifiedAddressList || [],
            fromBlockList: fromBlockList || [],
            junkFolderAvailable: available,
            noLimitSendAddressList: noLimitSendAddressList || [],
            emailRuleSettings: emailRuleSettings || {},
            addressCreationSettings: typeof addressCreationSettings.enableSubdomainMatch === 'boolean'
                ? { enableSubdomainMatch: addressCreationSettings.enableSubdomainMatch }
                : {},
            addressCreationSubdomainMatchStatus,
            sendMailLimitConfig,
        })
    } catch (error) {
        console.error(error);
        return c.text(i18n.getMessagesbyContext(c).OperationFailedMsg, 500)
    }
};

const save = async (c: Context<HonoCustomType>) => {
    const msgs = i18n.getMessagesbyContext(c);
    const {
        blockList, sendBlockList, noLimitSendAddressList,
        verifiedAddressList, fromBlockList, clearFromBlockList, emailRuleSettings, addressCreationSettings,
        sendMailLimitConfig
    } = await c.req.json();
    if (!blockList || !sendBlockList || !verifiedAddressList) {
        return c.text(msgs.InvalidInputMsg, 400)
    }
    const addressCreationSettingsUpdate = normalizeAddressCreationSettingsUpdate(addressCreationSettings);
    if (!addressCreationSettingsUpdate) {
        return c.text(msgs.InvalidInputMsg, 400)
    }
    if (!c.env.SEND_MAIL && verifiedAddressList.length > 0) {
        return c.text(msgs.EnableSendMailMsg, 400)
    }
    // 所有输入依赖都先校验，再执行任意写入，避免接口返回 400 时出现部分设置已落库的半成功状态。
    // Older clients send [] for unrelated edits. Only a deliberate clear may erase keywords.
    const updateKeywords = Array.isArray(fromBlockList) && (fromBlockList.length > 0 || clearFromBlockList === true);
    if (updateKeywords && !c.env.KV) {
        return c.text(msgs.EnableKVMsg, 400)
    }
    if (emailRuleSettings != null && (typeof emailRuleSettings !== 'object' || Array.isArray(emailRuleSettings))) {
        return c.text(msgs.InvalidInputMsg, 400)
    }
    const moveBlockedToJunk = emailRuleSettings?.moveBlockedToJunk;
    if (moveBlockedToJunk !== undefined && typeof moveBlockedToJunk !== 'boolean') {
        return c.text(msgs.InvalidInputMsg, 400)
    }
    if (moveBlockedToJunk && !await junkFolderAvailable(c.env)) {
        return c.text(msgs.JunkFolderMigrationMsg, 400)
    }
    if (sendMailLimitConfig && !validateSendMailLimitConfig(sendMailLimitConfig)) {
        return c.text(msgs.InvalidInputMsg, 400)
    }
    const sendMailLimitConfigToSave = sendMailLimitConfig
        ? getSendMailLimitConfigToSave(sendMailLimitConfig)
        : null;
    await saveSetting(c, CONSTANTS.ADDRESS_BLOCK_LIST_KEY, JSON.stringify(blockList));
    await saveSetting(c, CONSTANTS.SEND_BLOCK_LIST_KEY, JSON.stringify(sendBlockList));
    await saveSetting(c, CONSTANTS.VERIFIED_ADDRESS_LIST_KEY, JSON.stringify(verifiedAddressList));
    await saveSetting(c, CONSTANTS.NO_LIMIT_SEND_ADDRESS_LIST_KEY, JSON.stringify(noLimitSendAddressList || []));
    // Legacy clients omit the Junk switch. Preserve it in the same write, while
    // json_insert leaves an explicit true or false from the request untouched.
    await c.env.DB.prepare(`
        INSERT INTO settings (key, value) VALUES (?, ?)
        ON CONFLICT(key) DO UPDATE SET
            value = CASE
                WHEN json_valid(settings.value) AND json_type(settings.value, '$.moveBlockedToJunk') IN ('true', 'false')
                THEN json_insert(excluded.value, '$.moveBlockedToJunk', settings.value -> '$.moveBlockedToJunk')
                ELSE excluded.value
            END,
            updated_at = datetime('now')
    `).bind(CONSTANTS.EMAIL_RULE_SETTINGS_KEY, JSON.stringify(emailRuleSettings || {})).run();
    if (addressCreationSettingsUpdate.shouldUpdate) {
        if (addressCreationSettingsUpdate.shouldClear) {
            await deleteSetting(c, CONSTANTS.ADDRESS_CREATION_SETTINGS_KEY);
        } else {
            await saveSetting(
                c, CONSTANTS.ADDRESS_CREATION_SETTINGS_KEY,
                JSON.stringify({
                    enableSubdomainMatch: addressCreationSettingsUpdate.nextEnableSubdomainMatch
                })
            )
        }
    }
    if (sendMailLimitConfigToSave) {
        await saveSetting(
            c, CONSTANTS.SEND_MAIL_LIMIT_CONFIG_KEY,
            JSON.stringify(sendMailLimitConfigToSave)
        )
    }
    // D1 and KV cannot share a transaction. Never clear the sender blocklist if
    // a settings write failed, or skip an explicit change based on a stale KV read.
    if (updateKeywords && c.env.KV) {
        try {
            await c.env.KV.put(CONSTANTS.EMAIL_KV_BLACK_LIST, JSON.stringify(fromBlockList));
        } catch (error) {
            console.error('Sender blocklist update failed', error);
            return c.text(msgs.SenderBlocklistSaveFailedMsg, 503);
        }
    }
    return c.json({ success: true });
};

export default { get, save };
