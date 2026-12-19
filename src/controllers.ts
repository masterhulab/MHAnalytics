import { Context } from 'hono';
import { trackerScript } from './tracker';
import { getDashboardHtml } from './dashboard';
import { adminHtml } from './admin';
import { AppEnv, CollectPayload, AdminSettings, VisitRecord } from './types';
import {
    isBot,
    checkOrigin,
    parseCommaSeparated,
    escapeHtml,
    isValidUrl,
    sanitizeUrl,
    safeEqual,
    dailySessionId,
    resolveTzOffset
} from './utils';

const FAVICON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6366F1"/><stop offset="100%" stop-color="#7C3AED"/></linearGradient></defs><rect width="32" height="32" rx="8" fill="url(#g)"/><rect x="7" y="17" width="4" height="8" rx="1.5" fill="#fff"/><rect x="14" y="12" width="4" height="13" rx="1.5" fill="#fff"/><rect x="21" y="7" width="4" height="18" rx="1.5" fill="#fff"/></svg>';
const MAX_DURATION_SEC = 86400;
const MIN_RETENTION_DAYS = 7;
const DEFAULT_RETENTION_DAYS = 180;
const VALID_RANGES = new Set(['24h', '7d', '30d', '3m', '6m', '1y', 'all']);
const VALID_SETTING_KEY = /^[a-zA-Z0-9_.-]{1,64}$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const extractApiKey = (c: Context<AppEnv>): string | null => {
    const auth = c.req.header('Authorization');
    if (auth) {
        if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
        return auth.trim();
    }
    const headerKey = c.req.header('X-API-Key');
    if (headerKey) return headerKey.trim();
    return c.req.query('key') || null;
};

export const checkApiKey = async (
    c: Context<AppEnv>,
    requireConfigured = false
): Promise<'ok' | 'unconfigured' | 'unauthorized'> => {
    const analytics = c.get('analytics');
    const dbApiKey = await analytics.getSetting('apiKey');
    const finalApiKey = dbApiKey || c.env.API_KEY;

    if (!finalApiKey) {
        return requireConfigured ? 'unconfigured' : 'ok';
    }

    const apiKey = extractApiKey(c);
    if (!apiKey) return 'unauthorized';
    return safeEqual(apiKey, finalApiKey) ? 'ok' : 'unauthorized';
};

export const validateApiKey = async (
    c: Context<AppEnv>,
    requireConfigured = false
): Promise<boolean> => {
    return (await checkApiKey(c, requireConfigured)) === 'ok';
};

const rejectApiKeyFailure = (c: Context<AppEnv>, status: 'unconfigured' | 'unauthorized') => {
    if (status === 'unconfigured') {
        return c.json({
            error: 'API key not configured. Set API_KEY in /admin or environment variables.',
            code: 'API_KEY_NOT_CONFIGURED'
        }, 403);
    }
    return c.json({ error: 'Unauthorized', code: 'UNAUTHORIZED' }, 401);
};

export const handleDashboard = async (c: Context<AppEnv>) => {
    const analytics = c.get('analytics');
    const dbSettings = await analytics.getAllSettings();

    const siteName = escapeHtml(dbSettings.siteName || c.env.SITE_NAME || 'MHAnalytics');
    const authorName = escapeHtml(dbSettings.authorName || c.env.AUTHOR_NAME || 'masterhulab');

    const { apiKey: _stripped, ...safeSettings } = dbSettings;

    const html = getDashboardHtml({
        appTitle: siteName,
        authorName,
        faviconSvg: FAVICON_SVG,
        startYear: 2026,
        requireAuth: !!(dbSettings.apiKey || c.env.API_KEY),
        settings: safeSettings
    });

    return c.html(html);
};

export const serveTracker = (c: Context<AppEnv>) => {
    const origin = new URL(c.req.url).origin;
    const script = trackerScript.replace('{{AUTO_API_DOMAIN}}', origin);

    return c.body(script, 200, {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Cache-Control': 'public, max-age=1800, s-maxage=1800'
    });
};

