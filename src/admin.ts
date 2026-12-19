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
    <meta name="theme-color" content="#F4F5F9" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#07080D" media="(prefers-color-scheme: dark)">
    <script src="https://cdn.tailwindcss.com"></script>
    <script>tailwind.config = { darkMode: 'class' };</script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    ${adminCss}
</head>
`;

const renderNav = (appTitle: string) => `
<nav class="glass-nav" aria-label="Admin Navigation">
    <div class="max-w-6xl mx-auto px-4 sm:px-6">
        <div class="flex justify-between items-center h-14 gap-2 sm:gap-3">
            <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div class="w-9 h-9 sm:w-10 sm:h-10 flex-shrink-0 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-sm">
                    ${Icons.ui.logo}
                </div>
                <div class="min-w-0">
                    <h1 class="text-[15px] sm:text-xl font-bold tracking-tight truncate" data-i18n="adminTitle">Admin Panel</h1>
                    <p class="hidden sm:block text-[10px] text-[var(--text-muted)] uppercase tracking-widest font-semibold opacity-80 truncate">${appTitle}</p>
                </div>
            </div>
            <div class="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
                <button type="button" onclick="toggleAdminTheme()" id="adminThemeToggle" class="p-2 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-all" aria-label="Toggle color theme">
                    ${Icons.ui.moon.replace('<svg', '<svg id="admin-moon"')}
                    ${Icons.ui.sun.replace('<svg', '<svg id="admin-sun"')}
                </button>
                <button type="button" onclick="toggleLang()" id="langToggle" class="text-[12px] sm:text-[13px] font-semibold px-2.5 sm:px-3.5 py-2 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-all" aria-label="Switch language">
                    EN
                </button>
                <button type="button" id="mobileSaveBtn" onclick="saveAllSettings()" class="lg:hidden btn-primary !py-2 !px-3 !rounded-xl !text-[12px] !gap-1.5 whitespace-nowrap">
                    <span class="flex items-center justify-center">${Icons.ui.save}</span>
                    <span data-i18n="saveShort">Save</span>
                </button>
                <a href="/" class="text-[13px] font-bold px-2.5 sm:px-4 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-800/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 active:scale-95 transition-all flex items-center gap-2 whitespace-nowrap" aria-label="Live Analytics">
                    ${Icons.ui.chart}
                    <span class="hidden sm:inline" data-i18n="viewDashboard">Live Analytics</span>
                </a>
            </div>
        </div>
    </div>
