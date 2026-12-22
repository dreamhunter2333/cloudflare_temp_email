export const sendMailWithFallback = async <T>(
    candidates: T[],
    send: (candidate: T) => Promise<void>,
): Promise<T> => {
    for (const [index, candidate] of candidates.entries()) {
        try {
            await send(candidate);
            return candidate;
        } catch (error) {
            if (index === candidates.length - 1) throw error;
            console.warn("Mail delivery failed, trying the next candidate", error instanceof Error ? error.name : "UnknownError");
        }
    }
    throw new Error("No email delivery candidate configured");
};
