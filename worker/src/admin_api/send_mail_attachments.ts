// JSON cannot carry bytes, and the SEND_MAIL binding sends a string `content` as-is, so a base64 string
// would reach the recipient as the file's text. Attachments marked `encoding: "base64"` are decoded to
// bytes; any other attachment is passed through unchanged.
export const decodeBase64Attachment = <T extends Record<string, unknown>>(attachment: T): T | Omit<T, "encoding"> => {
    if (!attachment || attachment.encoding !== "base64" || typeof attachment.content !== "string") {
        return attachment;
    }
    const { encoding, content, ...rest } = attachment;
    const binary = atob((content as string).replace(/\s/g, ""));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return { ...rest, content: bytes.buffer } as Omit<T, "encoding">;
}
