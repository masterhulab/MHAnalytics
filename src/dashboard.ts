import { dashboardCss } from './dashboard-css';
import { getDashboardJs, tailwindConfig } from './dashboard-js';
import { Icons } from './icons';

interface DashboardProps {
    appTitle: string;
    authorName: string;
    faviconSvg: string;
    startYear?: number;
    requireAuth?: boolean;
    settings?: Record<string, string>;
}

const renderHead = (title: string, faviconSvg: string) => `
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link rel="icon" href="data:image/svg+xml,${encodeURIComponent(faviconSvg)}">
    <meta name="theme-color" content="#F6F7FB" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#090C12" media="(prefers-color-scheme: dark)">
    <meta name="description" content="Privacy-first, lightweight web analytics.">
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/css/flag-icons.min.css" rel="stylesheet">
    ${tailwindConfig}
    ${dashboardCss}
</head>
`;

const renderSecurityToast = (requireAuth: boolean) => {
    if (requireAuth) return '';
    return `
    <div id="securityToast" class="mb-6 bg-amber-50/90 dark:bg-amber-950/30 backdrop-blur-md rounded-2xl border border-amber-200/80 dark:border-amber-800/50 px-4 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 shadow-sm">
        <div class="flex items-center gap-3 min-w-0">
            <div class="flex-shrink-0 p-1.5 bg-amber-100 dark:bg-amber-900/50 rounded-xl text-amber-600 dark:text-amber-400">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                </svg>
            </div>
            <p class="text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-snug" data-i18n="configNeededDesc">
                API Key is not configured. Your dashboard is currently <strong>publicly accessible</strong>.
            </p>
        </div>
        <div class="flex items-center gap-3 flex-shrink-0 ml-auto">
            <a href="/admin" class="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline uppercase tracking-wide whitespace-nowrap" data-i18n="configureNow">Configure</a>
            <button id="dismissToastBtn" type="button" class="text-xs font-bold text-amber-700/70 dark:text-amber-300/70 hover:text-amber-900 dark:hover:text-amber-100 uppercase tracking-wide whitespace-nowrap" data-i18n="dismiss">Dismiss</button>
        </div>
    </div>`;
};

