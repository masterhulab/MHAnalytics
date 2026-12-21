const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const utils = require('../.test-dist/utils.js');
const analyticsMod = require('../.test-dist/analytics.js');
const app = require('../.test-dist/index.js').default;

function createMockD1() {
    const sqlite = new DatabaseSync(':memory:');
    sqlite.exec('PRAGMA journal_mode = MEMORY;');

    const normalize = (v) => (v === undefined ? null : v);

    const makeStatement = (sql, params = []) => {
        const stmtObj = {
            _sql: sql,
            _params: params,
            bind(...args) {
                return makeStatement(sql, args.map(normalize));
            },
            async first(colName) {
                const s = sqlite.prepare(sql);
                const row = s.get(...params) || null;
                if (!row) return null;
                const plain = { ...row };
                return colName ? plain[colName] : plain;
            },
            async all() {
                const s = sqlite.prepare(sql);
                const rows = s.all(...params).map((r) => ({ ...r }));
                return { results: rows, success: true, meta: { changes: 0 } };
            },
            async run() {
                const trimmed = sql.trim().toUpperCase();
                if (trimmed.startsWith('CREATE') || trimmed.startsWith('ALTER') || trimmed.startsWith('PRAGMA')) {
                    sqlite.exec(sql);
                    return { results: [], success: true, meta: { changes: 0 } };
                }
                const s = sqlite.prepare(sql);
                const info = s.run(...params);
                return {
                    results: [],
                    success: true,
                    meta: {
                        changes: Number(info.changes || 0),
                        last_row_id: Number(info.lastInsertRowid || 0)
                    }
                };
            }
        };
        return stmtObj;
    };

    return {
        sqlite,
        prepare(sql) {
            return makeStatement(sql);
        },
        async batch(statements) {
            const results = [];
            for (const st of statements) {
                const upper = st._sql.trim().toUpperCase();
                if (upper.startsWith('SELECT')) {
                    results.push(await st.all());
                } else {
                    results.push(await st.run());
                }
            }
            return results;
        },
        async exec(sql) {
            sqlite.exec(sql);
            return { count: 1, duration: 0 };
        }
    };
}

function makeEnv(db, extra = {}) {
    return { DB: db, ...extra };
}