export const serveFavicon = (c: Context<AppEnv>) => {
    return c.body(
        FAVICON_SVG,
        200,
        { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' }
    );
};

export const handleSetup = async (c: Context<AppEnv>) => {
    if (!await validateApiKey(c)) {
        return c.json({ error: 'Unauthorized' }, 401);
    }
    const analytics = c.get('analytics');
    await analytics.initialize();
    return c.json({ status: 'ok', message: 'Database initialized' });
};

const scheduleBackground = async (c: Context<AppEnv>, task: Promise<unknown>): Promise<void> => {
    try {
        const ctx = c.executionCtx;
        if (ctx && typeof ctx.waitUntil === 'function') {
            ctx.waitUntil(task);
            return;
        }
    } catch {
        // ExecutionContext is unavailable outside Cloudflare Workers runtime
    }
    await task;
};

const processEvent = async (c: Context<AppEnv>, data: {
    url: string;
    referrer?: string;
    sessionId?: string;
    duration?: number;
    eventName?: string;
    eventData?: string;
}): Promise<Response> => {
    const { url: rawUrl, referrer: rawReferrer, duration, eventName, eventData } = data;

    if (!rawUrl) {
        return c.json({ error: 'Missing URL' }, 400);
    }

    if (!isValidUrl(rawUrl)) {
        return c.json({ error: 'Invalid URL' }, 400);
    }
    const url = sanitizeUrl(rawUrl);

    const userAgent = c.req.header('User-Agent') || 'Unknown';
    if (isBot(userAgent)) {
        return c.json({ status: 'ignored', reason: 'bot' });
    }

    const analytics = c.get('analytics');
    const dbSettings = await analytics.getAllSettings(true);

    const ip = c.req.header('CF-Connecting-IP') || '0.0.0.0';
    const country = c.req.header('CF-IPCountry') || 'XX';

    const ignoredIps = parseCommaSeparated(dbSettings.ignoreIps || c.env.IGNORE_IPS || '');
    if (ignoredIps.includes(ip)) {
        return c.json({ status: 'ignored', reason: 'ip' });
    }

    let domain = '';
    try {
        const u = new URL(url);
        domain = u.hostname;

        const ignoredPaths = parseCommaSeparated(dbSettings.ignorePaths || c.env.IGNORE_PATHS || '');
        if (ignoredPaths.some(p => u.pathname.startsWith(p))) {
            return c.json({ status: 'ignored', reason: 'path' });
        }
    } catch {
        domain = 'unknown';
    }

    const tzOffset = resolveTzOffset(dbSettings.tzOffset, c.env.TZ_OFFSET);
    const sessionId = await dailySessionId(ip, userAgent, tzOffset);

    if (typeof duration === 'number' && Number.isFinite(duration) && duration > 0 && !eventName) {
        const clamped = Math.min(Math.round(duration), MAX_DURATION_SEC);
        await scheduleBackground(
            c,
            analytics.updateDuration(sessionId, url, clamped)
                .catch(err => console.error('[Duration Update Error]', err))
        );
        return c.json({ status: 'ok' }, 202);
    }

    const referrer = rawReferrer ? sanitizeUrl(rawReferrer) : '';
    const clampedDuration = (typeof duration === 'number' && Number.isFinite(duration) && duration > 0)
        ? Math.min(Math.round(duration), MAX_DURATION_SEC)
        : undefined;

    const visitData: VisitRecord = {
        url,
        referrer,
        user_agent: userAgent,
        ip,
        country,
        domain,
        session_id: sessionId,
        duration: clampedDuration,
        event_name: eventName ? String(eventName).slice(0, 64) : undefined,
        event_data: eventData ? String(eventData).slice(0, 1024) : undefined
    };

    try {
        let hasCtx = false;
        try {
            const ctx = c.executionCtx;
            if (ctx && typeof ctx.waitUntil === 'function') {
                ctx.waitUntil(
                    analytics.recordVisit(visitData).catch(err => console.error('[Async Ingest Error]', err))
                );
                hasCtx = true;
            }
        } catch {
            // Fall back to awaited insert outside Workers ExecutionContext
        }
        if (hasCtx) {
            return c.json({ status: 'ok' }, 202);
        }
        await analytics.recordVisit(visitData);
        return c.json({ status: 'ok' }, 201);
    } catch (e: unknown) {
        console.error('Ingest Error:', e);
        return c.json({ error: 'Ingest Failed' }, 500);
    }
};

const enforceOrigin = async (c: Context<AppEnv>): Promise<Response | null> => {
    const analytics = c.get('analytics');
    const dbSettings = await analytics.getAllSettings(true);
    const configured = dbSettings.allowedOrigins || c.env.ALLOWED_ORIGINS || '';
    const allowedRaw = configured.trim();
    if (allowedRaw === '') return null;

    const allowedOrigins = parseCommaSeparated(allowedRaw);
    if (allowedOrigins.includes('*') || allowedOrigins.length === 0) return null;

    let requestOrigin = c.req.header('Origin');
    if (!requestOrigin) {
        const referer = c.req.header('Referer');
        if (referer) {
            try { requestOrigin = new URL(referer).origin; } catch {}
        }
    }

    if (!requestOrigin) return null;
    if (!checkOrigin(requestOrigin, allowedOrigins)) {
        return c.json({ status: 'ignored', reason: 'origin_mismatch' }, 403);
    }
    return null;
};

export const handleCollectGet = async (c: Context<AppEnv>) => {
    const blocked = await enforceOrigin(c);
    if (blocked) return blocked;

    const rawDuration = c.req.query('d');
    const parsedDuration = rawDuration ? Number(rawDuration) : undefined;
    return processEvent(c, {
        url: c.req.query('u') || c.req.query('url') || '',
        referrer: c.req.query('r') || c.req.query('referrer') || '',
        sessionId: c.req.query('s') || c.req.query('sessionId'),
        duration: Number.isFinite(parsedDuration) ? parsedDuration : undefined,
        eventName: c.req.query('e') || undefined,
        eventData: c.req.query('ed') || undefined
    });
};

export const handleCollectPost = async (c: Context<AppEnv>) => {
    const blocked = await enforceOrigin(c);
    if (blocked) return blocked;

    let payload: CollectPayload;
    try {
        payload = await c.req.json();
    } catch {
        try {
            const text = await c.req.text();
            payload = JSON.parse(text);
        } catch {
            return c.json({ error: 'Invalid JSON' }, 400);
        }
    }

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        return c.json({ error: 'Invalid JSON' }, 400);
    }

    return processEvent(c, {
        url: payload.url,
        referrer: payload.referrer,
        sessionId: payload.sessionId,
        duration: typeof payload.duration === 'number' ? payload.duration : undefined,
        eventName: payload.eventName,
        eventData: payload.eventData
    });
};

