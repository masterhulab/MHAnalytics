import { adminCss } from './admin-css';
import { getAdminJs } from './admin-js';
import { Icons } from './icons';

interface AdminProps {
    appTitle: string;
    authorName: string;
    faviconSvg: string;
    requireAuth: boolean;
}

const renderHead = (title: string, faviconSvg: string) => `
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin - ${title}</title>
    <link rel="icon" href="data:image/svg+xml,${encodeURIComponent(faviconSvg)}">
    <meta name="theme-color" content="#F6F7FB" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#090C12" media="(prefers-color-scheme: dark)">
    <script src="https://cdn.tailwindcss.com"></script>
    <script>tailwind.config = { darkMode: 'class' };</script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    ${adminCss}
</head>
`;

const renderNav = (appTitle: string) => `
<header class="glass-nav-shell px-3 sm:px-6 lg:px-8 pt-3 md:pt-4 pb-2">
    <nav class="glass-nav max-w-6xl mx-auto px-4 sm:px-5" aria-label="Admin Navigation">
        <div class="flex justify-between items-center h-[60px] gap-2 sm:gap-3">
            <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div class="w-9 h-9 flex-shrink-0 bg-gradient-to-br from-slate-800 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-sm">
                    ${Icons.ui.logo}
                </div>
                <div class="min-w-0">
                    <div class="hidden sm:block text-[10px] text-[var(--text-muted)] uppercase tracking-widest font-semibold leading-none truncate">${appTitle}</div>
                    <h1 class="text-[15px] sm:text-lg font-bold tracking-tight leading-tight truncate" data-i18n="adminTitle">Admin Panel</h1>
                </div>
            </div>
            <div class="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                <div class="flex items-center bg-slate-100/80 dark:bg-white/5 rounded-xl border border-slate-200/70 dark:border-white/10 p-1">
                    <button type="button" onclick="toggleLang()" id="langToggle" class="px-2 py-1.5 rounded-lg hover:bg-white dark:hover:bg-white/10 transition-colors text-slate-600 dark:text-slate-300 font-semibold text-xs" aria-label="Switch language">
                        EN
                    </button>
                    <div class="w-px h-4 bg-slate-300/80 dark:bg-white/10 mx-0.5"></div>
                    <button type="button" onclick="toggleAdminTheme()" id="adminThemeToggle" class="p-1.5 rounded-lg hover:bg-white dark:hover:bg-white/10 transition-colors text-slate-600 dark:text-slate-300" aria-label="Toggle color theme">
                        ${Icons.ui.moon.replace('<svg', '<svg id="admin-moon"')}
                        ${Icons.ui.sun.replace('<svg', '<svg id="admin-sun"')}
                    </button>
                </div>
                <button type="button" id="mobileSaveBtn" onclick="saveAllSettings()" class="lg:hidden btn-primary !py-1.5 !px-3 !rounded-xl !text-[12px] !gap-1.5 whitespace-nowrap">
                    <span class="flex items-center justify-center">${Icons.ui.save}</span>
                    <span data-i18n="saveShort">Save</span>
                </button>
                <a href="/" class="text-[12px] sm:text-[13px] font-semibold px-2.5 sm:px-3.5 py-2 rounded-xl bg-slate-100/90 dark:bg-white/5 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-white/10 hover:bg-white dark:hover:bg-white/10 active:scale-95 transition-all flex items-center gap-1.5 whitespace-nowrap" aria-label="Live Analytics">
                    ${Icons.ui.chart}
                    <span class="hidden sm:inline" data-i18n="viewDashboard">Live Analytics</span>
                </a>
            </div>
        </div>
    </nav>
</header>
`;

