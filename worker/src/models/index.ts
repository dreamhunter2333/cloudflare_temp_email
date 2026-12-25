import type {
    AuthenticatorTransportFuture,
    CredentialDeviceType,
    Base64URLString,
} from '@simplewebauthn/server';
import type { WorkerMailerOptions } from 'worker-mailer';
import type { FilterExpression } from '../utils/filter';

export type Passkey = {
    id: Base64URLString;
    publicKey: string;
    counter: number;
    deviceType: CredentialDeviceType;
    backedUp: boolean;
    transports?: AuthenticatorTransportFuture[];
};

export class AdminWebhookSettings {
    enableAllowList: boolean;
    allowList: string[];

    constructor(enableAllowList: boolean, allowList: string[]) {
        this.enableAllowList = enableAllowList;
        this.allowList = allowList;
    }
}

export type WebhookMail = {
    id: string;
    url?: string;
    attachments?: { filename: string, mimeType: string, url: string }[];
    from: string;
    to: string;
    subject: string;
    raw: string;
    parsedText: string;
    parsedHtml: string;
    aiExtract: ExtractResult | null;
    aiExtractType: string;
    aiExtractResult: string;
    aiExtractResultText: string;
}

export type CustomSqlCleanup = {
    id: string;           // Unique identifier
    name: string;         // Cleanup task name
    sql: string;          // Custom SQL statement (DELETE only)
    enabled: boolean;     // Whether to enable auto cleanup
}

export type CleanupSettings = {

    enableMailsAutoCleanup: boolean | undefined;
    cleanMailsDays: number;
    enableUnknowMailsAutoCleanup: boolean | undefined;
    cleanUnknowMailsDays: number;
    enableSendBoxAutoCleanup: boolean | undefined;
    cleanSendBoxDays: number;
    enableAddressAutoCleanup: boolean | undefined;
    cleanAddressDays: number;
    enableInactiveAddressAutoCleanup: boolean | undefined;
    cleanInactiveAddressDays: number;
    enableUnboundAddressAutoCleanup: boolean | undefined;
    cleanUnboundAddressDays: number;
    enableEmptyAddressAutoCleanup: boolean | undefined;
    cleanEmptyAddressDays: number;
    customSqlCleanupList: CustomSqlCleanup[] | undefined;
}

export class GeoData {

    ip: string;
    country: string | undefined;
    city: string | undefined;
    timezone: string | undefined;
    postalCode: string | undefined;
    region: string | undefined;
    latitude: number | undefined;
    longitude: number | undefined;
    regionCode: string | undefined;
    asOrganization: string | undefined;

    constructor(ip: string | null, data: GeoData | undefined | null) {
        const {
            country, city, timezone, postalCode, region,
            latitude, longitude, regionCode, asOrganization
        } = data || {};
        this.ip = ip || "unknown";
        this.country = country;
        this.city = city;
        this.timezone = timezone;
        this.postalCode = postalCode;
        this.region = region;
        this.latitude = latitude;
        this.longitude = longitude;
        this.regionCode = regionCode;
        this.asOrganization = asOrganization;
    }
}

export class UserSettings {

    enable: boolean | undefined;
    enableMailVerify: boolean | undefined;
    verifyMailSender: string | undefined;
    fallbackEmailSenders: string[];
    enableMailAllowList: boolean | undefined;
    mailAllowList: string[] | undefined;
    maxAddressCount: number;
    enableEmailCheckRegex: boolean | undefined;
    emailCheckRegex: string | undefined;

    constructor(data: UserSettings | undefined | null) {
        const {
            enable, enableMailVerify, verifyMailSender, fallbackEmailSenders,
            enableMailAllowList, mailAllowList, maxAddressCount,
            enableEmailCheckRegex, emailCheckRegex
        } = data || {};
        this.enable = enable;
        this.enableMailVerify = enableMailVerify;
        this.verifyMailSender = verifyMailSender;
        this.fallbackEmailSenders = Array.isArray(fallbackEmailSenders) ? fallbackEmailSenders : [];
        this.enableMailAllowList = enableMailAllowList;
        this.mailAllowList = mailAllowList;
        this.maxAddressCount = (typeof maxAddressCount === "number" && maxAddressCount >= 0) ? maxAddressCount : 5;
        this.enableEmailCheckRegex = enableEmailCheckRegex;
        this.emailCheckRegex = emailCheckRegex;
    }
}

