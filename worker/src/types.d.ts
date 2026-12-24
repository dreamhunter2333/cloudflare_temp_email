type UserRole = {
    domains: string[] | undefined | null,
    role: string,
    prefix: string | undefined | null
}

type SmtpImapProxyConfig = {
    smtp?: {
        host?: string
        port?: number | string
        starttls?: boolean | string
    }
    imap?: {
        host?: string
        port?: number | string
        starttls?: boolean | string
    }
}

type Bindings = {
    // bindings
    DB: D1Database
    KV: KVNamespace
    RATE_LIMITER: RateLimit
    SEND_MAIL: SendEmail
    ASSETS: Fetcher
    AI: Ai

    // config
    DEFAULT_LANG: string | undefined
    TITLE: string | undefined
    ANNOUNCEMENT: string | undefined | null
    ALWAYS_SHOW_ANNOUNCEMENT: string | boolean | undefined
    PREFIX: string | undefined
    ADDRESS_CHECK_REGEX: string | undefined
    ADDRESS_REGEX: string | undefined
    MIN_ADDRESS_LEN: string | number | undefined
    MAX_ADDRESS_LEN: string | number | undefined
    DEFAULT_DOMAINS: string | string[] | undefined
    DOMAINS: string | string[] | undefined
    ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH: string | boolean | undefined
    RANDOM_SUBDOMAIN_DOMAINS: string | string[] | undefined
    RANDOM_SUBDOMAIN_LENGTH: string | number | undefined
    DISABLE_CUSTOM_ADDRESS_NAME: string | boolean | undefined
    DISABLE_ADDRESS_UPDATED_AT: string | boolean | undefined
    CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST: string | boolean | undefined
    ADMIN_USER_ROLE: string | undefined
    USER_DEFAULT_ROLE: string | UserRole | undefined
    USER_ROLES: string | UserRole[] | undefined
    DOMAIN_LABELS: string | string[] | undefined
    PASSWORDS: string | string[] | undefined
    ADMIN_PASSWORDS: string | string[] | undefined
    ADMIN_API_IP_WHITELIST: string | string[] | undefined
    DISABLE_ADMIN_PASSWORD_CHECK: string | boolean | undefined
    JWT_SECRET: string
    BLACK_LIST: string | undefined
    ENABLE_AUTO_REPLY: string | boolean | undefined
    ENABLE_WEB_PUSH?: string | boolean
    VAPID_PUBLIC_KEY?: string
    VAPID_PRIVATE_KEY?: string
    VAPID_SUBJECT?: string
    ENABLE_WEBHOOK: string | boolean | undefined
    DISABLE_USER_SYSTEM: string | boolean | undefined
    ENABLE_USER_CREATE_EMAIL: string | boolean | undefined
    DISABLE_ANONYMOUS_USER_CREATE_EMAIL: string | boolean | undefined
    ENABLE_USER_DELETE_EMAIL: string | boolean | undefined
    ENABLE_ADDRESS_PASSWORD: string | boolean | undefined
    ADDRESS_PASSWORD_LOGIN_ONLY: string | boolean | undefined
    ENABLE_AGENT_EMAIL_INFO: string | boolean | undefined
    ENABLE_REDEEM_CODE: string | boolean | undefined
    REDEEM_CODE_URL: string | undefined
    SMTP_IMAP_PROXY_CONFIG: string | SmtpImapProxyConfig | undefined
    ENABLE_INDEX_ABOUT: string | boolean | undefined
    DEFAULT_SEND_BALANCE: number | string | undefined
    DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE?: boolean | string
    NO_LIMIT_SEND_ROLE: string | undefined | null
    ADMIN_CONTACT: string | undefined
    COPYRIGHT: string | undefined
    STATUS_URL: string | undefined
    DISABLE_SHOW_GITHUB: string | boolean | undefined
    DISABLE_SHOW_GITHUB_FOR_USER: string | boolean | undefined
    FORWARD_ADDRESS_LIST: string | string[] | undefined

    ENABLE_CHECK_JUNK_MAIL: string | boolean | undefined
    JUNK_MAIL_CHECK_LIST: string | string[] | undefined
    JUNK_MAIL_FORCE_PASS_LIST: string | string[] | undefined

    ENABLE_ANOTHER_WORKER: string | boolean | undefined
    ANOTHER_WORKER_LIST: string | AnotherWorker[] | undefined

    SUBDOMAIN_FORWARD_ADDRESS_LIST: string | SubdomainForwardAddressList[] | undefined

    REMOVE_ALL_ATTACHMENT: string | boolean | undefined
    REMOVE_EXCEED_SIZE_ATTACHMENT: string | boolean | undefined

    // s3 config
    S3_ENDPOINT: string | undefined
    S3_ACCESS_KEY_ID: string | undefined
    S3_SECRET_ACCESS_KEY: string | undefined
    S3_BUCKET: string | undefined
    S3_URL_EXPIRES: number | undefined

    // cf turnstile
    CF_TURNSTILE_SITE_KEY: string | undefined
    CF_TURNSTILE_SECRET_KEY: string | undefined

    // resend
    RESEND_TOKEN: string | undefined
    [key: `RESEND_TOKEN_${string}`]: string | undefined

    // SMTP config
    SMTP_CONFIG: string | object | undefined
    SEND_MAIL_DOMAINS: string | string[] | undefined
    SEND_MAIL_FALLBACK_PROVIDERS?: string

    // telegram config
    TELEGRAM_BOT_TOKEN: string
    TELEGRAM_WEBHOOK_SECRET: string | undefined
    TG_MAX_ADDRESS: number | undefined
    TG_BOT_INFO: string | object | undefined
    TG_ALLOW_USER_LANG: string | boolean | undefined
    ENABLE_TG_PUSH_ATTACHMENT: string | boolean | undefined

    // webhook config
    FRONTEND_URL: string | undefined
    BACKEND_URL: string | undefined

    // AI extraction config
    ENABLE_AI_EMAIL_EXTRACT: string | boolean | undefined
    AI_EXTRACT_MODE: string | undefined
    AI_EXTRACT_MODEL: string | undefined

    ENABLE_AI_SEND_REVIEW?: string | boolean
    AI_SEND_REVIEW_PROVIDER?: string
    AI_SEND_REVIEW_MODEL?: string
    AI_SEND_REVIEW_BASE_URL?: string
    AI_SEND_REVIEW_API_KEY?: string
    AI_SEND_REVIEW_PROMPT?: string

    ENABLE_MAIL_PROCESSING?: string | boolean
    ENABLE_CUSTOM_MAIL_PROCESSING?: string | boolean
    ENABLE_MAIL_PROCESSING_READ_FROM_SERVER?: string | boolean
    MAIL_PROCESSING_MAX_INPUT_LENGTH?: string | number
    MAIL_PROCESSING_PROVIDER?: string
    MAIL_PROCESSING_MODEL?: string
    MAIL_PROCESSING_BASE_URL?: string
    MAIL_PROCESSING_API_KEY?: string
    MAIL_PROCESSING_SUMMARY_PROMPT?: string
    MAIL_PROCESSING_TRANSLATION_PROMPT?: string

    // gzip compression for raw_mails
    ENABLE_MAIL_GZIP: string | boolean | undefined
    ENABLE_RAW_MAIL_CHUNKS: string | boolean | undefined
    ENABLE_MAIL_READ_STATUS: string | boolean | undefined
    ENABLE_ADDRESS_EXPIRY: string | boolean | undefined
    CLEANUP_BATCH_SIZE: string | number | undefined
}