</nav>
`;

export const adminHtml = (props: AdminProps) => `
<!DOCTYPE html>
<html lang="en">
${renderHead(props.appTitle, props.faviconSvg)}
<body>
    <div class="mesh-bg">
        <div class="mesh-ball w-[600px] h-[600px] bg-indigo-400/20 -top-20 -left-20"></div>
        <div class="mesh-ball w-[500px] h-[500px] bg-violet-400/20 top-1/2 -right-20" style="animation-delay: -5s;"></div>
        <div class="mesh-ball w-[400px] h-[400px] bg-teal-400/15 bottom-0 left-1/4" style="animation-delay: -10s;"></div>
    </div>

    <div class="min-h-full pb-24">
        <form id="settingsForm" onsubmit="return false;">
            ${renderNav(props.appTitle)}

            <main class="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
                <div class="admin-container">
                    <aside class="sidebar">
                        <div class="px-4 py-2 text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-widest opacity-60" data-i18n="settingsGroup">Settings</div>
                        <a href="#general" class="sidebar-item active">${Icons.ui.settings} <span data-i18n="generalSettings">General</span></a>
                        <a href="#display" class="sidebar-item">${Icons.ui.eye} <span data-i18n="displaySettings">Display</span></a>
                        <a href="#integration" class="sidebar-item">${Icons.ui.code} <span data-i18n="integration">Integration</span></a>
                        <a href="#tracking" class="sidebar-item">${Icons.ui.filter} <span data-i18n="filterRules">Filter Rules</span></a>
                        <a href="#database" class="sidebar-item">${Icons.ui.database} <span data-i18n="dbVariables">Variables</span></a>
                        <a href="#maintenance" class="sidebar-item text-[var(--status-danger)]">${Icons.ui.bolt} <span data-i18n="maintenance">Maintenance</span></a>

                        <div class="sidebar-save-area">
                            <button type="button" id="saveBtn" onclick="saveAllSettings()" class="btn-primary w-full">
                                <span class="flex items-center justify-center">${Icons.ui.save}</span>
                                <span data-i18n="saveAll" class="text-[14px]">Save Changes</span>
                            </button>
                        </div>
                    </aside>

                    <div class="min-w-0 space-y-10">
                        <section id="general">
                            <h3 class="section-title" data-i18n="generalSettings">General Settings</h3>
                            <div class="admin-card">
                                <div class="grid-inputs">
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
                                </div>
                                <div class="list-group">
                                    <div class="setting-field">
                                        <label for="apiKeyInput" class="label-text" data-i18n="apiKey">API Key / Admin Password</label>
                                        <div class="input-container">
                                            <div class="text-[var(--text-muted)] mr-3 opacity-50">${Icons.ui.shield}</div>
                                            <input type="password" id="apiKeyInput" name="apiKey" autocomplete="new-password" class="input-field" placeholder="••••••••">
                                            <button type="button" onclick="togglePasswordVisibility()" class="pw-toggle" aria-label="Toggle API key visibility">
                                                ${Icons.ui.eye}
                                            </button>
                                        </div>
                                        <p class="text-[11px] text-[var(--text-muted)] mt-2 opacity-75" data-i18n="apiKeyDesc"></p>
                                    </div>
                                    <div class="setting-row flex-col sm:flex-row !items-start sm:!items-center gap-3">
                                        <label for="tzOffsetInput" class="label-text" data-i18n="tzOffset">Timezone Offset</label>
                                        <div class="input-container w-full sm:max-w-[280px] !py-2.5">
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
                                    <div class="setting-field border-b-0">
                                        <label for="allowedOriginsInput" class="label-text" data-i18n="allowedOrigins">Allowed Origins (CORS)</label>
                                        <div class="input-container">
                                            <input id="allowedOriginsInput" type="text" name="allowedOrigins" class="input-field" placeholder="* or https://*.example.com">
                                        </div>
                                        <p class="text-[11px] text-[var(--text-muted)] mt-2 opacity-75" data-i18n="allowedOriginsDesc"></p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section id="display">
                            <h3 class="section-title" data-i18n="displaySettings">Display Settings</h3>
                            <div class="admin-card">
                                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 divide-[var(--border-separator)]">
                                    <div class="switch-item border-b border-[var(--border-separator)] sm:border-r">
                                        <span class="label-text" data-i18n="showChart">Show Traffic Chart</span>
                                        <label class="switch"><input type="checkbox" name="showChart" aria-label="Show Traffic Chart"><span class="slider"></span></label>
                                    </div>
                                    <div class="switch-item border-b border-[var(--border-separator)] lg:border-r">
                                        <span class="label-text" data-i18n="showPages">Show Top Pages</span>
                                        <label class="switch"><input type="checkbox" name="showPages" aria-label="Show Top Pages"><span class="slider"></span></label>
                                    </div>
                                    <div class="switch-item border-b border-[var(--border-separator)] sm:border-r lg:border-r-0">
                                        <span class="label-text" data-i18n="showReferrers">Show Referrers</span>
                                        <label class="switch"><input type="checkbox" name="showReferrers" aria-label="Show Referrers"><span class="slider"></span></label>
                                    </div>
                                    <div class="switch-item border-b border-[var(--border-separator)] lg:border-r">
                                        <span class="label-text" data-i18n="showSources">Show Channel Analysis</span>
                                        <label class="switch"><input type="checkbox" name="showSources" aria-label="Show Channel Analysis"><span class="slider"></span></label>
                                    </div>
                                    <div class="switch-item border-b border-[var(--border-separator)] sm:border-r">
                                        <span class="label-text" data-i18n="showCountries">Show Countries</span>
                                        <label class="switch"><input type="checkbox" name="showCountries" aria-label="Show Countries"><span class="slider"></span></label>
                                    </div>
                                    <div class="switch-item border-b border-[var(--border-separator)]">
                                        <span class="label-text" data-i18n="showEvents">Show Custom Events</span>
                                        <label class="switch"><input type="checkbox" name="showEvents" aria-label="Show Custom Events"><span class="slider"></span></label>
                                    </div>
                                    <div class="switch-item border-b lg:border-b-0 border-[var(--border-separator)] sm:border-r">
                                        <span class="label-text" data-i18n="showDevices">Show Device Category</span>
                                        <label class="switch"><input type="checkbox" name="showDevices" aria-label="Show Device Category"><span class="slider"></span></label>
                                    </div>
                                    <div class="switch-item border-b sm:border-b-0 border-[var(--border-separator)] lg:border-r">
                                        <span class="label-text" data-i18n="showOS">Show OS Distribution</span>
                                        <label class="switch"><input type="checkbox" name="showOS" aria-label="Show OS Distribution"><span class="slider"></span></label>
                                    </div>
                                    <div class="switch-item border-b-0">
                                        <span class="label-text" data-i18n="showBrowsers">Show Browser Distribution</span>
                                        <label class="switch"><input type="checkbox" name="showBrowsers" aria-label="Show Browser Distribution"><span class="slider"></span></label>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section id="integration">
                            <h3 class="section-title" data-i18n="integration">Integration</h3>
                            <div class="admin-card p-5 sm:p-6 space-y-5">
                                <p class="text-xs text-[var(--text-muted)]" data-i18n="integrationDesc">Copy these snippets to connect any website, SPA, or static blog.</p>
                                <div>
                                    <div class="flex items-center justify-between mb-1.5">
                                        <span class="text-xs font-semibold text-[var(--text-main)]" data-i18n="basicScript">Basic Script</span>
                                        <button type="button" id="copyAdminScriptBtn" class="btn-secondary !py-1 !px-2.5 !text-xs !rounded-lg" data-i18n="copy">Copy</button>
                                    </div>
                                    <pre class="bg-gray-950 text-indigo-200 text-xs font-mono rounded-xl p-3.5 overflow-x-auto max-w-full border border-gray-800"><code id="adminScriptCode"></code></pre>
                                </div>
                                <div>
                                    <div class="flex items-center justify-between mb-1.5">
                                        <span class="text-xs font-semibold text-[var(--text-main)]" data-i18n="customEventSnippet">Custom Event</span>
                                        <button type="button" id="copyAdminEventBtn" class="btn-secondary !py-1 !px-2.5 !text-xs !rounded-lg" data-i18n="copy">Copy</button>
                                    </div>
                                    <pre class="bg-gray-950 text-emerald-200 text-xs font-mono rounded-xl p-3.5 overflow-x-auto max-w-full border border-gray-800"><code id="adminEventCode">window.mh?.track('signup', { plan: 'pro' });</code></pre>
                                </div>
                                <div>
                                    <div class="flex items-center justify-between mb-1.5">
                                        <span class="text-xs font-semibold text-[var(--text-main)]" data-i18n="publicBadgeSnippet">Public Counter Badge</span>
                                        <button type="button" id="copyAdminBadgeBtn" class="btn-secondary !py-1 !px-2.5 !text-xs !rounded-lg" data-i18n="copy">Copy</button>
                                    </div>
                                    <pre class="bg-gray-950 text-amber-200 text-xs font-mono rounded-xl p-3.5 overflow-x-auto max-w-full border border-gray-800"><code id="adminBadgeCode"></code></pre>
                                </div>
                            </div>
                        </section>

                        <section id="tracking">
                            <h3 class="section-title" data-i18n="filterRules">Filter Rules</h3>
                            <div class="admin-card">
                                <div class="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--border-separator)]">
                                    <div class="setting-field border-b-0">
                                        <label for="ignoreIpsInput" class="label-text mb-2" data-i18n="ignoreIps">Ignore IPs</label>
                                        <div class="input-container">
                                            <textarea id="ignoreIpsInput" name="ignoreIps" class="input-field h-24 resize-none py-1" placeholder="127.0.0.1, 1.2.3.4"></textarea>
                                        </div>
                                    </div>
                                    <div class="setting-field border-b-0">
                                        <label for="ignorePathsInput" class="label-text mb-2" data-i18n="ignorePaths">Ignore Paths</label>
                                        <div class="input-container">
                                            <textarea id="ignorePathsInput" name="ignorePaths" class="input-field h-24 resize-none py-1" placeholder="/admin, /login"></textarea>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section id="database">
                            <h3 class="section-title" data-i18n="dbVariables">Database Variables</h3>
                            <div class="admin-card">
                                <div class="var-header">
                                    <div class="text-center">#</div>
                                    <div data-i18n="key">Key</div>
                                    <div data-i18n="value">Value</div>
                                    <div class="text-right" data-i18n="actions">Actions</div>
                                </div>
                                <div id="variableList" class="list-group"></div>
                                <div class="px-4 sm:px-6 py-4 bg-gray-50/50 dark:bg-white/[0.02] border-t border-[var(--border-separator)]">
                                    <div class="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                                        <div class="flex-1 input-container">
                                            <label for="newVarKey" class="sr-only">Variable Key</label>
                                            <input type="text" id="newVarKey" class="input-field" data-i18n-placeholder="key" placeholder="Key">
                                        </div>
                                        <div class="flex-[1.5] input-container">
                                            <label for="newVarValue" class="sr-only">Variable Value</label>
                                            <input type="text" id="newVarValue" class="input-field" data-i18n-placeholder="value" placeholder="Value">
                                        </div>
                                        <button type="button" onclick="addVariable()" class="btn-primary !px-5 shadow-none hover:shadow-lg" aria-label="Add variable">
                                            ${Icons.ui.plus}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section id="maintenance">
                            <h3 class="section-title" data-i18n="maintenance">Maintenance</h3>
                            <div class="admin-card">
                                <div id="dbOverviewStats" class="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-[var(--border-separator)] border-b border-[var(--border-separator)] bg-gray-50/50 dark:bg-white/[0.02]">
                                    <div class="px-5 py-4">
                                        <div class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]" data-i18n="dbVisits">Page Views</div>
                                        <div id="statTotalVisits" class="text-xl font-bold tabular-nums mt-1 text-[var(--text-main)]">--</div>
                                    </div>
                                    <div class="px-5 py-4">
                                        <div class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]" data-i18n="dbEvents">Custom Events</div>
                                        <div id="statTotalEvents" class="text-xl font-bold tabular-nums mt-1 text-[var(--text-main)]">--</div>
                                    </div>
                                    <div class="px-5 py-4">
                                        <div class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]" data-i18n="dbDomains">Domains</div>
                                        <div id="statTotalDomains" class="text-xl font-bold tabular-nums mt-1 text-[var(--text-main)]">--</div>
                                    </div>
                                    <div class="px-5 py-4">
                                        <div class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]" data-i18n="dbOldest">Oldest Record</div>
                                        <div id="statOldestVisit" class="text-sm font-semibold tabular-nums mt-2 text-[var(--text-main)] truncate">--</div>
                                    </div>
                                </div>
                                <div class="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border-separator)]">
                                    <div class="p-5 sm:p-6 flex flex-col justify-between gap-4">
                                        <div>
                                            <h4 class="font-bold text-[var(--status-danger)] text-base" data-i18n="clearData">Clear Data</h4>
                                            <p class="text-[12px] text-[var(--text-muted)] mt-1 leading-relaxed" data-i18n="clearDesc"></p>
                                        </div>
                                        <div>
                                            <button type="button" onclick="confirmAction(this, 'clearData')" class="btn-danger-alt whitespace-nowrap">
                                                ${Icons.ui.trash}
                                                <span data-i18n="clearData">Clear</span>
                                            </button>
                                        </div>
                                    </div>
                                    <div class="p-5 sm:p-6 flex flex-col justify-between gap-4">
                                        <div>
                                            <h4 class="font-bold text-amber-500 text-base" data-i18n="cleanOldData">Clean Old Data</h4>
                                            <p class="text-[12px] text-[var(--text-muted)] mt-1 leading-relaxed" data-i18n="cleanOldDesc">Delete records older than the selected retention period.</p>
                                            <div class="mt-3">
                                                <label for="retentionSelect" class="sr-only" data-i18n="retentionPeriod">Retention Period</label>
                                                <div class="input-container !py-2">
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
                                            <button type="button" onclick="cleanOldData(this)" class="btn-secondary whitespace-nowrap">
                                                ${Icons.ui.filter}
                                                <span id="cleanOldBtnLabel">Clean 180d+</span>
                                            </button>
                                        </div>
                                    </div>
                                    <div class="p-5 sm:p-6 flex flex-col justify-between gap-4">
                                        <div>
                                            <h4 class="font-bold text-[var(--accent-primary)] text-base" data-i18n="optimize">Optimize</h4>
                                            <p class="text-[12px] text-[var(--text-muted)] mt-1 leading-relaxed" data-i18n="optimizeDesc"></p>
                                        </div>
                                        <div>
                                            <button type="button" onclick="confirmAction(this, 'optimize')" class="btn-secondary whitespace-nowrap">
                                                ${Icons.ui.sparkles}
                                                <span data-i18n="optimize">Optimize</span>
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

        <div id="confirmModal" class="hidden fixed inset-0 z-[100] bg-gray-950/55 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="confirmTitle">
            <div class="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl max-w-sm w-full p-6 border border-gray-100 dark:border-gray-800">
                <h4 id="confirmTitle" class="text-lg font-bold text-gray-900 dark:text-white mb-2">Confirm</h4>
                <p id="confirmDesc" class="text-sm text-gray-500 dark:text-gray-400 mb-6 leading-relaxed"></p>
                <div class="flex justify-end gap-2.5">
                    <button type="button" id="confirmCancelBtn" class="px-4 py-2 rounded-xl text-sm font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" data-i18n="cancel">Cancel</button>
                    <button type="button" id="confirmOkBtn" class="px-4 py-2 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors" data-i18n="confirmBtn">Confirm</button>
                </div>
            </div>
        </div>

        <div id="toast" role="status" aria-live="polite">
            <div class="toast-content">
                <span class="text-[var(--accent-primary)]">${Icons.ui.check}</span>
                <span id="toastMsg" class="tracking-tight"></span>
            </div>
        </div>
    </div>

    ${getAdminJs(props.requireAuth)}
</body>
</html>
`;