describe('utils', () => {
    it('detects common bots and allows normal browsers', () => {
        assert.equal(utils.isBot('Mozilla/5.0 (compatible; Googlebot/2.1)'), true);
        assert.equal(utils.isBot('curl/8.0.1'), true);
        assert.equal(utils.isBot('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0'), false);
    });

    it('checks origins with exact match and domain/protocol wildcards', () => {
        assert.equal(utils.checkOrigin('https://example.com', '*'), true);
        assert.equal(utils.checkOrigin('https://blog.example.com', ['*.example.com']), true);
        assert.equal(utils.checkOrigin('https://example.com', ['*.example.com']), true);
        assert.equal(utils.checkOrigin('https://sub.example.com', ['https://*.example.com']), true);
        assert.equal(utils.checkOrigin('http://sub.example.com', ['https://*.example.com']), false);
        assert.equal(utils.checkOrigin('https://evilexample.com', ['*.example.com']), false);
        assert.equal(utils.checkOrigin('not-a-url', ['*.example.com']), false);
    });

    it('compares secrets in constant time', () => {
        assert.equal(utils.safeEqual('secret-key-123', 'secret-key-123'), true);
        assert.equal(utils.safeEqual('secret-key-123', 'secret-key-124'), false);
        assert.equal(utils.safeEqual('short', 'much-longer-key'), false);
    });

    it('sanitizes sensitive query params and clamps long URLs', () => {
        const cleaned = utils.sanitizeUrl('https://example.com/path?token=abc&jwt=xyz&page=2');
        assert.equal(cleaned, 'https://example.com/path?page=2');

        const longUrl = 'https://example.com/' + 'a'.repeat(3000);
        assert.equal(utils.sanitizeUrl(longUrl).length, utils.MAX_URL_LENGTH);
    });

    it('resolves timezone offsets with DB priority and bounds clamping', () => {
        assert.equal(utils.resolveTzOffset('-5', '8'), -5);
        assert.equal(utils.resolveTzOffset('', '3'), 3);
        assert.equal(utils.resolveTzOffset('bad', 'bad'), 8);
        assert.equal(utils.resolveTzOffset('99', '0'), 14);
        assert.equal(utils.resolveTzOffset('-99', '0'), -12);
    });

    it('categorizes referrers and devices accurately', () => {
        assert.deepEqual(utils.parseReferrerGroup(''), { group: 'Direct', name: 'Direct' });
        assert.deepEqual(utils.parseReferrerGroup('https://www.google.com/search?q=test'), { group: 'Search', name: 'Google' });
        assert.deepEqual(utils.parseReferrerGroup('https://github.com/masterhulab'), { group: 'Social', name: 'GitHub' });
        assert.deepEqual(utils.parseReferrerGroup('https://news.ycombinator.com/item?id=1'), { group: 'Referral', name: 'news.ycombinator.com' });

        assert.equal(utils.parseDeviceCategory('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile'), 'Mobile');
        assert.equal(utils.parseDeviceCategory('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)'), 'Tablet');
        assert.equal(utils.parseDeviceCategory('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), 'Desktop');
    });
});

describe('D1 schema, migrations, ingestion, and stats', () => {
    let db;

    beforeEach(() => {
        db = createMockD1();
        analyticsMod.invalidateSettingsCache();
        analyticsMod.invalidateDomainsCache();
    });

    it('initializes cleanly from schema.sql', async () => {
        const schemaSql = fs.readFileSync(path.resolve(__dirname, '../schema.sql'), 'utf8');
        await db.exec(schemaSql);
        const env = makeEnv(db);

        const res = await app.request('http://localhost/api/event', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15',
                'CF-Connecting-IP': '1.2.3.4',
                'CF-IPCountry': 'US'
            },
            body: JSON.stringify({ url: 'https://example.com/' })
        }, env);

        assert.equal(res.status, 201);
        const count = await db.prepare('SELECT COUNT(*) as c FROM visits').first('c');
        assert.equal(count, 1);
    });

    it('auto-migrates legacy visits schema missing duration/event columns', async () => {
        await db.exec(`
            CREATE TABLE visits (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              url TEXT,
              referrer TEXT,
              user_agent TEXT,
              ip TEXT,
              country TEXT,
              domain TEXT,
              session_id TEXT,
              timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `);

        const svc = new analyticsMod.AnalyticsService(db);
        await svc.recordVisit({
            url: 'https://example.com/legacy',
            referrer: '',
            user_agent: 'Chrome/120.0.0.0',
            ip: '8.8.8.8',
            country: 'US',
            domain: 'example.com',
            session_id: 'sess-1',
            duration: 20,
            event_name: 'load',
            event_data: 'ok'
        });

        const row = await db.prepare('SELECT url, duration, event_name FROM visits WHERE session_id = ?')
            .bind('sess-1')
            .first();
        assert.equal(row.url, 'https://example.com/legacy');
        assert.equal(row.duration, 20);
        assert.equal(row.event_name, 'load');
    });

    it('updates duration on existing visit without inflating PV or zeroing bounceRate', async () => {
        const schemaSql = fs.readFileSync(path.resolve(__dirname, '../schema.sql'), 'utf8');
        await db.exec(schemaSql);
        const env = makeEnv(db);
        const headers = {
            'Content-Type': 'application/json',
            'User-Agent': 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64) Firefox/120.0',
            'CF-Connecting-IP': '203.0.113.10',
            'CF-IPCountry': 'JP'
        };

        const visitRes = await app.request('http://localhost/api/event', {
            method: 'POST',
            headers,
            body: JSON.stringify({ url: 'https://example.com/post', referrer: 'https://www.google.com/' })
        }, env);
        assert.equal(visitRes.status, 201);

        const durRes = await app.request('http://localhost/api/event', {
            method: 'POST',
            headers,
            body: JSON.stringify({ url: 'https://example.com/post', sessionId: 'client-random', duration: 45 })
        }, env);
        assert.equal(durRes.status, 202);

        const directRes = await app.request('http://localhost/api/event', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
                'CF-Connecting-IP': '203.0.113.11',
                'CF-IPCountry': 'US'
            },
            body: JSON.stringify({ url: 'https://example.com/direct' })
        }, env);
        assert.equal(directRes.status, 201);

        const customEvtRes = await app.request('http://localhost/api/event', {
            method: 'POST',
            headers,
            body: JSON.stringify({
                url: 'https://example.com/post',
                eventName: 'signup',
                eventData: '{"plan":"pro"}'
            })
        }, env);
        assert.equal(customEvtRes.status, 201);

        const statsRes = await app.request('http://localhost/api/stats?range=all', {}, env);
        assert.equal(statsRes.status, 200);
        const stats = await statsRes.json();

        assert.equal(stats.summary.pv, 2);
        assert.equal(stats.summary.uv, 2);
        assert.equal(stats.summary.bounceRate, 100);
        assert.equal(stats.summary.avgDuration, 45);
        assert.ok(stats.topSources.some((s) => s.key === 'Google' && s.count === 1));
        assert.ok(stats.topSources.some((s) => s.key === 'Direct' && s.count === 1));
        assert.ok(stats.topEvents.some((e) => e.key === 'signup' && e.count === 1));
        assert.equal(stats.summary.prevPv, null);
        assert.ok(stats.topOS.some((s) => s.key === 'Ubuntu'));
        assert.ok(stats.topBrowsers.some((s) => s.key === 'Firefox'));

        const storedEvents = await db.prepare("SELECT COUNT(*) as c FROM visits WHERE event_name = 'signup'").first('c');
        assert.equal(storedEvents, 1);

        const infoRes = await app.request('http://localhost/api/info?url=' + encodeURIComponent('https://example.com/post'), {}, env);
        assert.equal(infoRes.status, 200);
        const info = await infoRes.json();
        assert.equal(info.page.pv, 1);
        assert.equal(info.site.uv, 2);

        const oldTs = new Date(Date.now() - 10 * 24 * 3600 * 1000)
            .toISOString().slice(0, 19).replace('T', ' ');
        await db.prepare(
            `INSERT INTO visits (url, referrer, user_agent, ip, country, domain, session_id, duration, timestamp) ` +
            `VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind('https://example.com/old', '', 'Chrome/120', '9.9.9.9', 'US', 'example.com', 'prev-sess', 30, oldTs).run();

        const stats7d = await (await app.request('http://localhost/api/stats?range=7d', {}, env)).json();
        assert.equal(stats7d.summary.pv, 2);
        assert.equal(stats7d.summary.prevPv, 1);
        assert.equal(stats7d.summary.prevUv, 1);
        assert.equal(stats7d.summary.prevBounceRate, 100);
        assert.equal(stats7d.summary.prevAvgDuration, 30);

        for (const badBody of ['null', '[]', '"str"']) {
            const badRes = await app.request('http://localhost/api/event', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: badBody
            }, env);
            assert.equal(badRes.status, 400);
        }
    });

    it('filters bots, ignored IPs, ignored paths, and disallowed origins', async () => {
        const schemaSql = fs.readFileSync(path.resolve(__dirname, '../schema.sql'), 'utf8');
        await db.exec(schemaSql);
        const env = makeEnv(db, {
            ALLOWED_ORIGINS: 'https://*.example.com',
            IGNORE_IPS: '10.0.0.1',
            IGNORE_PATHS: '/admin,/internal'
        });

        const botRes = await app.request('http://localhost/api/event', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'User-Agent': 'Googlebot/2.1', 'Origin': 'https://app.example.com' },
            body: JSON.stringify({ url: 'https://app.example.com/' })
        }, env);
        assert.equal((await botRes.json()).reason, 'bot');

        const ipRes = await app.request('http://localhost/api/event', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'User-Agent': 'Chrome/120', 'CF-Connecting-IP': '10.0.0.1', 'Origin': 'https://app.example.com' },
            body: JSON.stringify({ url: 'https://app.example.com/' })
        }, env);
        assert.equal((await ipRes.json()).reason, 'ip');

        const pathRes = await app.request('http://localhost/api/event', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'User-Agent': 'Chrome/120', 'Origin': 'https://app.example.com' },
            body: JSON.stringify({ url: 'https://app.example.com/internal/secret' })
        }, env);
        assert.equal((await pathRes.json()).reason, 'path');

        const originRes = await app.request('http://localhost/api/event', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'User-Agent': 'Chrome/120', 'Origin': 'https://evil.com' },
            body: JSON.stringify({ url: 'https://evil.com/' })
        }, env);
        assert.equal(originRes.status, 403);
    });
});

describe('Auth, Admin APIs, CSV injection defense, and SSR HTML/JS', () => {
    let db;

    beforeEach(async () => {
        db = createMockD1();
        const schemaSql = fs.readFileSync(path.resolve(__dirname, '../schema.sql'), 'utf8');
        await db.exec(schemaSql);
        analyticsMod.invalidateSettingsCache();
        analyticsMod.invalidateDomainsCache();
    });

    it('blocks destructive/export admin endpoints when API_KEY is not configured', async () => {
        const env = makeEnv(db);

        for (const [method, url] of [
            ['POST', 'http://localhost/api/admin/clearData'],
            ['POST', 'http://localhost/api/admin/cleanOldData'],
            ['GET', 'http://localhost/api/admin/export'],
            ['POST', 'http://localhost/api/admin/optimize']
        ]) {
            const res = await app.request(url, { method }, env);
            assert.equal(res.status, 403, `${method} ${url} should return 403 when unconfigured`);
            const errBody = await res.json();
            assert.equal(errBody.code, 'API_KEY_NOT_CONFIGURED');
        }

        const delUnconfigured = await app.request('http://localhost/api/admin/settings/siteName', {
            method: 'DELETE'
        }, env);
        assert.equal(delUnconfigured.status, 200);

        const setupRes = await app.request('http://localhost/api/admin/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ apiKey: 'initial-secret', siteName: 'MySite' })
        }, env);
        assert.equal(setupRes.status, 200);

        const lockedStats = await app.request('http://localhost/api/stats', {}, env);
        assert.equal(lockedStats.status, 401);

        const okBearer = await app.request('http://localhost/api/stats', {
            headers: { 'Authorization': 'Bearer initial-secret' }
        }, env);
        assert.equal(okBearer.status, 200);

        const okHeader = await app.request('http://localhost/api/stats', {
            headers: { 'X-API-Key': 'initial-secret' }
        }, env);
        assert.equal(okHeader.status, 200);
    });

    it('enforces minimum retention, sanitizes export range, and blocks CSV formulas', async () => {
        const env = makeEnv(db, { API_KEY: 'top-secret' });
        await db.prepare(
            `INSERT INTO visits (url, referrer, user_agent, ip, country, domain, session_id, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind('=CMD|calc!A0', 'https://ref.com', 'Chrome', '1.1.1.1', 'US', 'example.com', 's1', '2020-01-01 00:00:00').run();
        await db.prepare(
            `INSERT INTO visits (url, referrer, user_agent, ip, country, domain, session_id, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))`
        ).bind('+SUM(1,2)', '=HYPERLINK("http://evil")', 'Chrome', '1.1.1.2', 'US', 'example.com', 's2').run();

        const exportRes = await app.request('http://localhost/api/admin/export?range=evil%22&format=csv', {
            headers: { 'Authorization': 'Bearer top-secret' }
        }, env);
        assert.equal(exportRes.status, 200);
        assert.equal(exportRes.headers.get('Content-Disposition'), 'attachment; filename="mhanalytics-export-30d.csv"');
        const csvBytes = new Uint8Array(await exportRes.arrayBuffer());
        assert.deepEqual(Array.from(csvBytes.slice(0, 3)), [0xEF, 0xBB, 0xBF]);
        const csv = Buffer.from(csvBytes).toString('utf8');
        assert.ok(csv.includes('"\'+SUM(1,2)"'));
        assert.ok(csv.includes('"\'=HYPERLINK(""http://evil"")"'));

        const cleanRes = await app.request('http://localhost/api/admin/cleanOldData', {
            method: 'POST',
            headers: { 'Authorization': 'Bearer top-secret', 'Content-Type': 'application/json' },
            body: JSON.stringify({ days: 1 })
        }, env);
        assert.equal(cleanRes.status, 200);
        const cleanBody = await cleanRes.json();
        assert.equal(cleanBody.cleanedOlderThanDays, 7);
        assert.equal(cleanBody.deletedRows, 1);
    });

    it('renders safe SSR HTML, valid client scripts, and compact serialized icons', async () => {
        const svc = new analyticsMod.AnalyticsService(db);
        await svc.setSetting('customXss', '</script><script>alert(2)</script>');
        const env = makeEnv(db, {
            API_KEY: 'super-secret-do-not-leak',
            SITE_NAME: '<script>alert(1)</script>Analytics\\test',
            AUTHOR_NAME: '<b>author</b>'
        });

        const dashRes = await app.request('http://localhost/', {}, env);
        assert.equal(dashRes.status, 200);
        assert.equal(dashRes.headers.get('Cache-Control'), 'no-cache');
        const dashHtml = await dashRes.text();
        assert.equal(dashHtml.includes('super-secret-do-not-leak'), false);
        assert.equal(dashHtml.includes('<script>alert(1)</script>'), false);
        assert.equal(dashHtml.includes('</script><script>alert(2)</script>'), false);
        assert.ok(dashHtml.includes('&lt;script&gt;alert(1)&lt;/script&gt;Analytics\\test'));
        assert.equal(dashHtml.includes('|x|'), false);
        assert.ok(dashHtml.includes('.ios-card'));
        assert.ok(dashHtml.includes('#loadingOverlay.hidden { display: none; }'));
        assert.ok(dashHtml.includes('<div id="dashboardContent" class="hidden'));
        assert.equal(dashHtml.includes('.hidden { display: none !important; }'), false);
        assert.ok(dashHtml.includes('data-i18n="authKeyHint"'));
        assert.equal(dashHtml.includes('user-scalable=no'), false);
        assert.ok(dashHtml.includes('role="img"'));
        assert.ok(dashHtml.includes('sticky top-0 z-50'));
        assert.ok(dashHtml.includes('new AbortController()'));
        assert.ok(dashHtml.includes('id="eventsSection"'));
        assert.ok(dashHtml.includes('id="snippetModal"'));
        assert.ok(dashHtml.includes('id="exportMenu"'));
        assert.ok(dashHtml.includes('max-h-[410px]'));
        assert.equal(dashHtml.includes('h-[460px]'), false);
        assert.ok(dashHtml.includes('items-start'));
        assert.ok(dashHtml.includes('Intl.DisplayNames'));
        assert.equal(dashHtml.includes("yAxisID: 'y1'"), false);

        const iconsMatch = dashHtml.match(/const Icons = (\{.*?\});/s);
        assert.ok(iconsMatch && iconsMatch[1].length < 10000, 'Serialized client icons should stay compact');

        const dashScripts = [...dashHtml.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)]
            .map((m) => m[1].trim())
            .filter(Boolean);
        assert.ok(dashScripts.length >= 2);
        dashScripts.forEach((code) => assert.doesNotThrow(() => new Function(code)));

        const mainDashScript = dashScripts.find((s) => s.includes('function getSourceIcon'));
        assert.ok(mainDashScript);
        const evalIcons = new Function(
            mainDashScript.replace(/\n\s*init\(\);\s*$/, '\nreturn { getSourceIcon, Icons };')
        )();
        assert.equal(evalIcons.getSourceIcon('Direct'), evalIcons.Icons.ui.direct);
        assert.equal(evalIcons.getSourceIcon('example.com'), evalIcons.Icons.ui.referral);
        assert.equal(evalIcons.getSourceIcon('Twitter / X'), evalIcons.Icons.ui.social);
        assert.equal(evalIcons.getSourceIcon('x.com'), evalIcons.Icons.ui.social);
        assert.equal(evalIcons.getSourceIcon('Google'), evalIcons.Icons.ui.search);

        const adminRes = await app.request('http://localhost/admin', {}, env);
        assert.equal(adminRes.status, 200);
        assert.equal(adminRes.headers.get('Cache-Control'), 'no-cache');
        const adminHtml = await adminRes.text();
        assert.equal(adminHtml.includes('<script>alert(1)</script>'), false);
        assert.equal(adminHtml.includes('user-scalable=no'), false);
        assert.ok(adminHtml.includes('onsubmit="return false;"'));
        assert.ok(adminHtml.includes('toggleAdminTheme()'));
        assert.ok(adminHtml.includes('overflow-x: clip;'));
        assert.ok(adminHtml.includes('.toast-error .toast-content span:first-child'));
        assert.ok(adminHtml.includes('noVariables'));
        assert.ok(adminHtml.includes('.setting-row'));
        assert.ok(adminHtml.includes('<select id="tzOffsetInput"'));
        assert.ok(adminHtml.includes('name="showEvents"'));
        assert.ok(adminHtml.includes('id="integration"'));
        assert.ok(adminHtml.includes('id="dbOverviewStats"'));
        assert.ok(adminHtml.includes('id="retentionSelect"'));
        assert.ok(adminHtml.includes('class="min-w-0 space-y-8"'));
        assert.ok(adminHtml.includes('.glass-nav-shell'));
        assert.ok(adminHtml.includes('id="toggleSysVarsBtn"'));
        assert.ok(adminHtml.includes('id="adminActiveSnippet"'));
        assert.ok(adminHtml.includes('id="tabScript"'));
        assert.ok(adminHtml.includes('.btn-warning'));
        assert.ok(adminHtml.includes('.btn-neutral'));
        assert.equal(adminHtml.includes('.mesh-ball'), false);
        assert.equal(adminHtml.includes('.section-title::before'), false);
        assert.equal(adminHtml.includes('divide-y sm:divide-y-0'), false);
        assert.equal(adminHtml.includes('.list-item {'), false);
        assert.equal(adminHtml.includes('.glass-fab'), false);
        const sidebarBaseIdx = adminHtml.indexOf('.sidebar {\n');
        const sidebarHideIdx = adminHtml.indexOf('.sidebar { display: none; }');
        assert.ok(sidebarBaseIdx > 0 && sidebarHideIdx > sidebarBaseIdx, 'mobile .sidebar hide rule must follow base .sidebar');

        const adminScripts = [...adminHtml.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)]
            .map((m) => m[1].trim())
            .filter(Boolean);
        assert.ok(adminScripts.length >= 2);
        adminScripts.forEach((code) => assert.doesNotThrow(() => new Function(code)));

        const trackerRes = await app.request('http://localhost/tracker.js', {}, env);
        assert.equal(trackerRes.status, 200);
        const trackerJs = await trackerRes.text();
        assert.ok(trackerJs.includes("AUTO_API_DOMAIN = 'http://localhost'"));
        assert.ok(trackerJs.includes("'/api/event'"));
        assert.ok(trackerJs.includes('reportDuration'));
        assert.ok(trackerJs.includes("eventData !== null && typeof eventData === 'object'"));
        assert.doesNotThrow(() => new Function(trackerJs));

        const mainJsRes = await app.request('http://localhost/main.js', {}, env);
        assert.equal(mainJsRes.status, 200);
        assert.equal(await mainJsRes.text(), trackerJs);
    });

    it('supports GET/text-plain beacons, custom events, favicon, setup, and admin CRUD', async () => {
        const env = makeEnv(db, { API_KEY: 'admin-key' });

        const favRes = await app.request('http://localhost/favicon.ico', {}, env);
        assert.equal(favRes.status, 200);
        assert.ok((favRes.headers.get('Content-Type') || '').includes('image/svg+xml'));
        const favSvg = await favRes.text();
        assert.ok(favSvg.includes('<rect') && !favSvg.includes('📊'));

        const unauthSetup = await app.request('http://localhost/setup', {}, env);
        assert.equal(unauthSetup.status, 401);
        const okSetup = await app.request('http://localhost/setup', {
            headers: { 'Authorization': 'Bearer admin-key' }
        }, env);
        assert.equal(okSetup.status, 200);

        const getCollect = await app.request(
            'http://localhost/api/event?u=' + encodeURIComponent('https://example.com/get') + '&r=' + encodeURIComponent('https://github.com/'),
            { headers: { 'User-Agent': 'Chrome/120.0.0.0', 'CF-Connecting-IP': '2.2.2.2' } },
            env
        );
        assert.equal(getCollect.status, 201);

        const textBeacon = await app.request('http://localhost/api/event', {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain', 'User-Agent': 'Chrome/120.0.0.0', 'CF-Connecting-IP': '2.2.2.3' },
            body: JSON.stringify({ url: 'https://example.com/beacon', eventName: 'signup', eventData: '{"plan":"pro"}' })
        }, env);
        assert.equal(textBeacon.status, 201);

        const badJson = await app.request('http://localhost/api/admin/settings', {
            method: 'POST',
            headers: { 'Authorization': 'Bearer admin-key', 'Content-Type': 'application/json' },
            body: '{bad'
        }, env);
        assert.equal(badJson.status, 400);

        const saveMasked = await app.request('http://localhost/api/admin/settings', {
            method: 'POST',
            headers: { 'Authorization': 'Bearer admin-key', 'Content-Type': 'application/json' },
            body: JSON.stringify({
                apiKey: '********',
                customVar: 'hello',
                tzOffset: '99',
                retentionDays: '2',
                __proto__: 'ignored'
            })
        }, env);
        assert.equal(saveMasked.status, 200);

        const settingsRes = await app.request('http://localhost/api/admin/settings', {
            headers: { 'Authorization': 'Bearer admin-key' }
        }, env);
        assert.equal(settingsRes.status, 200);
        const settingsJson = await settingsRes.json();
        assert.equal(settingsJson.apiKey, '********');
        assert.equal(settingsJson._hasApiKey, true);
        assert.equal(settingsJson.customVar, 'hello');
        assert.equal(settingsJson.tzOffset, '14');
        assert.equal(settingsJson.showEvents, true);
        assert.equal(settingsJson.retentionDays, '7');
        assert.equal(settingsJson._stats.totalVisits, 1);
        assert.equal(settingsJson._stats.totalEvents, 1);
        assert.equal(settingsJson._stats.totalDomains, 1);
        assert.ok(settingsJson._stats.oldestVisit);

        await app.request('http://localhost/api/admin/settings', {
            method: 'POST',
            headers: { 'Authorization': 'Bearer admin-key', 'Content-Type': 'application/json' },
            body: JSON.stringify({ retentionDays: '9999' })
        }, env);
        const clampedRes = await (await app.request('http://localhost/api/admin/settings', {
            headers: { 'Authorization': 'Bearer admin-key' }
        }, env)).json();
        assert.equal(clampedRes.retentionDays, '3650');

        const exportJson = await app.request('http://localhost/api/admin/export?range=all&format=json', {
            headers: { 'Authorization': 'Bearer admin-key' }
        }, env);
        assert.equal(exportJson.status, 200);
        assert.equal(exportJson.headers.get('X-Content-Type-Options'), 'nosniff');
        const exportedRows = await exportJson.json();
        assert.equal(exportedRows.length, 2);

        const delRes = await app.request('http://localhost/api/admin/settings/customVar', {
            method: 'DELETE',
            headers: { 'Authorization': 'Bearer admin-key' }
        }, env);
        assert.equal(delRes.status, 200);

        const optRes = await app.request('http://localhost/api/admin/optimize', {
            method: 'POST',
            headers: { 'Authorization': 'Bearer admin-key' }
        }, env);
        assert.equal(optRes.status, 200);

        const clearRes = await app.request('http://localhost/api/admin/clearData', {
            method: 'POST',
            headers: { 'Authorization': 'Bearer admin-key' }
        }, env);
        assert.equal(clearRes.status, 200);
        const remaining = await db.prepare('SELECT COUNT(*) as c FROM visits').first('c');
        assert.equal(remaining, 0);
    });
});