type JwtType = 'address_credential_login' | 'address_password_login'

type JwtPayload = {
    address: string
    address_id: number
    type?: JwtType
    iat?: number
    exp?: number
}

type UserPayload = {
    user_email: string
    user_id: number
    exp: number
    iat: number
}

type Variables = {
    userPayload: UserPayload,
    userRolePayload: string | undefined | null,
    jwtPayload: JwtPayload,
    lang: string | undefined | null
}

type HonoCustomType = {
    "Bindings": Bindings;
    "Variables": Variables;
}

type AnotherWorker = {
    binding: string | undefined | null,
    method: string | undefined | null,
    keywords: string[] | undefined | null
}

type RPCEmailMessage = {
    from: string | undefined | null,
    to: string | undefined | null,
    rawEmail: string | undefined | null,
    headers: object | undefined | null,
}

type ParsedEmailAttachment = {
    filename: string,
    mimeType: string,
    content: Uint8Array,
    disposition: string,
}

type ParsedEmailContext = {
    rawEmail: string,
    parsedEmail?: {
        sender: string,
        subject: string,
        text: string,
        html: string,
        headers?: Record<string, string>[],
        attachments?: ParsedEmailAttachment[],
    } | undefined
}

type SubdomainForwardAddressList = {
    domains: string[] | undefined | null,
    forward: string,
    deleteOriginal?: boolean,
    // 来源地址正则匹配 (可选，兼容原配置)
    sourcePatterns?: string[] | undefined | null,  // 来源地址正则表达式列表
    sourceMatchMode?: 'any' | 'all' | undefined,   // 匹配模式: any-任一匹配, all-全部匹配
    recipientPatterns?: string[] | undefined | null,
    recipientMatchMode?: 'any' | 'all' | undefined,
}