const renderOverlays = () => `
    <div id="dashToast" role="status" aria-live="polite">
        <div id="dashToastBody" class="px-5 py-2.5 rounded-full shadow-xl bg-gray-900/90 dark:bg-white/95 text-white dark:text-gray-900 text-xs font-semibold backdrop-blur-md flex items-center gap-2 border border-white/10 dark:border-black/10"></div>
    </div>

    <div id="dbErrorOverlay" role="alertdialog" aria-modal="true" aria-labelledby="dbErrorTitle">
        <div class="text-center max-w-md px-8 py-10 bg-white/90 dark:bg-gray-900/90 rounded-3xl shadow-2xl border border-red-100 dark:border-red-900/30 backdrop-blur-xl mx-4">
            <div class="mb-6 flex justify-center">
                <div class="p-4 bg-red-100 dark:bg-red-900/30 rounded-full text-red-500">
                    ${Icons.ui.error}
                </div>
            </div>
            <h2 id="dbErrorTitle" class="text-2xl font-bold mb-3">Database Connection Failed</h2>
            <p class="text-gray-500 dark:text-gray-400 mb-8 text-sm">Please check your D1 binding and initialize the database schema.</p>
            <div class="space-y-3">
                <a href="/setup" target="_blank" rel="noopener noreferrer" class="block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all">Initialize Database</a>
                <a href="/" class="block w-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-900 dark:text-white font-bold py-3 px-4 rounded-xl transition-colors">Retry</a>
            </div>
        </div>
    </div>

    <div id="loadingOverlay" aria-hidden="true">
        <div class="flex flex-col items-center justify-center p-7 rounded-3xl bg-white/60 dark:bg-gray-900/60 backdrop-blur-xl border border-white/40 dark:border-white/10 shadow-2xl">
            <div class="relative w-12 h-12 mb-3 text-indigo-500 flex items-center justify-center">
                ${Icons.ui.loading}
            </div>
            <span class="text-xs font-bold tracking-widest text-indigo-600 dark:text-indigo-400 uppercase" data-i18n="loading">Loading</span>
        </div>
    </div>

    <div id="authModal" class="hidden fixed inset-0 z-[60] bg-gray-950/60 backdrop-blur-md flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="authModalTitle">
        <form id="authForm" onsubmit="return false;" class="relative bg-white dark:bg-gray-900 p-8 rounded-3xl shadow-2xl w-full max-w-sm border border-gray-100 dark:border-gray-800">
            <button id="authCloseBtn" type="button" class="hidden absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" aria-label="Close modal">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
            <div class="w-12 h-12 mx-auto mb-4 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                ${Icons.ui.shield}
            </div>
            <h3 id="authModalTitle" class="text-xl font-bold text-center mb-2 text-gray-900 dark:text-white" data-i18n="enterKey">Enter Access Key</h3>
            <p class="text-xs text-center text-gray-500 dark:text-gray-400 mb-6" data-i18n="enterKeyDesc">Authenticate with your configured API key to view analytics.</p>
            <label for="authKey" class="sr-only">API Key</label>
            <input type="password" id="authKey" autocomplete="current-password" class="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none mb-2 transition-all" placeholder="API Key">
            <p id="authError" class="hidden text-xs text-red-500 font-medium mb-3" role="alert" data-i18n="invalidKey">Invalid access key. Please try again.</p>
            <button id="authBtn" type="submit" class="mt-3 w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-indigo-500/20 transition-all" data-i18n="unlock">Unlock</button>
            <p class="mt-4 text-[11px] text-center text-gray-400 dark:text-gray-500 leading-relaxed" data-i18n="authKeyHint">Configured via <a href="/admin" class="text-indigo-500 hover:underline font-medium">/admin</a> or Cloudflare <code>API_KEY</code> env var.</p>
        </form>
    </div>

    <div id="snippetModal" class="hidden fixed inset-0 z-[70] bg-gray-950/55 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="snippetModalTitle">
        <div class="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl border border-gray-200/80 dark:border-gray-800 overflow-hidden">
            <div class="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
                <div>
                    <h3 id="snippetModalTitle" class="text-lg font-bold text-gray-900 dark:text-white" data-i18n="trackingCode">Tracking Code</h3>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5" data-i18n="trackingCodeDesc">Paste into your site to start collecting privacy-friendly analytics.</p>
                </div>
                <button id="snippetCloseBtn" type="button" class="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" aria-label="Close modal">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
            </div>
            <div class="p-6 space-y-4 max-h-[75vh] overflow-y-auto custom-scrollbar">
                <div>
                    <div class="flex items-center justify-between mb-1.5">
                        <span class="text-xs font-semibold text-gray-700 dark:text-gray-300" data-i18n="basicScript">Basic Script</span>
                        <button id="copyModalScriptBtn" type="button" class="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors" data-i18n="copy">Copy</button>
                    </div>
                    <pre class="bg-slate-50 dark:bg-slate-950/90 text-slate-800 dark:text-slate-200 text-xs font-mono rounded-xl p-3.5 overflow-x-auto border border-slate-200/90 dark:border-slate-800"><code id="modalScriptCode"></code></pre>
                </div>
                <div>
                    <div class="flex items-center justify-between mb-1.5">
                        <span class="text-xs font-semibold text-gray-700 dark:text-gray-300" data-i18n="customEventSnippet">Custom Event</span>
                        <button id="copyModalEventBtn" type="button" class="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors" data-i18n="copy">Copy</button>
                    </div>
                    <pre class="bg-slate-50 dark:bg-slate-950/90 text-slate-800 dark:text-slate-200 text-xs font-mono rounded-xl p-3.5 overflow-x-auto border border-slate-200/90 dark:border-slate-800"><code id="modalEventCode">window.mh?.track('signup', { plan: 'pro' });</code></pre>
                </div>
                <div>
                    <div class="flex items-center justify-between mb-1.5">
                        <span class="text-xs font-semibold text-gray-700 dark:text-gray-300" data-i18n="publicBadgeSnippet">Public Counter Badge</span>
                        <button id="copyModalBadgeBtn" type="button" class="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors" data-i18n="copy">Copy</button>
                    </div>
                    <pre class="bg-slate-50 dark:bg-slate-950/90 text-slate-800 dark:text-slate-200 text-xs font-mono rounded-xl p-3.5 overflow-x-auto border border-slate-200/90 dark:border-slate-800"><code id="modalBadgeCode"></code></pre>
                </div>
            </div>
        </div>
    </div>
`;