export const adminHtml = (props: AdminProps) => `
<!DOCTYPE html>
<html lang="en">
${renderHead(props.appTitle, props.faviconSvg)}
<body>
    <div class="min-h-screen pb-20">
        <form id="settingsForm" onsubmit="return false;">
            ${renderNav(props.appTitle)}

            <main class="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6">
                <div class="admin-container">
                    <aside class="sidebar">
                        <div class="px-3 pb-1.5 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider opacity-80" data-i18n="settingsGroup">Settings</div>
                        <a href="#general" class="sidebar-item active">${Icons.ui.settings} <span data-i18n="generalSettings">General</span></a>
                        <a href="#display" class="sidebar-item">${Icons.ui.eye} <span data-i18n="displaySettings">Display</span></a>
                        <a href="#integration" class="sidebar-item">${Icons.ui.code} <span data-i18n="integration">Integration</span></a>
                        <a href="#tracking" class="sidebar-item">${Icons.ui.filter} <span data-i18n="filterRules">Filter Rules</span></a>
                        <a href="#database" class="sidebar-item">${Icons.ui.database} <span data-i18n="dbVariables">Variables</span></a>
                        <a href="#maintenance" class="sidebar-item">${Icons.ui.bolt} <span data-i18n="maintenance">Maintenance</span></a>

                        <div class="sidebar-save-area space-y-2">
                            <button type="button" id="saveBtn" onclick="saveAllSettings()" class="btn-primary w-full text-[13.5px]">
                                <span class="flex items-center justify-center">${Icons.ui.save}</span>
                                <span data-i18n="saveAll">Save Changes</span>
                            </button>
                            <div id="dirtyBadge" class="hidden text-center text-[11px] font-medium text-amber-600 dark:text-amber-400" data-i18n="unsaved">Unsaved changes</div>
                        </div>
                    </aside>

                    <div class="min-w-0 space-y-8">
                        <section id="general">
                            <h3 class="section-title" data-i18n="generalSettings">General Settings</h3>
                            <div class="admin-card p-5 sm:p-6">
                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <div>
                                        <label for="siteNameInput" class="label-text" data-i18n="siteName">Site Name</label>
                                        <div class="input-container">
                                            <input id="siteNameInput" type="text" name="siteName" class="input-field" placeholder="MHAnalytics">
                                        </div>
                                    </div>
                                    <div>
                                        <label for="authorNameInput" class="label-text" data-i18n="authorName">Author Name</label>
                                        <div class="input-container">
                                            <input id="authorNameInput" type="text" name="authorName" class="input-field" placeholder="masterhulab">
                                        </div>
                                    </div>
                                    <div>
                                        <label for="tzOffsetInput" class="label-text" data-i18n="tzOffset">Timezone Offset</label>
                                        <div class="input-container">
                                            <select id="tzOffsetInput" name="tzOffset" class="input-field">
                                                <option value="-12">UTC-12 — Baker Island</option>
                                                <option value="-11">UTC-11 — Pago Pago</option>
                                                <option value="-10">UTC-10 — Honolulu</option>
                                                <option value="-9">UTC-9 — Anchorage</option>
                                                <option value="-8">UTC-8 — Los Angeles / Vancouver</option>
                                                <option value="-7">UTC-7 — Denver / Phoenix</option>
                                                <option value="-6">UTC-6 — Chicago / Mexico City</option>
                                                <option value="-5">UTC-5 — New York / Toronto</option>
                                                <option value="-4">UTC-4 — Santiago / Halifax</option>
                                                <option value="-3">UTC-3 — Sao Paulo / Buenos Aires</option>
                                                <option value="-2">UTC-2 — South Georgia</option>
                                                <option value="-1">UTC-1 — Azores</option>
                                                <option value="0">UTC+0 — London / UTC</option>
                                                <option value="1">UTC+1 — Paris / Berlin</option>
                                                <option value="2">UTC+2 — Cairo / Helsinki</option>
                                                <option value="3">UTC+3 — Moscow / Riyadh</option>
                                                <option value="4">UTC+4 — Dubai / Baku</option>
                                                <option value="5">UTC+5 — Karachi / Tashkent</option>
                                                <option value="6">UTC+6 — Dhaka / Almaty</option>
                                                <option value="7">UTC+7 — Bangkok / Jakarta</option>
                                                <option value="8">UTC+8 — Beijing / Singapore</option>
                                                <option value="9">UTC+9 — Tokyo / Seoul</option>
                                                <option value="10">UTC+10 — Sydney / Guam</option>
                                                <option value="11">UTC+11 — Noumea</option>
                                                <option value="12">UTC+12 — Auckland / Fiji</option>
                                                <option value="13">UTC+13 — Tongatapu</option>
                                                <option value="14">UTC+14 — Kiritimati</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label for="allowedOriginsInput" class="label-text" data-i18n="allowedOrigins">Allowed Origins (CORS)</label>
                                        <div class="input-container">
                                            <input id="allowedOriginsInput" type="text" name="allowedOrigins" class="input-field" placeholder="* or https://*.example.com">
                                        </div>
                                        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1.5" data-i18n="allowedOriginsDesc"></p>
                                    </div>
                                    <div class="sm:col-span-2 pt-4 border-t border-[var(--border-separator)]">
                                        <label for="apiKeyInput" class="label-text" data-i18n="apiKey">API Key / Admin Password</label>
                                        <div class="input-container">
                                            <div class="text-[var(--text-muted)] mr-2.5">${Icons.ui.shield}</div>
                                            <input type="password" id="apiKeyInput" name="apiKey" autocomplete="new-password" class="input-field" placeholder="••••••••">
                                            <button type="button" onclick="togglePasswordVisibility()" class="pw-toggle" aria-label="Toggle API key visibility">
                                                ${Icons.ui.eye}
                                            </button>
                                        </div>
                                        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1.5" data-i18n="apiKeyDesc"></p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section id="display">
                            <h3 class="section-title" data-i18n="displaySettings">Display Settings</h3>
                            <div class="admin-card p-5 sm:p-6">
                                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                    <div class="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-3.5 py-3 flex items-center justify-between gap-2">
                                        <span class="text-[13px] font-medium text-[var(--text-main)] truncate" data-i18n="showChart">Traffic Chart</span>
                                        <label class="switch"><input type="checkbox" name="showChart" aria-label="Traffic Chart"><span class="slider"></span></label>
                                    </div>
                                    <div class="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-3.5 py-3 flex items-center justify-between gap-2">
                                        <span class="text-[13px] font-medium text-[var(--text-main)] truncate" data-i18n="showPages">Top Pages</span>
                                        <label class="switch"><input type="checkbox" name="showPages" aria-label="Top Pages"><span class="slider"></span></label>
                                    </div>
                                    <div class="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-3.5 py-3 flex items-center justify-between gap-2">
                                        <span class="text-[13px] font-medium text-[var(--text-main)] truncate" data-i18n="showReferrers">Referrers</span>
                                        <label class="switch"><input type="checkbox" name="showReferrers" aria-label="Referrers"><span class="slider"></span></label>
                                    </div>
                                    <div class="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-3.5 py-3 flex items-center justify-between gap-2">
                                        <span class="text-[13px] font-medium text-[var(--text-main)] truncate" data-i18n="showSources">Channels</span>
                                        <label class="switch"><input type="checkbox" name="showSources" aria-label="Channels"><span class="slider"></span></label>
                                    </div>
                                    <div class="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-3.5 py-3 flex items-center justify-between gap-2">
                                        <span class="text-[13px] font-medium text-[var(--text-main)] truncate" data-i18n="showCountries">Countries</span>
                                        <label class="switch"><input type="checkbox" name="showCountries" aria-label="Countries"><span class="slider"></span></label>
                                    </div>
                                    <div class="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-3.5 py-3 flex items-center justify-between gap-2">
                                        <span class="text-[13px] font-medium text-[var(--text-main)] truncate" data-i18n="showEvents">Custom Events</span>
                                        <label class="switch"><input type="checkbox" name="showEvents" aria-label="Custom Events"><span class="slider"></span></label>
                                    </div>
                                    <div class="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-3.5 py-3 flex items-center justify-between gap-2">
                                        <span class="text-[13px] font-medium text-[var(--text-main)] truncate" data-i18n="showDevices">Devices</span>
                                        <label class="switch"><input type="checkbox" name="showDevices" aria-label="Devices"><span class="slider"></span></label>
                                    </div>
                                    <div class="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-3.5 py-3 flex items-center justify-between gap-2">
                                        <span class="text-[13px] font-medium text-[var(--text-main)] truncate" data-i18n="showOS">OS</span>
                                        <label class="switch"><input type="checkbox" name="showOS" aria-label="OS"><span class="slider"></span></label>
                                    </div>
                                    <div class="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-3.5 py-3 flex items-center justify-between gap-2">
                                        <span class="text-[13px] font-medium text-[var(--text-main)] truncate" data-i18n="showBrowsers">Browsers</span>
                                        <label class="switch"><input type="checkbox" name="showBrowsers" aria-label="Browsers"><span class="slider"></span></label>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section id="integration">
                            <h3 class="section-title" data-i18n="integration">Integration</h3>
                            <div class="admin-card p-5 sm:p-6 space-y-3.5">
                                <div class="flex flex-wrap items-center justify-between gap-2">
                                    <div class="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/70 dark:border-white/10" role="tablist">
                                        <button type="button" id="tabScript" data-tab="script" role="tab" aria-selected="true" class="tab-btn active" data-i18n="basicScript">Basic Script</button>
                                        <button type="button" id="tabEvent" data-tab="event" role="tab" aria-selected="false" class="tab-btn" data-i18n="customEventSnippet">Custom Event</button>
                                        <button type="button" id="tabBadge" data-tab="badge" role="tab" aria-selected="false" class="tab-btn" data-i18n="publicBadgeSnippet">Counter Badge</button>
                                    </div>
                                    <button type="button" id="copyActiveSnippetBtn" class="btn-neutral !py-1.5 !px-3 !text-xs !rounded-lg">
                                        ${Icons.ui.copy}
                                        <span data-i18n="copy">Copy</span>
                                    </button>
                                </div>
                                <pre class="bg-slate-50 dark:bg-slate-950/90 text-slate-800 dark:text-slate-200 text-xs font-mono leading-relaxed rounded-xl p-4 overflow-x-auto max-w-full border border-slate-200/90 dark:border-slate-800"><code id="adminActiveSnippet"></code></pre>
                                <p id="adminSnippetHint" class="text-xs text-slate-500 dark:text-slate-400" data-i18n="scriptHint"></p>
                            </div>
                        </section>

                        <section id="tracking">
                            <h3 class="section-title" data-i18n="filterRules">Filter Rules</h3>
                            <div class="admin-card p-5 sm:p-6">
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label for="ignoreIpsInput" class="label-text" data-i18n="ignoreIps">Ignore IPs</label>
                                        <div class="input-container">
                                            <textarea id="ignoreIpsInput" name="ignoreIps" class="input-field h-20 resize-none" placeholder="127.0.0.1, 1.2.3.4"></textarea>
                                        </div>
                                        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1.5" data-i18n="ignoreIpsDesc"></p>
                                    </div>
                                    <div>
                                        <label for="ignorePathsInput" class="label-text" data-i18n="ignorePaths">Ignore Paths</label>
                                        <div class="input-container">
                                            <textarea id="ignorePathsInput" name="ignorePaths" class="input-field h-20 resize-none" placeholder="/admin, /login"></textarea>
                                        </div>
                                        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1.5" data-i18n="ignorePathsDesc"></p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section id="database">
                            <div class="flex items-center justify-between gap-2 pb-2.5 px-0.5">
                                <h3 class="section-title !pb-0" data-i18n="dbVariables">Database Variables</h3>
                                <button type="button" id="toggleSysVarsBtn" class="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-2.5 py-1 rounded-lg bg-white/70 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 transition-colors"></button>
                            </div>
                            <div class="admin-card">
                                <div class="var-header">
                                    <div class="text-center">#</div>
                                    <div data-i18n="key">Key</div>
                                    <div data-i18n="value">Value</div>
                                    <div class="text-right" data-i18n="actions">Actions</div>
                                </div>
                                <div id="variableList"></div>
                                <div class="px-4 sm:px-5 py-3.5 bg-slate-50/70 dark:bg-white/[0.02] border-t border-[var(--border-separator)] space-y-2">
                                    <div class="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
                                        <div class="flex-1 input-container !py-2">
                                            <label for="newVarKey" class="sr-only">Variable Key</label>
                                            <input type="text" id="newVarKey" class="input-field" data-i18n-placeholder="key" placeholder="Key">
                                        </div>
                                        <div class="flex-[1.5] input-container !py-2">
                                            <label for="newVarValue" class="sr-only">Variable Value</label>
                                            <input type="text" id="newVarValue" class="input-field" data-i18n-placeholder="value" placeholder="Value">
                                        </div>
                                        <button type="button" onclick="addVariable()" class="btn-primary !px-4 !py-2" aria-label="Add variable">
                                            ${Icons.ui.plus}
                                        </button>
                                    </div>
                                    <p class="text-[11.5px] text-slate-500 dark:text-slate-400" data-i18n="addVarHint"></p>
                                </div>
                            </div>
                        </section>

                        <section id="maintenance">
                            <h3 class="section-title" data-i18n="maintenance">Maintenance</h3>
                            <div id="dbOverviewStats" class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                                <div class="admin-card px-4 py-3.5">
                                    <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400" data-i18n="dbVisits">Page Views</div>
                                    <div id="statTotalVisits" class="text-xl font-bold tabular-nums mt-1 text-[var(--text-main)]">--</div>
                                </div>
                                <div class="admin-card px-4 py-3.5">
                                    <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400" data-i18n="dbEvents">Custom Events</div>
                                    <div id="statTotalEvents" class="text-xl font-bold tabular-nums mt-1 text-[var(--text-main)]">--</div>
                                </div>
                                <div class="admin-card px-4 py-3.5">
                                    <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400" data-i18n="dbDomains">Domains</div>
                                    <div id="statTotalDomains" class="text-xl font-bold tabular-nums mt-1 text-[var(--text-main)]">--</div>
                                </div>
                                <div class="admin-card px-4 py-3.5">
                                    <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400" data-i18n="dbOldest">Oldest Record</div>
                                    <div id="statOldestVisit" class="text-sm font-semibold tabular-nums mt-2 text-[var(--text-main)] truncate">--</div>
                                </div>
                            </div>
                            <div class="admin-card">
                                <div class="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border-separator)]">
                                    <div class="p-5 flex flex-col justify-between gap-4">
                                        <div>
                                            <h4 class="font-semibold text-[var(--text-main)] text-[15px]" data-i18n="optimize">Optimize</h4>
                                            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed" data-i18n="optimizeDesc"></p>
                                        </div>
                                        <div>
                                            <button type="button" onclick="confirmAction(this, 'optimize')" class="btn-neutral whitespace-nowrap">
                                                ${Icons.ui.sparkles}
                                                <span data-i18n="optimize">Optimize</span>
                                            </button>
                                        </div>
                                    </div>
                                    <div class="p-5 flex flex-col justify-between gap-4">
                                        <div>
                                            <h4 class="font-semibold text-[var(--status-warning)] text-[15px]" data-i18n="cleanOldData">Clean Old Data</h4>
                                            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed" data-i18n="cleanOldDesc"></p>
                                            <div class="mt-3">
                                                <label for="retentionSelect" class="sr-only" data-i18n="retentionPeriod">Retention Period</label>
                                                <div class="input-container !py-1.5">
                                                    <select id="retentionSelect" name="retentionDays" class="input-field !text-xs">
                                                        <option value="30">30 days</option>
                                                        <option value="90">90 days</option>
                                                        <option value="180">180 days</option>
                                                        <option value="365">365 days</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                        <div>
                                            <button type="button" onclick="cleanOldData(this)" class="btn-warning whitespace-nowrap">
                                                ${Icons.ui.filter}
                                                <span id="cleanOldBtnLabel">Clean 180d+</span>
                                            </button>
                                        </div>
                                    </div>
                                    <div class="p-5 flex flex-col justify-between gap-4">
                                        <div>
                                            <h4 class="font-semibold text-[var(--status-danger)] text-[15px]" data-i18n="clearData">Clear Data</h4>
                                            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed" data-i18n="clearDesc"></p>
                                        </div>
                                        <div>
                                            <button type="button" onclick="confirmAction(this, 'clearData')" class="btn-danger-alt whitespace-nowrap">
                                                ${Icons.ui.trash}
                                                <span data-i18n="clearData">Clear</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </main>
        </form>

        <div id="confirmModal" class="hidden fixed inset-0 z-[100] bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="confirmTitle">
            <div class="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-sm w-full p-6 border border-slate-200/80 dark:border-slate-800">
                <h4 id="confirmTitle" class="text-base font-bold text-slate-900 dark:text-white mb-2">Confirm</h4>
                <p id="confirmDesc" class="text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed"></p>
                <div class="flex justify-end gap-2.5">
                    <button type="button" id="confirmCancelBtn" class="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors" data-i18n="cancel">Cancel</button>
                    <button type="button" id="confirmOkBtn" class="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors" data-i18n="confirmBtn">Confirm</button>
                </div>
            </div>
        </div>

        <div id="toast" role="status" aria-live="polite">
            <div class="toast-content">
                <span class="text-emerald-400">${Icons.ui.check}</span>
                <span id="toastMsg" class="tracking-tight"></span>
            </div>
        </div>
    </div>

    ${getAdminJs(props.requireAuth)}
</body>
</html>
`;
