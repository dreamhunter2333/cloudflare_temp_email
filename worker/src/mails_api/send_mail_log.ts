export const getSendErrorCode = (error: unknown): string => {
    if (error && typeof error === 'object' && 'code' in error
        && typeof error.code === 'string' && /^E_[A-Z0-9_]{1,64}$/.test(error.code)) {
        return error.code;
    }
    if (!(error instanceof Error)) return 'unknown';

    // Provider messages can echo recipients, credentials or message content.
    const resend = /^Resend error: ([a-z_]{1,64}) /.exec(error.message);
    if (resend) return resend[1];
    const smtp = /^(?:Invalid (?:RCPT TO|MAIL FROM): <[^>]*>|Failed to send DATA:|Failed send email body:) ([45]\d{2})\b/.exec(error.message);
    if (smtp) return `SMTP_${smtp[1]}`;
    if (error.message === 'Timeout while waiting for smtp server response') return 'SMTP_TIMEOUT';
    if (error instanceof TypeError) return 'TypeError';
    return 'unknown';
};

export const mailFailureLog = (
    stage: 'primary' | 'fallback' | 'admin_binding',
    provider: 'cloudflare' | 'resend' | 'smtp',
    senderDomain: string, error: unknown,
) => ({
    message: 'Mail send failed',
    stage,
    provider,
    senderDomain: /^[a-z0-9.-]{1,253}$/i.test(senderDomain) ? senderDomain : undefined,
    code: getSendErrorCode(error),
});