export class AddressCreationSettings {

    enableSubdomainMatch: boolean | undefined;

    constructor(data: AddressCreationSettings | undefined | null) {
        const { enableSubdomainMatch } = data || {};
        this.enableSubdomainMatch = enableSubdomainMatch;
    }
}

export class UserInfo {

    geoData: GeoData;
    userEmail: string;

    constructor(geoData: GeoData, userEmail: string) {
        this.geoData = geoData;
        this.userEmail = userEmail;
    }
}

export class WebhookSettings {
    filter?: FilterExpression | null;
    enabled: boolean = false
    url: string = ''
    method: string = 'POST'
    headers: string = JSON.stringify({
        "Content-Type": "application/json"
    }, null, 2)
    body: string = JSON.stringify({
        "id": "${id}",
        "url": "${url}",
        "from": "${from}",
        "to": "${to}",
        "subject": "${subject}",
        "raw": "${raw}",
        "parsedText": "${parsedText}",
        "parsedHtml": "${parsedHtml}",
        "aiExtractType": "${aiExtractType}",
        "aiExtractResult": "${aiExtractResult}",
        "aiExtractResultText": "${aiExtractResultText}",
    }, null, 2)
}

export type UserOauth2Settings = {
    name: string;
    icon?: string;                // SVG icon string for the provider
    clientID: string;
    clientSecret: string;
    authorizationURL: string;
    accessTokenURL: string;
    accessTokenFormat: string;
    userInfoURL: string;
    redirectURL: string;
    logoutURL?: string;
    userEmailKey: string;
    enableEmailFormat?: boolean;  // Enable email format transformation
    userEmailFormat?: string;     // Regex pattern to match email
    userEmailReplace?: string;    // Replacement template using $1, $2, etc.
    scope: string;
    enableMailAllowList?: boolean | undefined;
    mailAllowList?: string[] | undefined;
}

export type EmailRuleSettings = {
    moveBlockedToJunk?: boolean;
    blockReceiveUnknowAddressEmail: boolean;
    emailForwardingList: SubdomainForwardAddressList[]
}

export type AiExtractSettings = {
    enableAllowList: boolean;
    allowList: string[];
}

export type SendMailRequest = {
    from_name: string;
    to_mail: string;
    to_name: string;
    subject: string;
    content: string;
    is_html: boolean;
};

export enum SendMailProvider {
    Resend = "resend",
    Smtp = "smtp",
}

export type SendMailFallbackProvider =
    | { provider: SendMailProvider.Resend; resendToken: string; domains?: string[] }
    | { provider: SendMailProvider.Smtp; smtpConfig: Record<string, WorkerMailerOptions> };

export type SendMailFallbackProviders = SendMailFallbackProvider[];

export type SendMailLimitConfig = {
    dailyEnabled: boolean;
    monthlyEnabled: boolean;
    dailyLimit: number | null;
    monthlyLimit: number | null;
}

export type RoleConfig = {
    maxAddressCount?: number;
    // future configs can be added here
}

export type RoleAddressConfig = Record<string, RoleConfig>;

export type RawMailRow = {
    id: number;
    message_id?: string;
    source?: string;
    address?: string;
    raw?: string;
    raw_blob?: unknown;
    raw_chunk_key?: string | null;
    unassigned_recipient?: string | null;
    metadata?: string | null;
    is_unread?: number | null;
    is_junk?: number;
    created_at?: string;
}

export type ExtractResult = {
    type: 'auth_code' | 'auth_link' | 'service_link' | 'subscription_link' | 'other_link' | 'none';
    result: string;
    result_text: string;
}
