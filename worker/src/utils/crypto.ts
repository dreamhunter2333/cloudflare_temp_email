import { Buffer } from "node:buffer";
import { timingSafeEqual } from "node:crypto";

export function timingSafeEqualStrings(left: string, right: string): boolean {
    if (left.length !== right.length) return false;
    return timingSafeEqual(Buffer.from(left, "utf16le"), Buffer.from(right, "utf16le"));
}
