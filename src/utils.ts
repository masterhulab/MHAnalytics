export const MAX_URL_LENGTH = 2048;
export const DEFAULT_TZ_OFFSET = 8;

export const getErrorMessage = (err: unknown): string => {
    if (err instanceof Error) return err.message;
    if (err && typeof err === 'object' && 'message' in err) {
        return String((err as { message: unknown }).message);
    }
    return String(err ?? '');
};

export const isBot = (userAgent: string): boolean => {
    const bots = /bot|spider|crawl|slurp|facebook|whatsapp|preview|curl|wget|googlebot|bingbot|yandex|baiduspider|sogou|360spider|bytespider|toutiao|sosospider|yisouspider|headlesschrome|phantomjs|archiver|php|python|perl|go-http-client|ahrefs|mj12bot|semrush|dotbot|petalbot|discord|telegram|slack|linkedin|twitter/i;
    return bots.test(userAgent);
};

export const parseCommaSeparated = (str?: string): string[] => {
    if (!str) {
        return [];
    }
    return str.split(',').map(s => s.trim()).filter(Boolean);
};

export const checkOrigin = (origin: string, allowed: string[] | '*'): boolean => {
    if (allowed === '*') {
        return true;
    }

    let originUrl: URL;
    try {
        originUrl = new URL(origin);
    } catch {
        return false;
    }
    const normalizedOrigin = originUrl.origin;

    return allowed.some(rawPattern => {
        const pattern = rawPattern.trim().replace(/\/+$/, '');
        if (!pattern) return false;
        if (pattern === '*') return true;
        if (pattern === normalizedOrigin || pattern === origin) {
            return true;
        }

        let expectedProtocol: string | null = null;
        let hostPattern = pattern;
        const protoIdx = pattern.indexOf('://');
        if (protoIdx !== -1) {
            expectedProtocol = pattern.slice(0, protoIdx + 1).toLowerCase();
            hostPattern = pattern.slice(protoIdx + 3);
        }

        if (expectedProtocol && originUrl.protocol !== expectedProtocol) {
            return false;
        }

        if (hostPattern.startsWith('*.')) {
            const domain = hostPattern.slice(2).toLowerCase();
            if (!domain) return false;
            const host = originUrl.hostname.toLowerCase();
            return host === domain || host.endsWith('.' + domain);
        }

        return false;
    });
};

export const escapeHtml = (str: string): string => {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
};

