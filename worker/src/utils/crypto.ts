import { Buffer } from "node:buffer";
import { timingSafeEqual } from "node:crypto";

export function timingSafeEqualStrings(left: string, right: string): boolean {
    const leftBytes = Buffer.from(left, "utf16le");
    const rightBytes = Buffer.from(right, "utf16le");
    return leftBytes.length === rightBytes.length && timingSafeEqual(leftBytes, rightBytes);
}