export const handleStats = async (c: Context<AppEnv>) => {
    if (!await validateApiKey(c)) {
        return c.json({ error: 'Unauthorized' }, 401);
    }

    const rawRange = c.req.query('range') || '24h';
    const range = VALID_RANGES.has(rawRange) ? rawRange : '24h';
    const domain = c.req.query('domain');
    const analytics = c.get('analytics');

    let dbTz: string | null = null;
    try {
        dbTz = await analytics.getSetting('tzOffset');
    } catch {}
    const tzOffset = resolveTzOffset(dbTz, c.env.TZ_OFFSET);

    try {
        const data = await analytics.getDashboardStats(range, domain, tzOffset);
        return c.json(data);
    } catch (e: unknown) {
        console.error('Stats Error:', e);
        return c.json({ error: 'Stats Failed' }, 500);
    }
};

export const handlePublicCounts = async (c: Context<AppEnv>) => {
    const rawUrl = c.req.query('url');
    if (!rawUrl) {
        return c.json({ error: 'Missing URL' }, 400);
    }

    if (!isValidUrl(rawUrl)) {
        return c.json({ error: 'Invalid URL' }, 400);
    }
    const url = sanitizeUrl(rawUrl);

    let domain = '';
    try {
        domain = new URL(url).hostname;
    } catch {
        return c.json({ error: 'Invalid URL' }, 400);
    }

    const analytics = c.get('analytics');
    let dbTz: string | null = null;
    try {
        dbTz = await analytics.getSetting('tzOffset');
    } catch {}
    const tzOffset = resolveTzOffset(dbTz, c.env.TZ_OFFSET);

    try {
        const counts = await analytics.getPublicCounts(domain, url, tzOffset);
        return c.json(counts, 200, { 'Cache-Control': 'public, max-age=30, s-maxage=60' });
    } catch (e: unknown) {
        console.error('Counts Error:', e);
        return c.json({ error: 'Counts Failed' }, 500);
    }
};

