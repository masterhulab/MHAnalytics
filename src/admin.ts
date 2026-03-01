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
        <div class="flex justify-between items-center h-14 gap-3">
            <div class="flex items-center gap-3 min-w-0">
                <div class="w-9 h-9 sm:w-10 sm:h-10 flex-shrink-0 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                    ${Icons.ui.logo}
                </div>
                <div class="min-w-0">
                    <h1 class="text-lg sm:text-xl font-bold tracking-tight truncate" data-i18n="adminTitle">Admin Panel</h1>
                    <p class="text-[10px] text-[var(--text-muted)] uppercase tracking-widest font-semibold opacity-80 truncate">${appTitle}</p>
                </div>
            </div>
            <div class="flex items-center gap-2 sm:gap-3">
                <button type="button" onclick="toggleAdminTheme()" id="adminThemeToggle" class="p-2 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-all" aria-label="Toggle color theme">
                    ${Icons.ui.moon.replace('<svg', '<svg id="admin-moon"')}
                    ${Icons.ui.sun.replace('<svg', '<svg id="admin-sun"')}
                </button>
                <button type="button" onclick="toggleLang()" id="langToggle" class="text-[13px] font-semibold px-3.5 py-2 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-all" aria-label="Switch language">
                    EN
                </button>
                <a href="/" class="text-[13px] font-bold px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/20 active:scale-95 transition-all flex items-center gap-2">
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

                    <div class="space-y-10">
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
                                    <div class="list-item-vertical">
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
                                    <div class="list-item">
                                        <label for="tzOffsetInput" class="label-text" data-i18n="tzOffset">Timezone Offset (Hours)</label>
                                        <div class="input-container max-w-[120px]">
                                            <input id="tzOffsetInput" type="number" min="-12" max="14" name="tzOffset" class="input-field text-center" placeholder="8">
                                        </div>
                                    </div>
                                    <div class="list-item-vertical border-b-0">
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
                                <div class="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--border-separator)]">
                                    <div class="list-group">
                                        <div class="switch-item">
                                            <span class="label-text" data-i18n="showChart">Show Traffic Chart</span>
                                            <label class="switch"><input type="checkbox" name="showChart" aria-label="Show Traffic Chart"><span class="slider"></span></label>
                                        </div>
                                        <div class="switch-item">
                                            <span class="label-text" data-i18n="showPages">Show Top Pages</span>
                                            <label class="switch"><input type="checkbox" name="showPages" aria-label="Show Top Pages"><span class="slider"></span></label>
                                        </div>
                                        <div class="switch-item">
                                            <span class="label-text" data-i18n="showReferrers">Show Referrers</span>
                                            <label class="switch"><input type="checkbox" name="showReferrers" aria-label="Show Referrers"><span class="slider"></span></label>
                                        </div>
                                        <div class="switch-item">
                                            <span class="label-text" data-i18n="showSources">Show Channel Analysis</span>
                                            <label class="switch"><input type="checkbox" name="showSources" aria-label="Show Channel Analysis"><span class="slider"></span></label>
                                        </div>
                                    </div>
                                    <div class="list-group">
                                        <div class="switch-item">
                                            <span class="label-text" data-i18n="showCountries">Show Countries</span>
                                            <label class="switch"><input type="checkbox" name="showCountries" aria-label="Show Countries"><span class="slider"></span></label>
                                        </div>
                                        <div class="switch-item">
                                            <span class="label-text" data-i18n="showOS">Show OS Distribution</span>
                                            <label class="switch"><input type="checkbox" name="showOS" aria-label="Show OS Distribution"><span class="slider"></span></label>
                                        </div>
                                        <div class="switch-item">
                                            <span class="label-text" data-i18n="showBrowsers">Show Browser Distribution</span>
                                            <label class="switch"><input type="checkbox" name="showBrowsers" aria-label="Show Browser Distribution"><span class="slider"></span></label>
                                        </div>
                                        <div class="switch-item">
                                            <span class="label-text" data-i18n="showDevices">Show Device Category</span>
                                            <label class="switch"><input type="checkbox" name="showDevices" aria-label="Show Device Category"><span class="slider"></span></label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section id="tracking">
                            <h3 class="section-title" data-i18n="filterRules">Filter Rules</h3>
                            <div class="admin-card">
                                <div class="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--border-separator)]">
                                    <div class="list-item-vertical border-b-0">
                                        <label for="ignoreIpsInput" class="label-text mb-2" data-i18n="ignoreIps">Ignore IPs</label>
                                        <div class="input-container">
                                            <textarea id="ignoreIpsInput" name="ignoreIps" class="input-field h-24 resize-none py-1" placeholder="127.0.0.1, 1.2.3.4"></textarea>
                                        </div>
                                    </div>
                                    <div class="list-item-vertical border-b-0">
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
                                            <p class="text-[12px] text-[var(--text-muted)] mt-1 leading-relaxed" data-i18n="cleanOldDesc">Clean records older than 180 days</p>
                                        </div>
                                        <div>
                                            <button type="button" onclick="cleanOldData(this)" class="btn-secondary whitespace-nowrap">
                                                ${Icons.ui.filter}
                                                <span data-i18n="clean180d">Clean 180d+</span>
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

                <div class="h-20"></div>

                <div class="lg:hidden fixed bottom-6 left-0 right-0 flex justify-center z-50 px-4 pointer-events-none">
                    <div class="glass-fab pointer-events-auto">
                        <button type="button" id="mobileSaveBtn" onclick="saveAllSettings()" class="btn-primary">
                            <span class="flex items-center justify-center">${Icons.ui.save}</span>
                            <span data-i18n="saveAll" class="text-[14px]">Save Changes</span>
                        </button>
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
