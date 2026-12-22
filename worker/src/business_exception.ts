import type { ClientErrorStatusCode, ServerErrorStatusCode } from 'hono/utils/http-status';

export class BusinessException extends Error {
    constructor(message: string, readonly status: ClientErrorStatusCode | ServerErrorStatusCode = 400) {
        super(message);
    }
}