const renderNavbar = (appTitle: string, authorName: string) => `
    <header class="sticky top-0 z-50 px-3 sm:px-6 lg:px-8 pt-3 md:pt-4 pb-2 bg-gradient-to-b from-[#F6F7FB]/95 via-[#F6F7FB]/75 to-transparent dark:from-[#090C12]/95 dark:via-[#090C12]/75 pointer-events-none">
        <nav class="mx-auto max-w-7xl glass-panel rounded-2xl pointer-events-auto" aria-label="Dashboard Navigation">
            <div class="flex flex-wrap md:flex-nowrap min-h-[62px] justify-between items-center gap-3 px-4 sm:px-5 py-2.5 md:py-0">
                <div class="flex items-center gap-3 cursor-pointer group min-w-0" id="navLogo">
                    <div class="relative w-9 h-9 flex-shrink-0 bg-gradient-to-br from-slate-800 to-indigo-600 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-200">
                        ${Icons.ui.logo}
                    </div>
                    <div class="min-w-0">
                        <div class="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-none truncate">${authorName}</div>
                        <h1 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight truncate" data-i18n="navTitle">${appTitle}</h1>
                    </div>
                </div>

                <div class="flex flex-wrap items-center gap-2 ml-auto">
                    <div id="realtimeBadge" class="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 rounded-xl text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums" title="Active in last 5 minutes">
                        <span class="relative flex h-2 w-2">
                            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        <span id="realtimeCount">0</span>
                        <span class="hidden sm:inline" data-i18n="online">Online</span>
                    </div>

                    <div class="relative" id="domainFilterContainer">
                        <input type="hidden" id="domainFilter" value="">
                        <button id="domainFilterBtn" type="button" aria-expanded="false" aria-haspopup="listbox" aria-label="Filter by domain" class="flex items-center justify-between min-w-[115px] sm:min-w-[140px] px-3 py-2 bg-white/60 dark:bg-gray-800/60 hover:bg-white dark:hover:bg-gray-800 rounded-xl border border-gray-200/60 dark:border-gray-700/60 text-xs sm:text-sm font-semibold transition-all">
                            <span id="domainFilterLabel" class="truncate max-w-[90px] sm:max-w-[120px]" data-i18n="allDomains">All Domains</span>
                            ${Icons.ui.chevronDown.replace('<svg', '<svg id="domainFilterIcon"')}
                        </button>
                        <div id="domainFilterMenu" role="listbox" class="hidden absolute right-0 mt-2 w-56 bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-800 p-1.5 z-50 transition-all origin-top-right scale-95 opacity-0">
                            <div id="domainListContent" class="max-h-64 overflow-y-auto custom-scrollbar space-y-0.5"></div>
                        </div>
                    </div>

                    <div class="relative">
                        <input type="hidden" id="timeRange" value="all">
                        <button id="timeRangeBtn" type="button" aria-expanded="false" aria-haspopup="listbox" aria-label="Select time range" class="flex items-center justify-between min-w-[100px] sm:min-w-[125px] px-3 py-2 bg-white/60 dark:bg-gray-800/60 hover:bg-white dark:hover:bg-gray-800 rounded-xl border border-gray-200/60 dark:border-gray-700/60 text-xs sm:text-sm font-semibold transition-all">
                            <span id="timeRangeLabel" data-i18n="all">All Time</span>
                            ${Icons.ui.chevronDown.replace('<svg', '<svg id="timeRangeIcon"')}
                        </button>
                        <div id="timeRangeMenu" role="listbox" class="hidden absolute right-0 mt-2 w-48 bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-800 p-1.5 z-50 transition-all origin-top-right scale-95 opacity-0 space-y-0.5">
                            ${renderTimeOptions()}
                        </div>
                    </div>

                    <div class="flex items-center bg-white/60 dark:bg-gray-800/60 rounded-xl border border-gray-200/60 dark:border-gray-700/60 p-1">
                        <button id="snippetBtn" type="button" class="p-1.5 sm:p-2 rounded-lg hover:bg-white dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-300" title="Tracking Code" aria-label="Tracking code">
                            ${Icons.ui.code}
                        </button>
                        <div class="w-px h-4 bg-gray-300/80 dark:bg-gray-700 mx-0.5 sm:mx-1"></div>
                        <div class="relative" id="exportMenuContainer">
                            <button id="exportBtn" type="button" aria-expanded="false" aria-haspopup="menu" class="p-1.5 sm:p-2 rounded-lg hover:bg-white dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-300" title="Export" aria-label="Export report">
                                ${Icons.ui.download}
                            </button>
                            <div id="exportMenu" role="menu" class="hidden absolute right-0 mt-2 w-40 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200/80 dark:border-gray-800 p-1.5 z-50 transition-all origin-top-right scale-95 opacity-0 space-y-0.5">
                                <button id="exportCsvBtn" type="button" role="menuitem" class="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center justify-between">
                                    <span data-i18n="exportCsv">Export CSV</span>
                                    <span class="text-[10px] font-mono text-gray-400">.csv</span>
                                </button>
                                <button id="exportJsonBtn" type="button" role="menuitem" class="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center justify-between">
                                    <span data-i18n="exportJson">Export JSON</span>
                                    <span class="text-[10px] font-mono text-gray-400">.json</span>
                                </button>
                            </div>
                        </div>
                        <div class="w-px h-4 bg-gray-300/80 dark:bg-gray-700 mx-0.5 sm:mx-1"></div>
                        <button id="langToggle" type="button" class="px-2 py-1.5 rounded-lg hover:bg-white dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-300 font-bold text-xs flex items-center justify-center" aria-label="Switch language">EN</button>
                        <div class="w-px h-4 bg-gray-300/80 dark:bg-gray-700 mx-0.5 sm:mx-1"></div>
                        <button id="themeToggle" type="button" class="p-1.5 sm:p-2 rounded-lg hover:bg-white dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-300" aria-label="Toggle color theme">
                            ${Icons.ui.moon.replace('<svg', '<svg id="theme-moon"')}
                            ${Icons.ui.sun.replace('<svg', '<svg id="theme-sun"')}
                        </button>
                        <div class="w-px h-4 bg-gray-300/80 dark:bg-gray-700 mx-0.5 sm:mx-1"></div>
                        <button id="refreshToggle" type="button" class="p-1.5 sm:p-2 rounded-lg hover:bg-white dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-300 relative group" title="Toggle auto-refresh" aria-label="Refresh or toggle auto-refresh">
                            ${Icons.ui.refresh}
                        </button>
                        <div class="w-px h-4 bg-gray-300/80 dark:bg-gray-700 mx-0.5 sm:mx-1"></div>
                        <a href="/admin" class="flex items-center gap-1.5 px-2.5 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-all border border-indigo-100/80 dark:border-indigo-800/60" aria-label="Admin settings">
                            <span>${Icons.ui.settings}</span>
                            <span class="hidden sm:inline text-xs font-bold whitespace-nowrap" data-i18n="settings">Settings</span>
                        </a>
                    </div>
                </div>
            </div>
        </nav>
    </header>
`;

