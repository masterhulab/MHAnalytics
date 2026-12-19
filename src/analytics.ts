import { D1Database } from '@cloudflare/workers-types';
import { VisitRecord, KeyValueStat, ChartData, DashboardStats, AdminDbStats } from './types';
import { getErrorMessage, parseDeviceCategory, parseReferrerGroup } from './utils';

const SETTINGS_CACHE_TTL_MS = 60_000;
const DOMAINS_CACHE_TTL_MS = 10 * 60_000;
const EXPORT_ROW_LIMIT = 5000;
const MS_PER_DAY = 86_400_000;

let _settingsCache: { data: Record<string, string>; expiry: number } | null = null;
let _domainsCache: { data: string[]; expiry: number; days: number } | null = null;

export const invalidateSettingsCache = () => {
  _settingsCache = null;
};

export const invalidateDomainsCache = () => {
  _domainsCache = null;
};

const isMissingSchemaError = (err: unknown): boolean => {
  const msg = getErrorMessage(err);
  return msg.includes('no such table') ||
    msg.includes('has no column') ||
    msg.includes('SQLITE_ERROR');
};

const SQL = {
  CREATE_TABLE: `
    CREATE TABLE IF NOT EXISTS visits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT,
      referrer TEXT,
      user_agent TEXT,
      ip TEXT,
      country TEXT,
      domain TEXT,
      session_id TEXT,
      duration INTEGER,
      event_name TEXT,
      event_data TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `,
  MIGRATE_ADD_DOMAIN: `ALTER TABLE visits ADD COLUMN domain TEXT`,
  INSERT_VISIT: `INSERT INTO visits (url, referrer, user_agent, ip, country, domain, session_id, duration, event_name, event_data) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  UPDATE_DURATION: `
    UPDATE visits SET duration = ?
    WHERE id = (
      SELECT id FROM visits
      WHERE session_id = ? AND url = ? AND duration IS NULL
      ORDER BY timestamp DESC LIMIT 1
    )
  `,
  GET_DOMAINS: `SELECT DISTINCT domain FROM visits WHERE timestamp > ? AND domain IS NOT NULL AND domain != '' ORDER BY domain`,
  STATS: {
    SUMMARY: `SELECT COUNT(*) as pv, COUNT(DISTINCT session_id) as uv, ROUND(AVG(CASE WHEN duration > 0 THEN duration END)) as avg_duration, SUM(CASE WHEN referrer IS NULL OR referrer = '' THEN 1 ELSE 0 END) as direct_pv FROM visits WHERE timestamp > ? AND (event_name IS NULL OR event_name = '')`,
    TODAY: `SELECT COUNT(*) as pv, COUNT(DISTINCT session_id) as uv FROM visits WHERE timestamp >= ? AND (event_name IS NULL OR event_name = '')`,
    REALTIME: `SELECT COUNT(DISTINCT session_id) as uv FROM visits WHERE timestamp >= ? AND (event_name IS NULL OR event_name = '')`,
    TOP_PAGES: `SELECT url as key, COUNT(*) as count FROM visits WHERE timestamp > ? AND (event_name IS NULL OR event_name = '')`,
    TOP_REFERRERS: `SELECT referrer as key, COUNT(*) as count FROM visits WHERE timestamp > ? AND referrer != '' AND (event_name IS NULL OR event_name = '')`,
    TOP_COUNTRIES: `SELECT country as key, COUNT(*) as count FROM visits WHERE timestamp > ? AND (event_name IS NULL OR event_name = '')`,
    CHART: `SELECT strftime(?, timestamp, ?) as time, COUNT(*) as pv, COUNT(DISTINCT session_id) as uv FROM visits WHERE timestamp > ? AND (event_name IS NULL OR event_name = '')`,
    DEVICES: `SELECT user_agent, COUNT(*) as count FROM visits WHERE timestamp > ? AND (event_name IS NULL OR event_name = '')`,
    TOP_EVENTS: `SELECT event_name as key, COUNT(*) as count FROM visits WHERE timestamp > ? AND event_name IS NOT NULL AND event_name != ''`,
    PREV_SUMMARY: `SELECT COUNT(*) as pv, COUNT(DISTINCT session_id) as uv, ROUND(AVG(CASE WHEN duration > 0 THEN duration END)) as avg_duration FROM visits WHERE timestamp > ? AND timestamp <= ? AND (event_name IS NULL OR event_name = '')`
  },
  PUBLIC: {
    PAGE: `SELECT COUNT(*) as pv, COUNT(DISTINCT session_id) as uv FROM visits WHERE domain = ? AND url = ? AND (event_name IS NULL OR event_name = '')`,
    SITE: `SELECT COUNT(*) as pv, COUNT(DISTINCT session_id) as uv FROM visits WHERE domain = ? AND (event_name IS NULL OR event_name = '')`,
    PAGE_TODAY: `SELECT COUNT(*) as pv, COUNT(DISTINCT session_id) as uv FROM visits WHERE domain = ? AND url = ? AND timestamp >= ? AND (event_name IS NULL OR event_name = '')`,
    SITE_TODAY: `SELECT COUNT(*) as pv, COUNT(DISTINCT session_id) as uv FROM visits WHERE domain = ? AND timestamp >= ? AND (event_name IS NULL OR event_name = '')`
  },
  ADMIN: {
    CREATE_SETTINGS_TABLE: `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)`,
    GET_SETTING: `SELECT value FROM settings WHERE key = ?`,
    SET_SETTING: `INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`,
    DELETE_SETTING: `DELETE FROM settings WHERE key = ?`,
    GET_ALL_SETTINGS: `SELECT key, value FROM settings`,
    CLEAR_VISITS: `DELETE FROM visits`,
    CLEAN_OLD_VISITS: `DELETE FROM visits WHERE timestamp < ?`,
    VACUUM: `PRAGMA optimize`
  }
} as const;

export class AnalyticsService {
  constructor(private db: D1Database) {}

  async initialize(): Promise<void> {
    await this.db.batch([
      this.db.prepare(SQL.CREATE_TABLE),
      this.db.prepare(SQL.ADMIN.CREATE_SETTINGS_TABLE)
    ]);

    const migrations = [
      SQL.MIGRATE_ADD_DOMAIN,
      'ALTER TABLE visits ADD COLUMN duration INTEGER',
      'ALTER TABLE visits ADD COLUMN event_name TEXT',
      'ALTER TABLE visits ADD COLUMN event_data TEXT'
    ];
    for (const sql of migrations) {
      try {
        await this.db.prepare(sql).run();
      } catch {
        // Column likely already exists
      }
    }

    const indexes = [
      'CREATE INDEX IF NOT EXISTS idx_visits_timestamp ON visits(timestamp)',
      'CREATE INDEX IF NOT EXISTS idx_visits_url ON visits(url)',
      'CREATE INDEX IF NOT EXISTS idx_visits_domain ON visits(domain)',
      'CREATE INDEX IF NOT EXISTS idx_visits_session_id ON visits(session_id)',
      'CREATE INDEX IF NOT EXISTS idx_visits_referrer ON visits(referrer)',
      'CREATE INDEX IF NOT EXISTS idx_visits_country ON visits(country)',
      'CREATE INDEX IF NOT EXISTS idx_visits_user_agent ON visits(user_agent)',
      'CREATE INDEX IF NOT EXISTS idx_visits_domain_timestamp ON visits(domain, timestamp)'
    ];
    await this.db.batch(indexes.map(idx => this.db.prepare(idx)));
  }

  async recordVisit(data: VisitRecord): Promise<void> {
    const params = [
      data.url,
      data.referrer || '',
      data.user_agent || '',
      data.ip || '',
      data.country || '',
      data.domain || '',
      data.session_id,
      data.duration ?? null,
      data.event_name || null,
      data.event_data || null
    ];

    try {
      await this.db.prepare(SQL.INSERT_VISIT).bind(...params).run();
    } catch (e: unknown) {
      if (isMissingSchemaError(e)) {
        await this.initialize();
        await this.db.prepare(SQL.INSERT_VISIT).bind(...params).run();
      } else {
        throw e;
      }
    }

    if (data.domain && _domainsCache && !_domainsCache.data.includes(data.domain)) {
      invalidateDomainsCache();
    }
  }

  async updateDuration(sessionId: string, url: string, duration: number): Promise<void> {
    await this.db.prepare(SQL.UPDATE_DURATION).bind(duration, sessionId, url).run();
  }

  async getSetting(key: string, useCache = true): Promise<string | null> {
    if (useCache && _settingsCache && Date.now() < _settingsCache.expiry) {
      return _settingsCache.data[key] ?? null;
    }
    const all = await this.getAllSettings(useCache);
    return all[key] ?? null;
  }

  async getAllSettings(useCache = true): Promise<Record<string, string>> {
    const now = Date.now();
    if (useCache && _settingsCache && now < _settingsCache.expiry) {
      return _settingsCache.data;
    }

    const fetchAll = async (): Promise<Record<string, string>> => {
      const { results } = await this.db.prepare(SQL.ADMIN.GET_ALL_SETTINGS)
        .all<{ key: string; value: string }>();
      const settings: Record<string, string> = {};
      for (const row of results) {
        settings[row.key] = row.value;
      }
      _settingsCache = { data: settings, expiry: now + SETTINGS_CACHE_TTL_MS };
      return settings;
    };

    try {
      return await fetchAll();
    } catch (e: unknown) {
      if (isMissingSchemaError(e)) {
        await this.initialize();
        return await fetchAll();
      }
      throw e;
    }
  }

  async setSetting(key: string, value: string): Promise<void> {
    await this.setSettings([[key, value]]);
  }

  async setSettings(entries: Array<[string, string]>): Promise<void> {
    invalidateSettingsCache();
    if (entries.length === 0) return;

    const runBatch = () => this.db.batch(
      entries.map(([key, value]) => this.db.prepare(SQL.ADMIN.SET_SETTING).bind(key, value))
    );

    try {
      await runBatch();
    } catch (e: unknown) {
      if (isMissingSchemaError(e)) {
        await this.initialize();
        await runBatch();
      } else {
        throw e;
      }
    }
  }

  async deleteSetting(key: string): Promise<void> {
    invalidateSettingsCache();
    try {
      await this.db.prepare(SQL.ADMIN.DELETE_SETTING).bind(key).run();
    } catch (e: unknown) {
      if (isMissingSchemaError(e)) {
        await this.initialize();
        await this.db.prepare(SQL.ADMIN.DELETE_SETTING).bind(key).run();
      } else {
        throw e;
      }
    }
  }

  async clearVisits(): Promise<void> {
    invalidateDomainsCache();
    await this.db.prepare(SQL.ADMIN.CLEAR_VISITS).run();
  }

  async cleanOldVisits(retentionDays: number): Promise<number> {
    if (!retentionDays || retentionDays <= 0) return 0;
    const cutoff = new Date(Date.now() - retentionDays * MS_PER_DAY);
    const cutoffStr = this.toSqlDatetime(cutoff);
    try {
      const result = await this.db.prepare(SQL.ADMIN.CLEAN_OLD_VISITS).bind(cutoffStr).run();
      invalidateDomainsCache();
      return result.meta?.changes ?? 0;
    } catch (e: unknown) {
      if (getErrorMessage(e).includes('no such table')) {
        await this.initialize();
        return 0;
      }
      throw e;
    }
  }

  async optimizeDb(): Promise<void> {
    await this.db.prepare(SQL.ADMIN.VACUUM).run();
  }

  async getDbOverview(): Promise<AdminDbStats> {
    const query = `
      SELECT
        SUM(CASE WHEN event_name IS NULL OR event_name = '' THEN 1 ELSE 0 END) as total_visits,
        SUM(CASE WHEN event_name IS NOT NULL AND event_name != '' THEN 1 ELSE 0 END) as total_events,
        COUNT(DISTINCT CASE WHEN domain IS NOT NULL AND domain != '' THEN domain END) as total_domains,
        MIN(timestamp) as oldest_visit
      FROM visits
    `;
    const run = async (): Promise<AdminDbStats> => {
      const row = await this.db.prepare(query).first<{
        total_visits: number | null;
        total_events: number | null;
        total_domains: number | null;
        oldest_visit: string | null;
      }>();
      return {
        totalVisits: Number(row?.total_visits) || 0,
        totalEvents: Number(row?.total_events) || 0,
        totalDomains: Number(row?.total_domains) || 0,
        oldestVisit: row?.oldest_visit || null
      };
    };

    try {
      return await run();
    } catch (e: unknown) {
      if (isMissingSchemaError(e)) {
        await this.initialize();
        return await run();
      }
      throw e;
    }
  }

  async getDomains(days = 365): Promise<string[]> {
    const now = Date.now();
    if (_domainsCache && _domainsCache.days === days && now < _domainsCache.expiry) {
      return _domainsCache.data;
    }

    const cutoff = this.toSqlDatetime(new Date(now - days * MS_PER_DAY));
    const { results } = await this.db.prepare(SQL.GET_DOMAINS)
      .bind(cutoff)
      .all<{ domain: string }>();

    const domains = results.map(r => r.domain);
    if (domains.length > 0) {
      _domainsCache = { data: domains, expiry: now + DOMAINS_CACHE_TTL_MS, days };
    }
    return domains;
  }

  async getDashboardStats(range: string, domainFilter?: string, tzOffset: number = 0): Promise<DashboardStats> {
    try {
      return await this._getDashboardStatsInternal(range, domainFilter, tzOffset);
    } catch (e: unknown) {
      if (isMissingSchemaError(e)) {
        await this.initialize();
        return await this._getDashboardStatsInternal(range, domainFilter, tzOffset);
      }
      throw e;
    }
  }

  private async _getDashboardStatsInternal(range: string, domainFilter?: string, tzOffset: number = 0): Promise<DashboardStats> {
    const { timeString, prevStartString, groupByFormat } = this.getTimeRangeParams(range);
    const offsetSql = this.getOffsetSql(tzOffset);
    const todayStartUtc = this.getTodayStartUtc(tzOffset);
    const fiveMinutesAgoUtc = this.toSqlDatetime(new Date(Date.now() - 5 * 60 * 1000));

    const buildQuery = (base: string, startParam: string = timeString) => {
      let query = base;
      const params: unknown[] = [startParam];
      if (domainFilter) {
        query += ` AND domain = ?`;
        params.push(domainFilter);
      }
      return { query, params };
    };

    const qSummary = buildQuery(SQL.STATS.SUMMARY);
    const qToday = buildQuery(SQL.STATS.TODAY, todayStartUtc);
    const qRealtime = buildQuery(SQL.STATS.REALTIME, fiveMinutesAgoUtc);
    const qTopPages = buildQuery(SQL.STATS.TOP_PAGES);
    const qTopReferrers = buildQuery(SQL.STATS.TOP_REFERRERS);
    const qTopCountries = buildQuery(SQL.STATS.TOP_COUNTRIES);
    const qDevices = buildQuery(SQL.STATS.DEVICES);
    const qTopEvents = buildQuery(SQL.STATS.TOP_EVENTS);

    let bounceSql = `SELECT COUNT(*) as bounce_count FROM (SELECT session_id FROM visits WHERE timestamp > ? AND (event_name IS NULL OR event_name = '')`;
    const bounceParams: unknown[] = [timeString];
    if (domainFilter) {
      bounceSql += ` AND domain = ?`;
      bounceParams.push(domainFilter);
    }
    bounceSql += ` GROUP BY session_id HAVING COUNT(*) = 1)`;

    let chartQuery = SQL.STATS.CHART;
    const chartParams: unknown[] = [groupByFormat, offsetSql, timeString];
    if (domainFilter) {
      chartQuery += ` AND domain = ?`;
      chartParams.push(domainFilter);
    }

    const domainsCutoff = this.toSqlDatetime(new Date(Date.now() - 365 * MS_PER_DAY));

    const statements = [
      this.db.prepare(qSummary.query).bind(...qSummary.params),
      this.db.prepare(qToday.query).bind(...qToday.params),
      this.db.prepare(qRealtime.query).bind(...qRealtime.params),
      this.db.prepare(bounceSql).bind(...bounceParams),
      this.db.prepare(`${qTopPages.query} GROUP BY url ORDER BY count DESC LIMIT 10`).bind(...qTopPages.params),
      this.db.prepare(`${qTopReferrers.query} GROUP BY referrer ORDER BY count DESC LIMIT 50`).bind(...qTopReferrers.params),
      this.db.prepare(`${qTopCountries.query} GROUP BY country ORDER BY count DESC LIMIT 10`).bind(...qTopCountries.params),
      this.db.prepare(`${chartQuery} GROUP BY time ORDER BY time`).bind(...chartParams),
      this.db.prepare(`${qDevices.query} GROUP BY user_agent ORDER BY count DESC LIMIT 100`).bind(...qDevices.params),
      this.db.prepare(SQL.GET_DOMAINS).bind(domainsCutoff),
      this.db.prepare(`${qTopEvents.query} GROUP BY event_name ORDER BY count DESC LIMIT 10`).bind(...qTopEvents.params)
    ];

    if (prevStartString) {
      let prevSummarySql = SQL.STATS.PREV_SUMMARY;
      const prevSummaryParams: unknown[] = [prevStartString, timeString];
      let prevBounceSql = `SELECT COUNT(*) as bounce_count FROM (SELECT session_id FROM visits WHERE timestamp > ? AND timestamp <= ? AND (event_name IS NULL OR event_name = '')`;
      const prevBounceParams: unknown[] = [prevStartString, timeString];
      if (domainFilter) {
        prevSummarySql += ` AND domain = ?`;
        prevSummaryParams.push(domainFilter);
        prevBounceSql += ` AND domain = ?`;
        prevBounceParams.push(domainFilter);
      }
      prevBounceSql += ` GROUP BY session_id HAVING COUNT(*) = 1)`;
      statements.push(this.db.prepare(prevSummarySql).bind(...prevSummaryParams));
      statements.push(this.db.prepare(prevBounceSql).bind(...prevBounceParams));
    }

    const batchResults = await this.db.batch(statements);

    const firstRow = <T>(index: number): T | undefined =>
      batchResults[index]?.results?.[0] as T | undefined;
    const allRows = <T>(index: number): T[] =>
      (batchResults[index]?.results as T[] | undefined) || [];

    const summary = firstRow<{
      pv: number;
      uv: number;
      avg_duration: number | null;
      direct_pv: number | null;
    }>(0) || {
      pv: 0, uv: 0, avg_duration: null, direct_pv: 0
    };
    const todaySummary = firstRow<{ pv: number; uv: number }>(1) || { pv: 0, uv: 0 };
    const realtimeUv = firstRow<{ uv: number }>(2)?.uv || 0;
    const singlePageSessionsCount = firstRow<{ bounce_count: number }>(3)?.bounce_count || 0;
    const bounceRate = summary.uv > 0
      ? Math.round((singlePageSessionsCount / summary.uv) * 100)
      : 0;

    const topPages = allRows<KeyValueStat>(4);
    const allReferrers = allRows<KeyValueStat>(5);
    const topCountries = allRows<KeyValueStat>(6);
    const chartData = allRows<ChartData>(7);
    const deviceRows = allRows<{ user_agent: string; count: number }>(8);
    const domainsResult = allRows<{ domain: string }>(9).map(r => r.domain);
    const topEvents = allRows<KeyValueStat>(10);

    let prevPv: number | null = null;
    let prevUv: number | null = null;
    let prevBounceRate: number | null = null;
    let prevAvgDuration: number | null = null;
    if (prevStartString) {
      const prevRow = firstRow<{ pv: number; uv: number; avg_duration: number | null }>(11);
      const prevBounceCount = firstRow<{ bounce_count: number }>(12)?.bounce_count || 0;
      prevPv = Number(prevRow?.pv) || 0;
      prevUv = Number(prevRow?.uv) || 0;
      prevBounceRate = prevUv > 0 ? Math.round((prevBounceCount / prevUv) * 100) : 0;
      prevAvgDuration = Math.round(Number(prevRow?.avg_duration) || 0);
    }

    const { topOS, topBrowsers, topDevices } = this.processUserAgents(deviceRows);
    const topSources = this.processReferrers(allReferrers, Number(summary.direct_pv) || 0);

    return {
      summary: {
        pv: summary.pv || 0,
        uv: summary.uv || 0,
        bounceRate,
        avgDuration: Math.round(Number(summary.avg_duration) || 0),
        todayPv: todaySummary.pv || 0,
        todayUv: todaySummary.uv || 0,
        realtime: realtimeUv,
        prevPv,
        prevUv,
        prevBounceRate,
        prevAvgDuration
      },
      topPages,
      topReferrers: allReferrers.slice(0, 10),
      topSources,
      topCountries,
      topOS,
      topBrowsers,
      topDevices,
      topEvents,
      chartData,
      domains: domainsResult
    };
  }

  async getPublicCounts(domain: string, url: string, tzOffset: number = 0): Promise<{
    page: { pv: number; uv: number; todayPv: number; todayUv: number };
    site: { pv: number; uv: number; todayPv: number; todayUv: number };
  }> {
    try {
      return await this._getPublicCountsInternal(domain, url, tzOffset);
    } catch (e: unknown) {
      if (isMissingSchemaError(e)) {
        await this.initialize();
        return await this._getPublicCountsInternal(domain, url, tzOffset);
      }
      throw e;
    }
  }

  private async _getPublicCountsInternal(domain: string, url: string, tzOffset: number = 0): Promise<{
    page: { pv: number; uv: number; todayPv: number; todayUv: number };
    site: { pv: number; uv: number; todayPv: number; todayUv: number };
  }> {
    const todayStartUtc = this.getTodayStartUtc(tzOffset);

    const batchResults = await this.db.batch([
      this.db.prepare(SQL.PUBLIC.PAGE).bind(domain, url),
      this.db.prepare(SQL.PUBLIC.SITE).bind(domain),
      this.db.prepare(SQL.PUBLIC.PAGE_TODAY).bind(domain, url, todayStartUtc),
      this.db.prepare(SQL.PUBLIC.SITE_TODAY).bind(domain, todayStartUtc)
    ]);

    const readCount = (index: number) =>
      batchResults[index]?.results?.[0] as { pv: number; uv: number } | undefined;

    const pageResult = readCount(0);
    const siteResult = readCount(1);
    const pageTodayResult = readCount(2);
    const siteTodayResult = readCount(3);

    return {
      page: {
        pv: pageResult?.pv || 0,
        uv: pageResult?.uv || 0,
        todayPv: pageTodayResult?.pv || 0,
        todayUv: pageTodayResult?.uv || 0
      },
      site: {
        pv: siteResult?.pv || 0,
        uv: siteResult?.uv || 0,
        todayPv: siteTodayResult?.pv || 0,
        todayUv: siteTodayResult?.uv || 0
      }
    };
  }

  async exportVisits(range: string, domainFilter?: string): Promise<Array<{
    timestamp: string;
    url: string;
    referrer: string;
    country: string;
    domain: string;
    user_agent: string;
  }>> {
    const { timeString } = this.getTimeRangeParams(range);
    let query = `SELECT timestamp, url, referrer, country, domain, user_agent FROM visits WHERE timestamp > ?`;
    const params: unknown[] = [timeString];
    if (domainFilter) {
      query += ` AND domain = ?`;
      params.push(domainFilter);
    }
    query += ` ORDER BY timestamp DESC LIMIT ?`;
    params.push(EXPORT_ROW_LIMIT);

    const { results } = await this.db.prepare(query).bind(...params).all<{
      timestamp: string;
      url: string;
      referrer: string;
      country: string;
      domain: string;
      user_agent: string;
    }>();

    return results || [];
  }

  private getTimeRangeParams(range: string): {
    timeString: string;
    prevStartString: string | null;
    groupByFormat: string;
  } {
    let now = new Date();
    let prevStart: Date | null = new Date();
    let groupByFormat = '';

    switch (range) {
      case '24h':
        now.setHours(now.getHours() - 24);
        prevStart.setHours(prevStart.getHours() - 48);
        groupByFormat = '%Y-%m-%d %H:00';
        break;
      case '7d':
        now.setDate(now.getDate() - 7);
        prevStart.setDate(prevStart.getDate() - 14);
        groupByFormat = '%Y-%m-%d';
        break;
      case '30d':
        now.setDate(now.getDate() - 30);
        prevStart.setDate(prevStart.getDate() - 60);
        groupByFormat = '%Y-%m-%d';
        break;
      case '3m':
        now.setMonth(now.getMonth() - 3);
        prevStart.setMonth(prevStart.getMonth() - 6);
        groupByFormat = '%Y-%m-%d';
        break;
      case '6m':
        now.setMonth(now.getMonth() - 6);
        prevStart.setMonth(prevStart.getMonth() - 12);
        groupByFormat = '%Y-%m-%d';
        break;
      case '1y':
        now.setFullYear(now.getFullYear() - 1);
        prevStart.setFullYear(prevStart.getFullYear() - 2);
        groupByFormat = '%Y-%m';
        break;
      case 'all':
        now = new Date(0);
        prevStart = null;
        groupByFormat = '%Y-%m';
        break;
      default:
        now.setHours(now.getHours() - 24);
        prevStart.setHours(prevStart.getHours() - 48);
        groupByFormat = '%Y-%m-%d %H:00';
    }

    return {
      timeString: this.toSqlDatetime(now),
      prevStartString: prevStart ? this.toSqlDatetime(prevStart) : null,
      groupByFormat
    };
  }

  private getTodayStartUtc(tzOffset: number): string {
    const localMs = Date.now() + tzOffset * 3600 * 1000;
    const local = new Date(localMs);
    const localMidnightUtcMs = Date.UTC(
      local.getUTCFullYear(),
      local.getUTCMonth(),
      local.getUTCDate(),
      0, 0, 0, 0
    );
    const todayStartUtcMs = localMidnightUtcMs - tzOffset * 3600 * 1000;
    return this.toSqlDatetime(new Date(todayStartUtcMs));
  }

  private getOffsetSql(tzOffset: number): string {
    const sign = tzOffset >= 0 ? '+' : '-';
    const abs = Math.abs(tzOffset);
    return `${sign}${abs} hours`;
  }

  private toSqlDatetime(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ` +
      `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
  }

  private processUserAgents(results: { user_agent: string; count: number }[]): {
    topOS: KeyValueStat[];
    topBrowsers: KeyValueStat[];
    topDevices: KeyValueStat[];
  } {
    const topOS: Record<string, number> = {};
    const topBrowsers: Record<string, number> = {};
    const topDevices: Record<string, number> = {};

    for (const row of results) {
      const ua = row.user_agent || '';
      const count = row.count;
      const os = this.parseOS(ua);
      const browser = this.parseBrowser(ua);
      const device = parseDeviceCategory(ua);

      topOS[os] = (topOS[os] || 0) + count;
      topBrowsers[browser] = (topBrowsers[browser] || 0) + count;
      topDevices[device] = (topDevices[device] || 0) + count;
    }

    const toSortedArray = (obj: Record<string, number>): KeyValueStat[] =>
      Object.entries(obj)
        .map(([key, count]) => ({ key, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

    return {
      topOS: toSortedArray(topOS),
      topBrowsers: toSortedArray(topBrowsers),
      topDevices: toSortedArray(topDevices)
    };
  }

  private processReferrers(results: KeyValueStat[], directCount = 0): KeyValueStat[] {
    const channels: Record<string, number> = {};
    if (directCount > 0) {
      channels['Direct'] = directCount;
    }

    for (const row of results) {
      const parsed = parseReferrerGroup(row.key);
      const groupLabel = parsed.name || parsed.group;
      channels[groupLabel] = (channels[groupLabel] || 0) + row.count;
    }

    return Object.entries(channels)
      .map(([key, count]) => ({ key, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  private parseOS(ua: string): string {
    if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
    if (/Win/i.test(ua)) return 'Windows';
    if (/Mac/i.test(ua)) return 'macOS';
    if (/Android/i.test(ua)) return 'Android';
    if (/CrOS/i.test(ua)) return 'ChromeOS';
    if (/Ubuntu/i.test(ua)) return 'Ubuntu';
    if (/Linux/i.test(ua)) return 'Linux';
    return 'Other';
  }

  private parseBrowser(ua: string): string {
    if (/Edg/i.test(ua)) return 'Edge';
    if (/OPR|Opera/i.test(ua)) return 'Opera';
    if (/Chrome|CriOS/i.test(ua)) return 'Chrome';
    if (/Firefox|FxiOS/i.test(ua)) return 'Firefox';
    if (/Safari/i.test(ua)) return 'Safari';
    return 'Other';
  }
}