export const handleAdminDashboard = async (c: Context<AppEnv>) => {
    const analytics = c.get('analytics');
    const dbSettings = await analytics.getAllSettings();
    const finalApiKey = dbSettings.apiKey || c.env.API_KEY;

    const html = adminHtml({
        appTitle: escapeHtml(dbSettings.siteName || c.env.SITE_NAME || 'MHAnalytics'),
        authorName: escapeHtml(dbSettings.authorName || c.env.AUTHOR_NAME || 'masterhulab'),
        faviconSvg: FAVICON_SVG,
        requireAuth: !!finalApiKey
    });

    return c.html(html);
};

export const handleAdminGetSettings = async (c: Context<AppEnv>) => {
    if (!await validateApiKey(c)) {
        return c.json({ error: 'Unauthorized' }, 401);
    }

    const analytics = c.get('analytics');
    const dbSettings = await analytics.getAllSettings(false);

    const { apiKey: _dbApiKey, ...customSettings } = dbSettings;
    const rawApiKey = _dbApiKey || c.env.API_KEY || '';
    const dbStats = await analytics.getDbOverview();
    const settings: AdminSettings & Record<string, unknown> = {
        ...customSettings,
        siteName: dbSettings.siteName || c.env.SITE_NAME || 'MHAnalytics',
        authorName: dbSettings.authorName || c.env.AUTHOR_NAME || 'masterhulab',
        apiKey: rawApiKey ? '********' : '',
        _hasApiKey: !!rawApiKey,
        _stats: dbStats,
        allowedOrigins: dbSettings.allowedOrigins || c.env.ALLOWED_ORIGINS || '*',
        ignoreIps: dbSettings.ignoreIps || c.env.IGNORE_IPS || '',
        ignorePaths: dbSettings.ignorePaths || c.env.IGNORE_PATHS || '',
        tzOffset: dbSettings.tzOffset || c.env.TZ_OFFSET || '8',
        showChart: dbSettings.showChart !== 'false',
        showPages: dbSettings.showPages !== 'false',
        showReferrers: dbSettings.showReferrers !== 'false',
        showCountries: dbSettings.showCountries !== 'false',
        showOS: dbSettings.showOS !== 'false',
        showBrowsers: dbSettings.showBrowsers !== 'false',
        showDevices: dbSettings.showDevices !== 'false',
        showSources: dbSettings.showSources !== 'false',
        showEvents: dbSettings.showEvents !== 'false',
        retentionDays: dbSettings.retentionDays || '180'
    };

    return c.json(settings);
};

export const handleAdminUpdateSettings = async (c: Context<AppEnv>) => {
    if (!await validateApiKey(c)) {
        return c.json({ error: 'Unauthorized' }, 401);
    }

    let settings: unknown;
    try {
        settings = await c.req.json();
    } catch {
        return c.json({ error: 'Invalid JSON' }, 400);
    }

    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
        return c.json({ error: 'Invalid settings payload' }, 400);
    }

    const entries: Array<[string, string]> = [];
    for (const [key, value] of Object.entries(settings)) {
        if (key.startsWith('_') || FORBIDDEN_KEYS.has(key) || !VALID_SETTING_KEY.test(key)) {
            continue;
        }
        if (key === 'apiKey') {
            const trimmed = String(value || '').trim();
            if (!trimmed || trimmed === '********') continue;
            entries.push([key, trimmed]);
            continue;
        }
        if (key === 'tzOffset') {
            entries.push([key, String(resolveTzOffset(String(value ?? ''), c.env.TZ_OFFSET))]);
            continue;
        }
        if (key === 'retentionDays') {
            const parsed = Math.floor(Number(value));
            const safeDays = Number.isFinite(parsed) && parsed > 0
                ? Math.min(3650, Math.max(MIN_RETENTION_DAYS, parsed))
                : DEFAULT_RETENTION_DAYS;
            entries.push([key, String(safeDays)]);
            continue;
        }
        if (typeof value === 'boolean') {
            entries.push([key, value ? 'true' : 'false']);
            continue;
        }
        entries.push([key, String(value ?? '')]);
    }

    const analytics = c.get('analytics');
    await analytics.setSettings(entries);
    return c.json({ status: 'ok' });
};