const renderTimeOptions = () => {
    const options = [
        { value: 'all', label: 'All Time', i18n: 'all' },
        { value: '24h', label: 'Last 24h', i18n: '24h' },
        { value: '7d', label: 'Last 7 Days', i18n: '7d' },
        { value: '30d', label: 'Last 30 Days', i18n: '30d' },
        { value: '3m', label: 'Last 3 Months', i18n: '3m' },
        { value: '6m', label: 'Last 6 Months', i18n: '6m' },
        { value: '1y', label: 'Last 1 Year', i18n: '1y' },
    ];
    return options.map(opt => `
        <button type="button" role="option" aria-selected="${opt.value === 'all' ? 'true' : 'false'}" class="time-option w-full text-left px-3 py-2 rounded-lg text-sm font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 flex justify-between items-center ${opt.value === 'all' ? 'selected bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'text-gray-700 dark:text-gray-200'}" data-value="${opt.value}">
            <span data-i18n="${opt.i18n}">${opt.label}</span>
            ${Icons.ui.check.replace('class="', `class="${opt.value === 'all' ? 'opacity-100' : 'opacity-0'} `)}
        </button>
    `).join('');
};

const renderStatsCards = () => `
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        <div class="stats-card p-5 sm:p-6">
            <div class="flex items-center justify-between gap-2 mb-3">
                <div class="flex items-center gap-2 min-w-0">
                    <div class="p-1.5 bg-indigo-50 dark:bg-indigo-950/60 rounded-lg text-indigo-600 dark:text-indigo-400 flex-shrink-0">${Icons.stats.pv}</div>
                    <h3 class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider truncate" data-i18n="pageViews">Page Views</h3>
                </div>
                <span id="pvDelta" class="hidden text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums whitespace-nowrap"></span>
            </div>
            <div class="flex items-baseline gap-2">
                <span class="text-3xl font-bold tracking-tight tabular-nums text-gray-900 dark:text-white" id="totalPv" data-value="0">0</span>
            </div>
            <div class="mt-3 flex items-center text-xs text-gray-500 dark:text-gray-400">
                <span class="inline-flex items-center text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full font-semibold tabular-nums mr-2">
                    ${Icons.stats.trendUp}
                    <span id="todayPv">0</span>
                </span>
                <span data-i18n="today">Today</span>
            </div>
        </div>

        <div class="stats-card p-5 sm:p-6">
            <div class="flex items-center justify-between gap-2 mb-3">
                <div class="flex items-center gap-2 min-w-0">
                    <div class="p-1.5 bg-teal-50 dark:bg-teal-950/60 rounded-lg text-teal-600 dark:text-teal-400 flex-shrink-0">${Icons.stats.uv}</div>
                    <h3 class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider truncate" data-i18n="uniqueVisitors">Unique Visitors</h3>
                </div>
                <span id="uvDelta" class="hidden text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums whitespace-nowrap"></span>
            </div>
            <div class="flex items-baseline gap-2">
                <span class="text-3xl font-bold tracking-tight tabular-nums text-gray-900 dark:text-white" id="totalUv" data-value="0">0</span>
            </div>
            <div class="mt-3 flex items-center text-xs text-gray-500 dark:text-gray-400">
                <span class="inline-flex items-center text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full font-semibold tabular-nums mr-2">
                    ${Icons.stats.trendUp}
                    <span id="todayUv">0</span>
                </span>
                <span data-i18n="today">Today</span>
            </div>
        </div>

        <div class="stats-card p-5 sm:p-6">
            <div class="flex items-center justify-between gap-2 mb-3">
                <div class="flex items-center gap-2 min-w-0">
                    <div class="p-1.5 bg-amber-50 dark:bg-amber-950/60 rounded-lg text-amber-600 dark:text-amber-400 flex-shrink-0">${Icons.stats.bounce}</div>
                    <h3 class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider truncate" data-i18n="bounceRate">Bounce Rate</h3>
                </div>
                <span id="bounceDelta" class="hidden text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums whitespace-nowrap"></span>
            </div>
            <div class="flex items-baseline gap-2">
                <span class="text-3xl font-bold tracking-tight tabular-nums text-gray-900 dark:text-white" id="bounceRate">0%</span>
            </div>
            <div class="mt-3 flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                <span data-i18n="pagesPerVisit">Pages / Visit</span>
                <span id="pagesPerVisit" class="font-semibold text-gray-700 dark:text-gray-200 tabular-nums">--</span>
            </div>
        </div>

        <div class="stats-card p-5 sm:p-6">
            <div class="flex items-center justify-between gap-2 mb-3">
                <div class="flex items-center gap-2 min-w-0">
                    <div class="p-1.5 bg-sky-50 dark:bg-sky-950/60 rounded-lg text-sky-600 dark:text-sky-400 flex-shrink-0">${Icons.stats.duration}</div>
                    <h3 class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider truncate" data-i18n="avgDuration">Avg. Duration</h3>
                </div>
                <span id="durationDelta" class="hidden text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums whitespace-nowrap"></span>
            </div>
            <div class="flex items-baseline gap-2">
                <span class="text-3xl font-bold tracking-tight tabular-nums text-gray-900 dark:text-white" id="avgDuration">--</span>
            </div>
            <div class="mt-3 flex items-center text-xs text-gray-500 dark:text-gray-400">
                <span data-i18n="avgDurationSub">Avg. time per visit</span>
            </div>
        </div>
    </div>
`;

const renderCharts = () => `
    <div id="chartSection" class="ios-card p-6 h-80 sm:h-96 flex flex-col">
        <div class="flex justify-between items-center mb-4">
            <h3 class="text-base sm:text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span class="text-indigo-500">${Icons.ui.pulse}</span>
                <span data-i18n="trends">Trends</span>
            </h3>
        </div>
        <div class="flex-1 relative w-full min-h-0">
            <canvas id="visitsChart" role="img" aria-label="Traffic trends chart"></canvas>
            <div id="chartNoData" class="hidden absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
                <span data-i18n="noData">No Data</span>
            </div>
        </div>
    </div>
`;

const renderTable = (id: string, title: string, icon: string, label: string, i18nLabel: string) => `
    <div class="ios-card flex flex-col max-h-[410px]">
        <div class="px-5 py-3.5 border-b border-slate-200/70 dark:border-slate-800/80 flex justify-between items-center bg-slate-50/60 dark:bg-white/[0.02]">
            <h3 class="font-semibold text-slate-900 dark:text-white flex items-center gap-2 text-sm sm:text-[15px]">
                ${icon}
                <span data-i18n="${id}">${title}</span>
            </h3>
        </div>
        <div class="overflow-auto flex-1 custom-scrollbar relative">
            <div class="sticky-header text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/70 dark:border-slate-800/80 grid grid-cols-[2.75rem_minmax(0,1fr)_7.5rem]">
                <div class="px-3 py-2 text-center">#</div>
                <div class="px-2 py-2" data-i18n="${i18nLabel}">${label}</div>
                <div class="px-3 py-2 text-right" data-i18n="views">Views</div>
            </div>
            <div id="${id}-list"></div>
        </div>
    </div>
`;

const renderDataGrid = () => `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <div id="pagesSection">
            ${renderTable('topPages', 'Top Pages', Icons.ui.page, 'URL', 'url')}
        </div>

        <div id="sourcesSection">
            ${renderTable('topSources', 'Channels', Icons.ui.search, 'Channel', 'channel')}
        </div>

        <div id="referrersSection">
            ${renderTable(
                'topReferrers',
                'Referrers',
                Icons.ui.externalLink.replace('w-4 h-4 text-gray-400', 'w-5 h-5 text-purple-500'),
                'Source',
                'referrer'
            )}
        </div>

        <div id="countriesSection">
            ${renderTable('topCountries', 'Countries', Icons.ui.globe, 'Country', 'country')}
        </div>

        <div id="eventsSection">
            ${renderTable('topEvents', 'Custom Events', Icons.ui.bolt.replace('w-5 h-5', 'w-5 h-5 text-amber-500'), 'Event', 'event')}
        </div>

        <div id="deviceCategorySection">
            ${renderTable('topDevices', 'Devices', Icons.device.desktop, 'Device', 'device')}
        </div>

        <div id="devicesSection" class="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            <div>
                ${renderTable('topOS', 'Operating Systems', Icons.ui.os, 'OS', 'os')}
            </div>

            <div>
                ${renderTable('topBrowsers', 'Browsers', Icons.ui.browser, 'Browser', 'browser')}
            </div>
        </div>
    </div>
`;

const renderFooter = (year: number, appTitle: string, authorName: string) => {
    const currentYear = new Date().getFullYear();
    const yearDisplay = year >= currentYear ? `${year}` : `${year}-${currentYear}`;
    return `
    <footer class="mt-auto py-6 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400 transition-colors">
        <p>&copy; <span id="footerYear">${yearDisplay}</span> <a href="https://github.com/masterhulab/MHAnalytics" target="_blank" rel="noopener noreferrer" class="hover:text-indigo-500 transition-colors font-medium">${appTitle}</a>. Powered by <a href="https://github.com/masterhulab" target="_blank" rel="noopener noreferrer" class="hover:text-indigo-500 transition-colors font-medium">${authorName}</a>.</p>
    </footer>
    `;
};

const renderGlobalNoData = () => `
    <div id="globalNoData" class="hidden flex flex-col items-center justify-center py-16 sm:py-20 text-center">
        <div class="w-24 h-24 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-6 animate-float">
            ${Icons.ui.empty}
        </div>
        <h2 class="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white mb-4" data-i18n="welcomeTitle">Welcome to Analytics</h2>
        <p class="text-base sm:text-lg text-gray-500 dark:text-gray-400 max-w-lg mx-auto mb-8" data-i18n="welcomeDesc">No data available yet. Add the tracking code to your website to get started.</p>
        <div class="bg-white/90 dark:bg-slate-950/90 rounded-2xl max-w-2xl w-full shadow-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden">
            <div class="flex items-center justify-between px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
                <span class="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">HTML Snippet</span>
                <button id="copyScriptBtn" type="button" class="bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 px-3 py-1 rounded-lg text-xs font-semibold transition-colors" data-i18n="copyScript">Copy Script</button>
            </div>
            <code class="font-mono text-xs sm:text-sm text-slate-800 dark:text-slate-200 block text-left overflow-x-auto p-4 whitespace-nowrap">&lt;script defer src="<span id="scriptOrigin">...</span>/tracker.js" data-endpoint="<span id="scriptEndpointOrigin">...</span>/api/event"&gt;&lt;/script&gt;</code>
        </div>
    </div>
`;

export const getDashboardHtml = (props: DashboardProps) => `
<!DOCTYPE html>
<html lang="en" class="antialiased">
    ${renderHead(props.appTitle, props.faviconSvg)}
    <body class="min-h-screen mesh-bg transition-colors duration-300 text-gray-900 dark:text-white">
        ${renderOverlays()}

        <div class="min-h-screen flex flex-col">
            ${renderNavbar(props.appTitle, props.authorName)}

            <main class="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-5 md:pt-6 pb-10 fade-in-up">
                ${renderSecurityToast(!!props.requireAuth)}
                ${renderGlobalNoData()}

                <div id="dashboardContent" class="hidden space-y-6 transition-opacity duration-200">
                    ${renderStatsCards()}
                    ${renderCharts()}
                    ${renderDataGrid()}
                </div>
            </main>

            ${renderFooter(props.startYear || 2026, props.appTitle, props.authorName)}
        </div>

        ${getDashboardJs(props.appTitle, props.startYear || 2026, props.authorName, !!props.requireAuth)}
        <script>
            window.__ANALYTICS_SETTINGS__ = ${JSON.stringify(props.settings || {}).replace(/</g, '\\u003c')};
            (function() {
                const s = window.__ANALYTICS_SETTINGS__;
                const isOff = function(v) { return v === 'false' || v === false; };
                if (isOff(s.showChart)) document.getElementById('chartSection')?.classList.add('hidden');
                if (isOff(s.showPages)) document.getElementById('pagesSection')?.classList.add('hidden');
                if (isOff(s.showReferrers)) document.getElementById('referrersSection')?.classList.add('hidden');
                if (isOff(s.showCountries)) document.getElementById('countriesSection')?.classList.add('hidden');
                if (isOff(s.showSources)) document.getElementById('sourcesSection')?.classList.add('hidden');
                if (isOff(s.showDevices)) document.getElementById('deviceCategorySection')?.classList.add('hidden');
                if (isOff(s.showEvents)) document.getElementById('eventsSection')?.classList.add('hidden');
                if (isOff(s.showOS) && isOff(s.showBrowsers)) {
                    document.getElementById('devicesSection')?.classList.add('hidden');
                } else {
                    const devSec = document.getElementById('devicesSection');
                    if (devSec) {
                        if (isOff(s.showOS)) devSec.children[0]?.classList.add('hidden');
                        if (isOff(s.showBrowsers)) devSec.children[devSec.children.length - 1]?.classList.add('hidden');
                        const visibleCount = Array.from(devSec.children).filter(function(c) { return !c.classList.contains('hidden'); }).length;
                        if (visibleCount === 1) devSec.classList.replace('md:grid-cols-2', 'md:grid-cols-1');
                    }
                }
            })();
        </script>
    </body>
</html>
`;
