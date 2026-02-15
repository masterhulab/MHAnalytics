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

    const makeStatement = (sql, params = []) => ({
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
    });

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

describe('D1 schema, migrations, ingestion, and core endpoints', () => {
    let db;

    beforeEach(() => {
        db = createMockD1();
        analyticsMod.invalidateSettingsCache();
        analyticsMod.invalidateDomainsCache();
    });

    it('initializes cleanly from schema.sql and serves setup/favicon', async () => {
        const schemaSql = fs.readFileSync(path.resolve(__dirname, '../schema.sql'), 'utf8');
        await db.exec(schemaSql);
        const env = makeEnv(db, { API_KEY: 'core-key' });

        const favRes = await app.request('http://localhost/favicon.ico', {}, env);
        assert.equal(favRes.status, 200);
        assert.ok((favRes.headers.get('Content-Type') || '').includes('image/svg+xml'));

        const unauthSetup = await app.request('http://localhost/setup', {}, env);
        assert.equal(unauthSetup.status, 401);
        const okSetup = await app.request('http://localhost/setup', {
            headers: { 'Authorization': 'Bearer core-key' }
        }, env);
        assert.equal(okSetup.status, 200);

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

    it('updates duration cleanly and supports GET/text-plain/custom events', async () => {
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

        const getRes = await app.request(
            'http://localhost/api/event?u=' + encodeURIComponent('https://example.com/get'),
            { headers: { 'User-Agent': 'Chrome/120.0.0.0', 'CF-Connecting-IP': '2.2.2.2' } },
            env
        );
        assert.equal(getRes.status, 201);

        const textBeacon = await app.request('http://localhost/api/event', {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain', 'User-Agent': 'Chrome/120.0.0.0', 'CF-Connecting-IP': '2.2.2.3' },
            body: JSON.stringify({ url: 'https://example.com/beacon', eventName: 'signup', eventData: '{"plan":"pro"}' })
        }, env);
        assert.equal(textBeacon.status, 201);

        const statsRes = await app.request('http://localhost/api/stats?range=all&domain=example.com', {}, env);
        assert.equal(statsRes.status, 200);
        const stats = await statsRes.json();

        assert.equal(stats.summary.pv, 2);
        assert.equal(stats.summary.uv, 2);
        assert.equal(stats.summary.bounceRate, 100);
        assert.equal(stats.summary.avgDuration, 45);
        assert.ok(stats.topSources.some((s) => s.key === 'Google' && s.count === 1));
        assert.ok(stats.topSources.some((s) => s.key === 'Direct' && s.count === 1));
        assert.deepEqual(stats.domains, ['example.com']);

        const storedEvents = await db.prepare("SELECT COUNT(*) as c FROM visits WHERE event_name = 'signup'").first('c');
        assert.equal(storedEvents, 1);

        for (const badBody of ['null', '[]', '"str"']) {
            const badRes = await app.request('http://localhost/api/event', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: badBody
            }, env);
            assert.equal(badRes.status, 400);
        }

        const infoRes = await app.request('http://localhost/api/info?url=' + encodeURIComponent('https://example.com/post'), {}, env);
        assert.equal(infoRes.status, 200);
        const info = await infoRes.json();
        assert.equal(info.page.pv, 1);
        assert.equal(info.site.uv, 2);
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

    it('serves valid client tracker script at /tracker.js and /main.js', async () => {
        const env = makeEnv(db);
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

    it('renders safe dashboard SSR HTML, valid client scripts, and compact icons', async () => {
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
    });
});