export const handleAdminDeleteSetting = async (c: Context<AppEnv>) => {
    const auth = await checkApiKey(c, false);
    if (auth !== 'ok') {
        return rejectApiKeyFailure(c, auth);
    }

    const key = c.req.param('key');
    if (!key || FORBIDDEN_KEYS.has(key) || !VALID_SETTING_KEY.test(key)) {
        return c.json({ error: 'Invalid setting key' }, 400);
    }

    const analytics = c.get('analytics');
    await analytics.deleteSetting(key);
    return c.json({ status: 'ok' });
};

export const handleAdminClearData = async (c: Context<AppEnv>) => {
    const auth = await checkApiKey(c, true);
    if (auth !== 'ok') {
        return rejectApiKeyFailure(c, auth);
    }

    const analytics = c.get('analytics');
    await analytics.clearVisits();
    return c.json({ status: 'ok' });
};

export const handleAdminCleanData = async (c: Context<AppEnv>) => {
    const auth = await checkApiKey(c, true);
    if (auth !== 'ok') {
        return rejectApiKeyFailure(c, auth);
    }

    const body = await c.req.json<{ days?: number }>().catch(() => ({ days: DEFAULT_RETENTION_DAYS }));
    const days = Math.max(MIN_RETENTION_DAYS, Math.floor(Number(body.days) || DEFAULT_RETENTION_DAYS));

    const analytics = c.get('analytics');
    const deletedRows = await analytics.cleanOldVisits(days);
    return c.json({ status: 'ok', cleanedOlderThanDays: days, deletedRows });
};

export const handleAdminOptimize = async (c: Context<AppEnv>) => {
    const auth = await checkApiKey(c, true);
    if (auth !== 'ok') {
        return rejectApiKeyFailure(c, auth);
    }

    const analytics = c.get('analytics');
    await analytics.optimizeDb();
    return c.json({ status: 'ok' });
};

const escapeCsvCell = (raw: string): string => {
    const val = raw || '';
    const safe = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
    return `"${safe.replace(/"/g, '""')}"`;
};

export const handleAdminExport = async (c: Context<AppEnv>) => {
    const auth = await checkApiKey(c, true);
    if (auth !== 'ok') {
        return rejectApiKeyFailure(c, auth);
    }

    const rawRange = c.req.query('range') || '30d';
    const safeRange = VALID_RANGES.has(rawRange) ? rawRange : '30d';
    const domain = c.req.query('domain');
    const format = (c.req.query('format') || 'csv').toLowerCase();

    const analytics = c.get('analytics');
    const records = await analytics.exportVisits(safeRange, domain);

    if (format === 'json') {
        return c.body(JSON.stringify(records), 200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Content-Disposition': `attachment; filename="mhanalytics-export-${safeRange}.json"`
        });
    }

    const header = 'Timestamp,URL,Referrer,Country,Domain,User Agent\n';
    const rows = records.map(r => [
        escapeCsvCell(r.timestamp),
        escapeCsvCell(r.url),
        escapeCsvCell(r.referrer),
        escapeCsvCell(r.country),
        escapeCsvCell(r.domain),
        escapeCsvCell(r.user_agent)
    ].join(',')).join('\n');

    return c.body('\uFEFF' + header + rows, 200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="mhanalytics-export-${safeRange}.csv"`
    });
};
