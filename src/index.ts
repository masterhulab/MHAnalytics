import { Hono, Context, Next } from 'hono';
import { cors } from 'hono/cors';
import { AppEnv } from './types';
import { checkOrigin, parseCommaSeparated } from './utils';
import { AnalyticsService } from './analytics';
import {
    handleDashboard,
    serveTracker,
    serveFavicon,
    handleSetup,
    handleCollectGet,
    handleCollectPost,
    handleStats,
    handlePublicCounts,
    handleAdminDashboard,
    handleAdminGetSettings,
    handleAdminUpdateSettings,
    handleAdminDeleteSetting,
    handleAdminClearData,
    handleAdminCleanData,
    handleAdminOptimize,
    handleAdminExport
} from './controllers';

const app = new Hono<AppEnv>();

app.use('*', async (c, next) => {
    await next();
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('X-Frame-Options', 'DENY');
    c.header('X-XSS-Protection', '0');
    c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    c.header('Permissions-Policy', 'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()');
    const csp = [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://cdn.jsdelivr.net",
        "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: https:",
        "connect-src 'self'",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'",
    ].join('; ');
    c.header('Content-Security-Policy', csp);
});

app.use('*', async (c, next) => {
    c.set('analytics', new AnalyticsService(c.env.DB));
    await next();
});

app.onError((err, c) => {
    console.error(`[Analytics Error] ${err.message}`, err);
    return c.json({ error: 'Internal Server Error' }, 500);
});

app.use('/*', async (c, next) => {
    const origin = c.req.header('Origin');
    if (!origin) return await next();

    let allowed = c.env.ALLOWED_ORIGINS || '*';
    try {
        const dbAllowed = await c.get('analytics').getSetting('allowedOrigins', true);
        if (dbAllowed) allowed = dbAllowed;
    } catch {
        // Fallback to env if DB is not initialized yet
    }

    const allowedTrim = allowed.trim();
    const corsMiddleware = cors({
        origin: () => {
            if (allowedTrim === '' || allowedTrim === '*') return origin;
            const allowedOrigins = parseCommaSeparated(allowedTrim);
            if (allowedOrigins.includes('*')) return origin;
            return checkOrigin(origin, allowedOrigins) ? origin : null;
        },
        credentials: true,
    });
    return corsMiddleware(c, next);
});

const noCache = async (c: Context<AppEnv>, next: Next) => {
    await next();
    if (c.req.method === 'GET' && c.res.status === 200) {
        c.header('Cache-Control', 'no-cache');
    }
};

app.get('/', noCache, handleDashboard);
app.get('/tracker.js', serveTracker);
app.get('/main.js', serveTracker);
app.get('/favicon.ico', serveFavicon);
app.get('/setup', handleSetup);

app.get('/api/event', handleCollectGet);
app.post('/api/event', handleCollectPost);
app.get('/api/stats', handleStats);
app.get('/api/info', handlePublicCounts);

app.get('/admin', noCache, handleAdminDashboard);
app.get('/api/admin/settings', handleAdminGetSettings);
app.post('/api/admin/settings', handleAdminUpdateSettings);
app.delete('/api/admin/settings/:key', handleAdminDeleteSetting);
app.post('/api/admin/clearData', handleAdminClearData);
app.post('/api/admin/cleanOldData', handleAdminCleanData);
app.post('/api/admin/optimize', handleAdminOptimize);
app.get('/api/admin/export', handleAdminExport);

export default app;
