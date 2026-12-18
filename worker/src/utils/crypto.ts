import { Buffer } from "node:buffer";
import { timingSafeEqual } from "node:crypto";

export function timingSafeEqualStrings(left: string, right: string): boolean {
    if (left.length !== right.length) return false;
    return timingSafeEqual(Buffer.from(left, "utf16le"), Buffer.from(right, "utf16le"));
}

export function matchesPassword(password: unknown, passwords: string[]): boolean {
    if (typeof password !== "string" || !password) return false;
    let matched = false;
    for (const candidate of passwords) {
        if (typeof candidate === "string" && timingSafeEqualStrings(candidate, password)) matched = true;
    }
    return matched;
}
