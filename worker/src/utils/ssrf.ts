/**
 * SSRF guard for user-configured outbound URLs (webhooks, Bark server).
 *
 * Rejects non-http(s) schemes, embedded credentials, localhost / internal
 * hostnames, and IP literals in private, loopback, link-local, CGNAT,
 * benchmarking, multicast and reserved ranges. IPv4 literals in
 * non-standard forms (single integer, hex, octal) are normalised by the
 * WHATWG URL parser before we see them, and IPv4-mapped IPv6 literals are
 * unwrapped and checked as IPv4.
 *
 * Note: Workers cannot resolve DNS before fetch, so a public hostname that
 * resolves to a private address cannot be detected here. Callers must also
 * use `redirect: "manual"` so a public URL cannot bounce the request to a
 * private target; Cloudflare's fetch additionally refuses private IPs.
 */

export type UrlValidationOptions = {
    /** Only allow https (used for the Bark server URL). */
    httpsOnly?: boolean;
};

const BLOCKED_HOSTNAMES = new Set([
    "localhost",
    "metadata.google.internal",
    "metadata.goog",
]);

const BLOCKED_SUFFIXES = [".localhost", ".local", ".internal", ".intranet", ".home", ".corp", ".lan"];

function parseIpv4(host: string): number[] | null {
    const parts = host.split(".");
    if (parts.length !== 4) return null;
    const nums: number[] = [];
    for (const part of parts) {
        if (!/^\d{1,3}$/.test(part)) return null;
        const n = Number(part);
        if (n > 255) return null;
        nums.push(n);
    }
    return nums;
}

function isPrivateIpv4([a, b, c]: number[]): boolean {
    return (
        a === 0 || // 0.0.0.0/8 "this host"
        a === 10 || // private
        a === 127 || // loopback
        (a === 169 && b === 254) || // link-local (cloud metadata)
        (a === 172 && b >= 16 && b <= 31) || // private
        (a === 192 && b === 168) || // private
        (a === 192 && b === 0 && c === 0) || // 192.0.0.0/24 IETF special registry
        (a === 192 && b === 0 && c === 2) || // 192.0.2.0/24 TEST-NET-1
        (a === 198 && (b === 18 || b === 19)) || // benchmarking 198.18.0.0/15
        (a === 198 && b === 51 && c === 100) || // 198.51.100.0/24 TEST-NET-2
        (a === 203 && b === 0 && c === 113) || // 203.0.113.0/24 TEST-NET-3
        (a === 100 && b >= 64 && b <= 127) || // CGNAT 100.64.0.0/10
        a >= 224 // multicast + reserved
    );
}

/** Expand an IPv6 literal (without brackets) to 8 groups, or null. */
function parseIpv6(host: string): number[] | null {
    let addr = host.toLowerCase();
    // IPv4 tail, e.g. ::ffff:127.0.0.1 (URL parser usually rewrites to hex)
    const v4Tail = addr.match(/(\d+\.\d+\.\d+\.\d+)$/);
    if (v4Tail) {
        const v4 = parseIpv4(v4Tail[1]);
        if (!v4) return null;
        const hi = ((v4[0] << 8) | v4[1]).toString(16);
        const lo = ((v4[2] << 8) | v4[3]).toString(16);
        addr = addr.slice(0, addr.length - v4Tail[1].length) + hi + ":" + lo;
    }
    const halves = addr.split("::");
    if (halves.length > 2) return null;
    const left = halves[0] ? halves[0].split(":") : [];
    const right = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
    if (halves.length === 1 && left.length !== 8) return null;
    if (left.length + right.length > 8) return null;
    const groups = [...left, ...Array(8 - left.length - right.length).fill("0"), ...right];
    const nums = groups.map((g) => (/^[0-9a-f]{1,4}$/.test(g) ? parseInt(g, 16) : NaN));
    return nums.some(Number.isNaN) ? null : nums;
}

function isPrivateIpv6(g: number[]): boolean {
    if (g.every((n) => n === 0)) return true; // :: unspecified
    if (g.slice(0, 7).every((n) => n === 0) && g[7] === 1) return true; // ::1 loopback
    // IPv4-mapped ::ffff:a.b.c.d and IPv4-compatible ::a.b.c.d
    if (g.slice(0, 5).every((n) => n === 0) && (g[5] === 0xffff || g[5] === 0)) {
        return isPrivateIpv4([g[6] >> 8, g[6] & 0xff, g[7] >> 8, g[7] & 0xff]);
    }
    if ((g[0] & 0xfe00) === 0xfc00) return true; // fc00::/7 unique local
    if ((g[0] & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
    if ((g[0] & 0xff00) === 0xff00) return true; // ff00::/8 multicast
    if (g[0] === 0x2001 && g[1] === 0x0db8) return true; // documentation
    if (g[0] === 0x2001 && g[1] === 0x0002 && g[2] === 0x0000) return true; // 2001:2::/48 benchmarking (RFC 5180)
    if (g[0] === 0x2001 && (g[1] & 0xfff0) === 0x0010) return true; // 2001:10::/28 ORCHID (RFC 4843)
    if (g[0] === 0x2001 && (g[1] & 0xfff0) === 0x0020) return true; // 2001:20::/28 ORCHIDv2 (RFC 7343)
    if (g[0] === 0x0064 && g[1] === 0xff9b) return true; // NAT64 well-known prefix
    return false;
}

/**
 * Validate a user-configured outbound URL.
 * Returns an error message, or null when the URL is acceptable.
 */
export function validateOutboundUrl(raw: string, options: UrlValidationOptions = {}): string | null {
    if (!raw || typeof raw !== "string") return "URL is required";
    let url: URL;
    try {
        url = new URL(raw.trim());
    } catch {
        return "Invalid URL";
    }
    if (options.httpsOnly ? url.protocol !== "https:" : !["http:", "https:"].includes(url.protocol)) {
        return options.httpsOnly ? "Only https URLs are allowed" : "Only http/https URLs are allowed";
    }
    if (url.username || url.password) return "URLs with embedded credentials are not allowed";
    const host = url.hostname.toLowerCase().replace(/\.$/, "");
    if (!host) return "Invalid URL host";
    if (BLOCKED_HOSTNAMES.has(host) || BLOCKED_SUFFIXES.some((s) => host.endsWith(s))) {
        return "URL host is not allowed";
    }
    const bare = host.startsWith("[") && host.endsWith("]") ? host.slice(1, -1) : host;
    const v4 = parseIpv4(bare);
    if (v4) return isPrivateIpv4(v4) ? "URL host is not allowed" : null;
    if (bare.includes(":")) {
        const v6 = parseIpv6(bare);
        if (!v6) return "Invalid URL host";
        return isPrivateIpv6(v6) ? "URL host is not allowed" : null;
    }
    // A bare integer / hex host that survived URL parsing is an encoded IP.
    if (/^(0x[0-9a-f]+|\d+)$/.test(bare)) return "URL host is not allowed";
    return null;
}