export const isValidUrl = (urlString: string): boolean => {
    try {
        const url = new URL(urlString);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
};

/**
 * Constant-time string comparison to mitigate timing attacks.
 */
export const safeEqual = (a: string, b: string): boolean => {
    if (typeof a !== 'string' || typeof b !== 'string') return false;
    const aBytes = new TextEncoder().encode(a);
    const bBytes = new TextEncoder().encode(b);
    let diff = aBytes.length ^ bBytes.length;
    const len = Math.max(aBytes.length, bBytes.length);
    for (let i = 0; i < len; i++) {
        diff |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
    }
    return diff === 0;
};

export const sanitizeUrl = (urlString: string): string => {
    try {
        const url = new URL(urlString);
        const sensitiveKeys = [
            'token', 'key', 'password', 'secret', 'access_token', 'auth',
            'authorization', 'session_id', 'sid', 'jwt'
        ];
        sensitiveKeys.forEach(key => url.searchParams.delete(key));
        return url.toString().substring(0, MAX_URL_LENGTH);
    } catch {
        return urlString.substring(0, MAX_URL_LENGTH);
    }
};

export const resolveTzOffset = (dbValue?: string | null, envValue?: string): number => {
    const parse = (raw?: string | null): number | null => {
        if (!raw) return null;
        const parsed = parseInt(raw.trim(), 10);
        return Number.isFinite(parsed) ? parsed : null;
    };

    const offset = parse(dbValue) ?? parse(envValue) ?? DEFAULT_TZ_OFFSET;
    return Math.min(14, Math.max(-12, offset));
};

export const sha256 = async (input: string): Promise<string> => {
    const data = new TextEncoder().encode(input);
    const buf = await crypto.subtle.digest('SHA-256', data);
    const bytes = new Uint8Array(buf);
    let hex = '';
    for (let i = 0; i < bytes.length; i++) {
        hex += bytes[i].toString(16).padStart(2, '0');
    }
    return hex;
};

/**
 * Generates a daily rotating, irreversible session identifier from IP, User-Agent, and local date.
 */
export const dailySessionId = async (
    ip: string,
    userAgent: string,
    tzOffsetHours: number = 0
): Promise<string> => {
    const dayKey = localDayKey(tzOffsetHours);
    const digest = await sha256(`${dayKey}|${ip}|${userAgent}`);
    return digest.slice(0, 32);
};

export const localDayKey = (tzOffsetHours: number = 0): string => {
    const nowMs = Date.now() + tzOffsetHours * 3600 * 1000;
    const d = new Date(nowMs);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
};

export const parseDeviceCategory = (ua: string): 'Desktop' | 'Mobile' | 'Tablet' => {
    if (!ua) return 'Desktop';
    const lower = ua.toLowerCase();
    if (/(ipad|tablet|(android(?!.*mobile))|playbook|silk)/i.test(lower)) {
        return 'Tablet';
    }
    if (/(mobile|iphone|ipod|android|blackberry|opera mini|windows phone)/i.test(lower)) {
        return 'Mobile';
    }
    return 'Desktop';
};

export const parseReferrerGroup = (referrer?: string): { group: 'Search' | 'Social' | 'Referral' | 'Direct'; name: string } => {
    if (!referrer || referrer.trim() === '') {
        return { group: 'Direct', name: 'Direct' };
    }

    let hostname = '';
    try {
        const normalized = referrer.includes('://')
            ? referrer
            : 'http://' + referrer;
        hostname = new URL(normalized).hostname.toLowerCase();
    } catch {
        return { group: 'Direct', name: 'Direct' };
    }

    if (/(^|\.)google\./i.test(hostname)) return { group: 'Search', name: 'Google' };
    if (/(^|\.)bing\.com$/i.test(hostname)) return { group: 'Search', name: 'Bing' };
    if (/(^|\.)baidu\.com$/i.test(hostname)) return { group: 'Search', name: 'Baidu' };
    if (/(^|\.)duckduckgo\.com$/i.test(hostname)) return { group: 'Search', name: 'DuckDuckGo' };
    if (/(^|\.)sogou\.com$/i.test(hostname)) return { group: 'Search', name: 'Sogou' };
    if (/(^|\.)so\.com$/i.test(hostname)) return { group: 'Search', name: '360 Search' };
    if (/(^|\.)yahoo\./i.test(hostname)) return { group: 'Search', name: 'Yahoo' };
    if (/(^|\.)yandex\./i.test(hostname)) return { group: 'Search', name: 'Yandex' };

    if (/(^|\.)github\.com$/i.test(hostname)) return { group: 'Social', name: 'GitHub' };
    if (/(^|\.)(twitter\.com|x\.com|t\.co)$/i.test(hostname)) return { group: 'Social', name: 'Twitter / X' };
    if (/(^|\.)reddit\.com$/i.test(hostname)) return { group: 'Social', name: 'Reddit' };
    if (/(^|\.)v2ex\.com$/i.test(hostname)) return { group: 'Social', name: 'V2EX' };
    if (/(^|\.)zhihu\.com$/i.test(hostname)) return { group: 'Social', name: 'Zhihu' };
    if (/(^|\.)facebook\.com$/i.test(hostname)) return { group: 'Social', name: 'Facebook' };
    if (/(^|\.)linkedin\.com$/i.test(hostname)) return { group: 'Social', name: 'LinkedIn' };
    if (/(^|\.)(youtube\.com|youtu\.be)$/i.test(hostname)) return { group: 'Social', name: 'YouTube' };
    if (/(^|\.)bilibili\.com$/i.test(hostname)) return { group: 'Social', name: 'Bilibili' };
    if (/(^|\.)weibo\.com$/i.test(hostname)) return { group: 'Social', name: 'Weibo' };

    return { group: 'Referral', name: hostname };
};
