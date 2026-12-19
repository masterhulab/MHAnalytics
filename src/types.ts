import { D1Database } from '@cloudflare/workers-types';
import type { AnalyticsService } from './analytics';

export type Bindings = {
  DB: D1Database;
  API_KEY?: string;
  ALLOWED_ORIGINS?: string;
  SITE_NAME?: string;
  AUTHOR_NAME?: string;
  TZ_OFFSET?: string;
  IGNORE_IPS?: string;
  IGNORE_PATHS?: string;
};

export type Variables = {
  analytics: AnalyticsService;
};

export type AppEnv = {
  Bindings: Bindings;
  Variables: Variables;
};

export interface CollectPayload {
  url: string;
  referrer?: string;
  sessionId?: string;
  duration?: number;
  eventName?: string;
  eventData?: string;
}

export interface VisitRecord {
  url: string;
  referrer: string;
  user_agent: string;
  ip: string;
  country: string;
  domain: string;
  session_id: string;
  timestamp?: string;
  duration?: number;
  event_name?: string;
  event_data?: string;
}

export interface StatsSummary {
  pv: number;
  uv: number;
  bounceRate: number;
  avgDuration: number;
  todayPv: number;
  todayUv: number;
  realtime: number;
  prevPv?: number | null;
  prevUv?: number | null;
  prevBounceRate?: number | null;
  prevAvgDuration?: number | null;
}

export interface KeyValueStat {
  key: string;
  count: number;
}

export interface ChartData {
  time: string;
  pv: number;
  uv: number;
}

export interface DashboardStats {
  summary: StatsSummary;
  topPages: KeyValueStat[];
  topReferrers: KeyValueStat[];
  topSources: KeyValueStat[];
  topCountries: KeyValueStat[];
  topOS: KeyValueStat[];
  topBrowsers: KeyValueStat[];
  topDevices: KeyValueStat[];
  topEvents: KeyValueStat[];
  chartData: ChartData[];
  domains?: string[];
}

export interface AdminDbStats {
  totalVisits: number;
  totalEvents: number;
  totalDomains: number;
  oldestVisit: string | null;
}

export interface AdminSettings {
  siteName: string;
  authorName: string;
  apiKey: string;
  _hasApiKey?: boolean;
  allowedOrigins: string;
  ignoreIps: string;
  ignorePaths: string;
  tzOffset: string;
  showChart: boolean;
  showPages: boolean;
  showReferrers: boolean;
  showCountries: boolean;
  showOS: boolean;
  showBrowsers: boolean;
  showDevices?: boolean;
  showSources?: boolean;
  showEvents?: boolean;
  retentionDays?: string;
}
