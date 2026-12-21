import { Icons } from './icons';

export const tailwindConfig = `
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
                    animation: {
                        'float': 'float 6s ease-in-out infinite',
                        'fade-in': 'fadeIn 0.5s ease-out forwards',
                        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                    },
                    keyframes: {
                        float: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-5px)' } },
                        fadeIn: { '0%': { opacity: '0', transform: 'translateY(10px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } }
                    }
                }
            }
        }
    </script>
`;

const clientIcons = {
    os: Icons.os,
    browser: Icons.browser,
    device: Icons.device,
    ui: {
        check: Icons.ui.check,
        externalLink: Icons.ui.externalLink,
        globe: Icons.ui.globe,
        search: Icons.ui.search,
        social: Icons.ui.social,
        direct: Icons.ui.direct,
        referral: Icons.ui.referral,
        bolt: Icons.ui.bolt.replace('w-5 h-5', 'w-4 h-4 text-amber-500'),
    },
};

const safeJsStr = (v: string) => JSON.stringify(v).replace(/</g, '\\u003c');

export const getDashboardJs = (
    appTitle: string,
    startYear: number,
    authorName: string,
    requireAuth: boolean = false
) => `
    <script>
        const translations = {
            en: {
                pageViews: 'Page Views',
                uniqueVisitors: 'Unique Visitors',
                bounceRate: 'Bounce Rate',
                avgDuration: 'Avg. Duration',
                avgDurationSub: 'Avg. time per visit',
                trends: 'Trends',
                topPages: 'Top Pages',
                topReferrers: 'Referrers',
                topSources: 'Channels',
                topCountries: 'Top Countries',
                topOS: 'Operating Systems',
                topBrowser: 'Browsers',
                topDevices: 'Devices',
                topEvents: 'Custom Events',
                url: 'URL',
                views: 'Views',
                referrer: 'Source',
                channel: 'Channel',
                device: 'Device',
                country: 'Country',
                os: 'OS',
                browser: 'Browser',
                event: 'Event',
                noData: 'No Data Available',
                unknown: 'Direct / Unknown',
                chartLabel: 'Views',
                chartLabelUv: 'Visitors',
                today: 'Today',
                online: 'Online',
                loading: 'Loading',
                footer: ${safeJsStr(`Copyright © ${startYear} ${authorName}`)},
                allDomains: 'All Domains',
                enterKey: 'Enter Access Key',
                enterKeyDesc: 'Authenticate with your configured API key to view analytics.',
                invalidKey: 'Invalid access key. Please try again.',
                authKeyHint: 'Configured via <a href="/admin" class="text-indigo-500 hover:underline font-medium">/admin</a> or Cloudflare <code>API_KEY</code> env var.',
                unlock: 'Unlock',
                exportNeedKey: 'Configure an API Key in /admin before exporting data',
                singlePageSessions: 'Single Page Visits',
                welcomeTitle: ${safeJsStr(`Welcome to ${appTitle}`)},
                welcomeDesc: 'No data available yet. Add tracking code to start.',
                copyScript: 'Copy Script',
                scriptCopied: 'Copied!',
                copy: 'Copy',
                close: 'Close',
                trackingCode: 'Tracking Code',
                trackingCodeDesc: 'Paste into your site to start collecting privacy-friendly analytics.',
                basicScript: 'Basic Script',
                customEventSnippet: 'Custom Event',
                publicBadgeSnippet: 'Public Counter Badge',
                pagesPerVisit: 'Pages / Visit',
                vsPrev: 'vs previous period',
                configNeeded: 'Security Alert',
                configNeededDesc: 'API Key is not configured. Your dashboard is currently <strong>publicly accessible</strong>.',
                configureNow: 'Configure',
                dismiss: 'Dismiss',
                exportCsv: 'Export CSV',
                exportJson: 'Export JSON',
                exportReport: 'Export',
                exportSuccess: 'Report exported',
                exportFailed: 'Export failed',
                autoRefreshOn: 'Auto-refreshing (30s)',
                autoRefreshOff: 'Refresh',
                '24h': 'Last 24h',
                '7d': 'Last 7 Days',
                '30d': 'Last 30 Days',
                '3m': 'Last 3 Months',
                '6m': 'Last 6 Months',
                '1y': 'Last 1 Year',
                'all': 'All Time',
                navTitle: ${safeJsStr(appTitle)},
                settings: 'Settings'
            },
            zh: {
                pageViews: '浏览量 (PV)',
                uniqueVisitors: '访客数 (UV)',
                bounceRate: '跳出率',
                avgDuration: '平均停留',
                avgDurationSub: '单次访问均值',
                trends: '流量趋势',
                topPages: '热门页面',
                topReferrers: '来源分析',
                topSources: '渠道分析',
                topCountries: '地区分布',
                topOS: '操作系统',
                topBrowser: '浏览器',
                topDevices: '设备分类',
                topEvents: '自定义事件',
                url: '页面地址',
                views: '浏览次数',
                referrer: '来源',
                channel: '渠道',
                device: '设备',
                country: '国家/地区',
                os: '系统',
                browser: '软件',
                event: '事件',
                noData: '暂无数据',
                unknown: '直接访问 / 未知',
                chartLabel: '浏览量',
                chartLabelUv: '访客数',
                today: '今日',
                online: '人在线',
                loading: '加载中',
                footer: ${safeJsStr(`Copyright © ${startYear} ${authorName}`)},
                allDomains: '全部域名',
                enterKey: '请输入访问密钥',
                enterKeyDesc: '输入已配置的 API Key 以解锁统计数据。',
                invalidKey: '访问密钥错误，请重试。',
                authKeyHint: '可在 <a href="/admin" class="text-indigo-500 hover:underline font-medium">管理后台 (/admin)</a> 或 Cloudflare 环境变量 <code>API_KEY</code> 中配置。',
                unlock: '解锁',
                exportNeedKey: '请先在管理后台 (/admin) 配置 API Key 后再导出报表',
                singlePageSessions: '单页访问占比',
                welcomeTitle: ${safeJsStr(`欢迎使用 ${appTitle}`)},
                welcomeDesc: '暂无数据，请将统计脚本接入网站以开始采集。',
                copyScript: '复制脚本',
                scriptCopied: '已复制！',
                copy: '复制',
                close: '关闭',
                trackingCode: '接入代码',
                trackingCodeDesc: '将脚本添加到网站中即可开始隐私友好的访问统计。',
                basicScript: '基础统计脚本',
                customEventSnippet: '自定义事件上报',
                publicBadgeSnippet: '公开统计徽章',
                pagesPerVisit: '人均浏览页数',
                vsPrev: '环比上一周期',
                configNeeded: '安全提醒',
                configNeededDesc: 'API Key 未配置。您的仪表盘当前处于 <strong>公开访问</strong> 状态。',
                configureNow: '立即配置',
                dismiss: '忽略',
                exportCsv: '导出 CSV',
                exportJson: '导出 JSON',
                exportReport: '导出报表',
                exportSuccess: '报表已导出',
                exportFailed: '导出失败',
                autoRefreshOn: '自动刷新中（30秒）',
                autoRefreshOff: '刷新',
                '24h': '最近 24 小时',
                '7d': '最近 7 天',
                '30d': '最近 30 天',
                '3m': '最近 3 个月',
                '6m': '最近 6 个月',
                '1y': '最近 1 年',
                'all': '所有时间',
                navTitle: ${safeJsStr(appTitle)},
                settings: '设置'
            }
        };

        const safeLocalStorage = {
            getItem: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
            setItem: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
            removeItem: (k) => { try { localStorage.removeItem(k); } catch {} }
        };

        const REQUIRE_AUTH = ${requireAuth ? 'true' : 'false'};
        const Icons = ${JSON.stringify(clientIcons)};
        let toastTimer = null;
        const dropdownTimers = new WeakMap();
        const animFrames = new Map();

        const state = {
            lang: 'en',
            chartInstance: null,
            lastData: null,
            autoRefreshTimer: null,
            hasLoadedOnce: false,
            submittingAuth: false,
            abortController: null
        };

        function showDashToast(msg, isError) {
            const toast = document.getElementById('dashToast');
            const body = document.getElementById('dashToastBody');
            if (!toast || !body) return;
            body.textContent = msg;
            body.className = isError
                ? 'px-5 py-2.5 rounded-full shadow-xl bg-rose-600 text-white text-xs font-semibold backdrop-blur-md flex items-center gap-2'
                : 'px-5 py-2.5 rounded-full shadow-xl bg-gray-900/90 dark:bg-white/95 text-white dark:text-gray-900 text-xs font-semibold backdrop-blur-md flex items-center gap-2 border border-white/10 dark:border-black/10';
            toast.classList.add('show');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
        }

        function init() {
            const storedLang = safeLocalStorage.getItem('mh_lang');
            state.lang = storedLang || ((navigator.language || '').startsWith('zh') ? 'zh' : 'en');
            updateLangUI();

            const currentYear = new Date().getFullYear();
            const yearStr = currentYear > ${startYear} ? \`${startYear}-\${currentYear}\` : '${startYear}';
            const footerEl = document.getElementById('footerYear');
            if (footerEl) footerEl.textContent = yearStr;

            const storedTheme = safeLocalStorage.getItem('theme');
            if (storedTheme === 'dark' || (!storedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                document.documentElement.classList.add('dark');
            }

            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.get('auth') === '1') {
                showAuthModal();
                window.history.replaceState({}, document.title, window.location.pathname);
            }

            setupEventListeners();

            const toast = document.getElementById('securityToast');
            const dismissBtn = document.getElementById('dismissToastBtn');

            if (toast) {
                if (safeLocalStorage.getItem('mh_security_dismissed') === 'true') {
                    toast.remove();
                } else if (dismissBtn) {
                    dismissBtn.onclick = () => {
                        toast.remove();
                        safeLocalStorage.setItem('mh_security_dismissed', 'true');
                    };
                }
            }

            loadData(true);
        }

        async function loadData(showLoading = true) {
            const overlay = document.getElementById('loadingOverlay');
            const content = document.getElementById('dashboardContent');
            if (showLoading && !state.hasLoadedOnce) {
                overlay.classList.remove('hidden');
            } else if (showLoading && content) {
                content.classList.add('opacity-60');
            }

            const refreshIcon = document.querySelector('#refreshToggle svg');
            if (refreshIcon) refreshIcon.classList.add('animate-spin');

            const range = document.getElementById('timeRange').value;
            const domain = document.getElementById('domainFilter').value;
            const apiKey = safeLocalStorage.getItem('mh_api_key');

            const params = new URLSearchParams({ range, _t: Date.now() });
            if (domain) params.append('domain', domain);

            if (state.abortController) {
                state.abortController.abort();
            }
            const controller = new AbortController();
            state.abortController = controller;

            try {
                const headers = apiKey ? { 'Authorization': 'Bearer ' + apiKey } : {};
                const res = await fetch('/api/stats?' + params.toString(), {
                    headers,
                    signal: controller.signal
                });

                if (res.status === 401) {
                    safeLocalStorage.removeItem('mh_api_key');
                    showAuthModal(state.submittingAuth, false);
                    state.submittingAuth = false;
                    return;
                }
                state.submittingAuth = false;

                if (res.status === 500) {
                    const text = await res.text();
                    if (text.includes('D1') || text.includes('SQLITE_ERROR')) {
                        document.getElementById('dbErrorOverlay').classList.add('show');
                        return;
                    }
                    throw new Error('Server error');
                }

                const data = await res.json();
                state.lastData = data;
                state.hasLoadedOnce = true;
                document.getElementById('authModal').classList.add('hidden');
                document.getElementById('authError')?.classList.add('hidden');
                renderDashboard(data);
            } catch (e) {
                if (e && e.name === 'AbortError') return;
                console.error('Load Error:', e);
                showDashToast(state.lang === 'zh' ? '加载数据失败' : 'Failed to load stats', true);
            } finally {
                if (state.abortController === controller) {
                    state.abortController = null;
                    overlay.classList.add('hidden');
                    if (content) content.classList.remove('opacity-60');
                    if (refreshIcon) setTimeout(() => refreshIcon.classList.remove('animate-spin'), 400);
                }
            }
        }

        function formatDuration(seconds) {
            const s = Math.round(Number(seconds) || 0);
            if (s <= 0) return '--';
            if (s < 60) return s + 's';
            const m = Math.floor(s / 60);
            const rem = s % 60;
            if (m < 60) return rem > 0 ? m + 'm ' + rem + 's' : m + 'm';
            const h = Math.floor(m / 60);
            const remM = m % 60;
            return remM > 0 ? h + 'h ' + remM + 'm' : h + 'h';
        }

        function renderDeltaBadge(elId, current, prev, invertColor = false) {
            const el = document.getElementById(elId);
            if (!el) return;
            if (prev === null || prev === undefined) {
                el.classList.add('hidden');
                el.textContent = '';
                return;
            }
            const curVal = Number(current) || 0;
            const prevVal = Number(prev) || 0;
            let text = '0%';
            let tone = 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400';
            if (prevVal === 0) {
                if (curVal > 0) {
                    text = state.lang === 'zh' ? '新增' : 'New';
                    tone = 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400';
                } else {
                    el.classList.add('hidden');
                    return;
                }
            } else {
                const pct = Math.round(((curVal - prevVal) / prevVal) * 100);
                if (pct === 0) {
                    text = '0%';
                } else {
                    text = (pct > 0 ? '+' : '') + pct + '%';
                    const isGood = invertColor ? pct < 0 : pct > 0;
                    tone = isGood
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400'
                        : 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400';
                }
            }
            el.className = 'text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums whitespace-nowrap ' + tone;
            el.textContent = text;
            el.title = translations[state.lang].vsPrev;
        }

        function renderDashboard(data) {
            updateDomainList(data.domains);

            const isGlobalEmpty = data.summary.pv === 0 &&
                document.getElementById('timeRange').value === 'all' &&
                !document.getElementById('domainFilter').value;
            const content = document.getElementById('dashboardContent');
            const noData = document.getElementById('globalNoData');

            if (isGlobalEmpty) {
                content.classList.add('hidden');
                noData.classList.remove('hidden');
                const origin = window.location.origin;
                const originEl = document.getElementById('scriptOrigin');
                if (originEl) originEl.textContent = origin;
                const endpointEl = document.getElementById('scriptEndpointOrigin');
                if (endpointEl) endpointEl.textContent = origin;
                return;
            }

            content.classList.remove('hidden');
            noData.classList.add('hidden');

            animateValue('totalPv', data.summary.pv);
            animateValue('totalUv', data.summary.uv);
            animateValue('realtimeCount', data.summary.realtime || 0);
            document.getElementById('todayPv').textContent = (data.summary.todayPv || 0).toLocaleString();
            document.getElementById('todayUv').textContent = (data.summary.todayUv || 0).toLocaleString();
            document.getElementById('bounceRate').textContent = data.summary.bounceRate + '%';
            const ppvEl = document.getElementById('pagesPerVisit');
            if (ppvEl) {
                ppvEl.textContent = data.summary.uv > 0 ? (data.summary.pv / data.summary.uv).toFixed(1) : '--';
            }
            const avgEl = document.getElementById('avgDuration');
            if (avgEl) avgEl.textContent = formatDuration(data.summary.avgDuration);

            renderDeltaBadge('pvDelta', data.summary.pv, data.summary.prevPv, false);
            renderDeltaBadge('uvDelta', data.summary.uv, data.summary.prevUv, false);
            renderDeltaBadge('bounceDelta', data.summary.bounceRate, data.summary.prevBounceRate, true);
            renderDeltaBadge('durationDelta', data.summary.avgDuration, data.summary.prevAvgDuration, false);

            renderChart(data.chartData);

            renderTable('topPages-list', data.topPages, ['key', 'count'], 'link', '3');
            renderTable('topSources-list', data.topSources, ['key', 'count'], 'source', '3');
            renderTable('topReferrers-list', data.topReferrers, ['key', 'count'], null, '3');
            renderTable('topCountries-list', data.topCountries, ['key', 'count'], 'country', '3');
            renderTable('topEvents-list', data.topEvents || [], ['key', 'count'], 'event', '3');
            renderTable('topDevices-list', data.topDevices, ['key', 'count'], 'device', '3');
            renderTable('topOS-list', data.topOS, ['key', 'count'], 'os', '3');
            renderTable('topBrowsers-list', data.topBrowsers, ['key', 'count'], 'browser', '3');
        }

        function renderChart(data) {
            const ctx = document.getElementById('visitsChart').getContext('2d');
            const isDark = document.documentElement.classList.contains('dark');
            const isEmpty = !data || data.length === 0;

            const noDataEl = document.getElementById('chartNoData');
            if (noDataEl) noDataEl.classList.toggle('hidden', !isEmpty);

            if (state.chartInstance) state.chartInstance.destroy();
            if (isEmpty) return;

            const gradientPV = ctx.createLinearGradient(0, 0, 0, 280);
            gradientPV.addColorStop(0, 'rgba(99, 102, 241, 0.22)');
            gradientPV.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

            const gradientUV = ctx.createLinearGradient(0, 0, 0, 280);
            gradientUV.addColorStop(0, 'rgba(20, 184, 166, 0.16)');
            gradientUV.addColorStop(1, 'rgba(20, 184, 166, 0.0)');

            state.chartInstance = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.map(d => d.time),
                    datasets: [
                        {
                            label: translations[state.lang].chartLabel || 'Views',
                            data: data.map(d => d.pv),
                            borderColor: '#6366f1',
                            backgroundColor: gradientPV,
                            borderWidth: 2,
                            fill: true,
                            tension: 0.32,
                            pointRadius: data.length > 35 ? 0 : 2.5,
                            pointHoverRadius: 5,
                            pointHoverBackgroundColor: '#6366f1',
                            pointHoverBorderColor: '#ffffff'
                        },
                        {
                            label: translations[state.lang].chartLabelUv || 'Visitors',
                            data: data.map(d => d.uv),
                            borderColor: '#14b8a6',
                            backgroundColor: gradientUV,
                            borderWidth: 2,
                            fill: true,
                            tension: 0.32,
                            pointRadius: data.length > 35 ? 0 : 2.5,
                            pointHoverRadius: 5,
                            pointHoverBackgroundColor: '#14b8a6',
                            pointHoverBorderColor: '#ffffff'
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: { mode: 'index', intersect: false },
                    plugins: {
                        legend: {
                            display: true,
                            align: 'end',
                            labels: {
                                color: isDark ? '#9ca3af' : '#4b5563',
                                usePointStyle: true,
                                pointStyle: 'circle',
                                boxWidth: 6,
                                boxHeight: 6,
                                padding: 16,
                                font: { family: "'Inter', sans-serif", size: 12, weight: '600' }
                            }
                        },
                        tooltip: {
                            backgroundColor: isDark ? 'rgba(17, 24, 39, 0.94)' : 'rgba(255, 255, 255, 0.96)',
                            titleColor: isDark ? '#f3f4f6' : '#111827',
                            bodyColor: isDark ? '#d1d5db' : '#4b5563',
                            borderColor: isDark ? '#374151' : '#e5e7eb',
                            borderWidth: 1,
                            padding: 12,
                            cornerRadius: 12,
                            displayColors: true,
                            callbacks: {
                                label: function(context) {
                                    return context.dataset.label + ': ' + (context.parsed.y || 0).toLocaleString();
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: { display: false, drawBorder: false },
                            ticks: {
                                color: isDark ? '#9ca3af' : '#6b7280',
                                maxTicksLimit: 8,
                                font: { family: "'Inter', sans-serif", size: 11 }
                            }
                        },
                        y: {
                            type: 'linear',
                            display: true,
                            position: 'left',
                            beginAtZero: true,
                            grid: {
                                color: isDark ? 'rgba(55, 65, 81, 0.45)' : 'rgba(229, 231, 235, 0.7)',
                                borderDash: [4, 4],
                                drawBorder: false
                            },
                            ticks: {
                                color: isDark ? '#9ca3af' : '#6b7280',
                                precision: 0,
                                maxTicksLimit: 5,
                                font: { family: "'Inter', sans-serif", size: 11 }
                            }
                        }
                    }
                }
            });
        }

        function renderTable(id, data, cols, type, colsSize) {
            const el = document.getElementById(id);
            if (!el) return;
            if (!data || data.length === 0) {
                el.innerHTML = '<div class="py-8 text-center text-slate-500 dark:text-slate-400 text-sm">' + translations[state.lang].noData + '</div>';
                return;
            }

            const max = Math.max(...data.map(d => d[cols[1]]));
            const total = data.reduce((acc, d) => acc + (d[cols[1]] || 0), 0);
            const gridCols = colsSize === '2'
                ? 'grid-cols-[2.75rem_minmax(0,1fr)_6.5rem]'
                : 'grid-cols-[2.75rem_minmax(0,1fr)_7.5rem]';

            el.innerHTML = data.map((row, i) => {
                const val = row[cols[1]];
                const barPct = max > 0 ? ((val / max) * 100).toFixed(1) : '0';
                const sharePct = total > 0 ? Math.round((val / total) * 100) : 0;
                const key = row[cols[0]] || translations[state.lang].unknown;
                let displayKey = escapeHtml(key);
                let icon = '';

                if (type === 'country') {
                    icon = getFlagEmoji(key);
                    displayKey = escapeHtml(formatCountryName(key));
                } else if (type === 'os') icon = getOSIcon(key);
                else if (type === 'browser') icon = getBrowserIcon(key);
                else if (type === 'device') icon = getDeviceIcon(key);
                else if (type === 'source') icon = getSourceIcon(key);
                else if (type === 'event') icon = Icons.ui.bolt;
                else if (type === 'link') {
                    if (key.startsWith('http')) {
                        const filteredDomain = document.getElementById('domainFilter')?.value;
                        let label = key;
                        let hostBadge = '';
                        try {
                            const parsed = new URL(key);
                            label = (parsed.pathname || '/') + parsed.search;
                            if (!filteredDomain) {
                                hostBadge = '<span class="ml-1.5 text-[10px] font-medium px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 flex-shrink-0">' + escapeHtml(parsed.hostname) + '</span>';
                            }
                        } catch {}
                        displayKey = '<a href="' + escapeHtml(key) + '" target="_blank" rel="noopener noreferrer" class="hover:text-indigo-500 hover:underline truncate">' + escapeHtml(label) + '</a>' + hostBadge;
                        icon = Icons.ui.externalLink;
                    }
                }

                const shareHtml = colsSize === '3'
                    ? '<span class="ml-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">' + sharePct + '%</span>'
                    : '';

                return '<div class="data-row grid ' + gridCols + ' items-center hover:bg-indigo-50/40 dark:hover:bg-white/[0.03] border-b border-slate-100 dark:border-slate-800/60">' +
                       '<div class="py-2.5 px-3 text-center text-slate-500 dark:text-slate-400 font-mono text-xs tabular-nums">' + (i + 1) + '</div>' +
                       '<div class="py-2.5 px-2 relative h-full flex items-center overflow-hidden" title="' + escapeHtml(key) + '">' +
                           '<div class="bar-bg" style="width: ' + barPct + '%"></div>' +
                           '<div class="relative z-10 flex items-center w-full min-w-0 gap-2">' +
                               (icon ? '<span class="flex-shrink-0 flex items-center">' + icon + '</span>' : '') +
                               '<span class="truncate flex items-center text-xs sm:text-sm font-medium text-gray-800 dark:text-gray-100 min-w-0">' + displayKey + '</span>' +
                           '</div>' +
                       '</div>' +
                       '<div class="py-2.5 px-3 text-right text-xs sm:text-sm font-semibold font-mono tabular-nums text-gray-700 dark:text-gray-200">' + val.toLocaleString() + shareHtml + '</div>' +
                       '</div>';
            }).join('');
        }

        function escapeHtml(unsafe) {
            if (typeof unsafe !== 'string') return String(unsafe ?? '');
            return unsafe
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }

        const regionFormatters = {};
        function formatCountryName(code) {
            if (!code || code.length !== 2 || code === 'XX') return translations[state.lang].unknown;
            const locale = state.lang === 'zh' ? 'zh-Hans' : 'en';
            try {
                if (!regionFormatters[locale] && typeof Intl !== 'undefined' && Intl.DisplayNames) {
                    regionFormatters[locale] = new Intl.DisplayNames([locale], { type: 'region' });
                }
                const name = regionFormatters[locale]?.of(code.toUpperCase());
                if (name && name !== code.toUpperCase()) return name + ' (' + code.toUpperCase() + ')';
            } catch {}
            return code.toUpperCase();
        }

        function getFlagEmoji(code) {
            if (!code || code.length !== 2 || code === 'XX') return Icons.ui.globe;
            return '<span class="fi fi-' + escapeHtml(code.toLowerCase()) + ' rounded-sm shadow-sm"></span>';
        }

        function getOSIcon(os) {
            os = (os || '').toLowerCase();
            if (os.includes('win')) return Icons.os.win;
            if (/mac|ios/.test(os)) return Icons.os.mac;
            if (/android/.test(os)) return Icons.os.android;
            if (/ubuntu/.test(os)) return Icons.os.ubuntu;
            if (/linux/.test(os)) return Icons.os.linux;
            return Icons.os.other;
        }

        function getBrowserIcon(b) {
            b = (b || '').toLowerCase();
            if (/chrome|chromium/.test(b)) return Icons.browser.chrome;
            if (/firefox/.test(b)) return Icons.browser.firefox;
            if (/safari/.test(b)) return Icons.browser.safari;
            if (/edge/.test(b)) return Icons.browser.edge;
            if (/opera/.test(b)) return Icons.browser.opera;
            return Icons.browser.other;
        }

        function getDeviceIcon(d) {
            d = (d || '').toLowerCase();
            if (d === 'mobile') return Icons.device.mobile;
            if (d === 'tablet') return Icons.device.tablet;
            return Icons.device.desktop;
        }

        function getSourceIcon(s) {
            s = (s || '').toLowerCase();
            if (/google|bing|baidu|duckduckgo|sogou|360|yahoo|yandex/i.test(s)) return Icons.ui.search;
            if (/github|twitter|\\bx\\.com\\b|twitter\\s*[/]\\s*x|reddit|v2ex|zhihu|facebook|linkedin|youtube|bilibili|weibo/i.test(s)) return Icons.ui.social;
            if (/direct/i.test(s)) return Icons.ui.direct;
            return Icons.ui.referral;
        }

        function animateValue(id, end) {
            const el = document.getElementById(id);
            if (!el) return;
            const prevRaf = animFrames.get(id);
            if (prevRaf) cancelAnimationFrame(prevRaf);
            const start = parseInt(el.getAttribute('data-value') || '0', 10) || 0;
            if (start === end) {
                el.textContent = end.toLocaleString();
                return;
            }

            el.setAttribute('data-value', String(end));
            const duration = 650;
            const startTime = performance.now();

            const rafId = requestAnimationFrame(function animate(time) {
                let progress = (time - startTime) / duration;
                if (progress > 1) progress = 1;
                const val = Math.floor(start + (end - start) * (1 - Math.pow(1 - progress, 4)));
                el.textContent = val.toLocaleString();
                if (progress < 1) {
                    animFrames.set(id, requestAnimationFrame(animate));
                } else {
                    animFrames.delete(id);
                }
            });
            animFrames.set(id, rafId);
        }

        function updateLangUI(rerenderData = true) {
            document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
            document.getElementById('langToggle').textContent = state.lang === 'en' ? 'EN' : '中';
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (translations[state.lang][key]) {
                    if (el.children.length > 0 && el.tagName === 'BUTTON') {
                        const span = el.querySelector('span');
                        if (span) span.innerHTML = translations[state.lang][key];
                    } else {
                        el.innerHTML = translations[state.lang][key];
                    }
                }
            });
            const exportBtn = document.getElementById('exportBtn');
            if (exportBtn) exportBtn.title = translations[state.lang].exportReport;
            const snippetBtn = document.getElementById('snippetBtn');
            if (snippetBtn) snippetBtn.title = translations[state.lang].trackingCode;
            const refreshBtn = document.getElementById('refreshToggle');
            if (refreshBtn) {
                refreshBtn.title = state.autoRefreshTimer
                    ? translations[state.lang].autoRefreshOn
                    : translations[state.lang].autoRefreshOff;
            }
            if (rerenderData && state.lastData) renderDashboard(state.lastData);
        }

        function showAuthModal(withError = false, dismissible = false) {
            const modal = document.getElementById('authModal');
            const errEl = document.getElementById('authError');
            const closeBtn = document.getElementById('authCloseBtn');
            modal.classList.remove('hidden');
            if (errEl) errEl.classList.toggle('hidden', !withError);
            if (closeBtn) closeBtn.classList.toggle('hidden', !dismissible);
            const input = document.getElementById('authKey');
            if (input) setTimeout(() => { input.focus(); input.select(); }, 50);
        }

        function updateDomainList(domains) {
            const list = document.getElementById('domainListContent');
            const current = document.getElementById('domainFilter').value;

            list.innerHTML = '';

            const allBtn = document.createElement('button');
            allBtn.type = 'button';
            allBtn.setAttribute('role', 'option');
            allBtn.setAttribute('aria-selected', !current ? 'true' : 'false');
            allBtn.className = 'w-full text-left px-3 py-2 rounded-lg text-sm font-medium flex justify-between items-center ' + (!current ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-indigo-900/30');
            allBtn.innerHTML = '<span data-i18n="allDomains">' + translations[state.lang].allDomains + '</span>' + (!current ? Icons.ui.check : '');
            allBtn.onclick = () => selectDomain('');
            list.appendChild(allBtn);

            (domains || []).forEach(d => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.setAttribute('role', 'option');
                btn.setAttribute('aria-selected', current === d ? 'true' : 'false');
                btn.className = 'w-full text-left px-3 py-2 rounded-lg text-sm font-medium flex justify-between items-center ' + (current === d ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-indigo-900/30');
                btn.innerHTML = '<span class="truncate">' + escapeHtml(d) + '</span>' + (current === d ? Icons.ui.check : '');
                btn.onclick = () => selectDomain(d);
                list.appendChild(btn);
            });

            document.getElementById('domainFilterLabel').textContent = current || translations[state.lang].allDomains;
        }

        function closeMenu(menu) {
            if (!menu) return;
            const prevTimer = dropdownTimers.get(menu);
            if (prevTimer) {
                clearTimeout(prevTimer);
                dropdownTimers.delete(menu);
            }
            if (menu.classList.contains('hidden')) return;
            menu.classList.remove('opacity-100', 'scale-100');
            menu.classList.add('opacity-0', 'scale-95');
            const timer = setTimeout(() => {
                menu.classList.add('hidden');
                dropdownTimers.delete(menu);
            }, 180);
            dropdownTimers.set(menu, timer);
        }

        function closeAllDropdowns(exceptMenu = null) {
            document.querySelectorAll('[id$="Menu"]').forEach(menu => {
                if (menu !== exceptMenu) closeMenu(menu);
            });
            const domainMenu = document.getElementById('domainFilterMenu');
            const timeMenu = document.getElementById('timeRangeMenu');
            const exportMenu = document.getElementById('exportMenu');
            if (domainMenu !== exceptMenu) {
                document.getElementById('domainFilterBtn')?.setAttribute('aria-expanded', 'false');
                document.getElementById('domainFilterIcon')?.classList.remove('rotate-180');
            }
            if (timeMenu !== exceptMenu) {
                document.getElementById('timeRangeBtn')?.setAttribute('aria-expanded', 'false');
                document.getElementById('timeRangeIcon')?.classList.remove('rotate-180');
            }
            if (exportMenu !== exceptMenu) {
                document.getElementById('exportBtn')?.setAttribute('aria-expanded', 'false');
            }
        }

        function selectDomain(d) {
            document.getElementById('domainFilter').value = d;
            closeAllDropdowns();
            loadData(true);
        }

        function setupEventListeners() {
            const setupDropdown = (btnId, menuId, iconId) => {
                const btn = document.getElementById(btnId);
                const menu = document.getElementById(menuId);
                const icon = document.getElementById(iconId);
                if (!btn || !menu) return;

                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const prevTimer = dropdownTimers.get(menu);
                    const isOpening = menu.classList.contains('hidden') || !!prevTimer;
                    if (isOpening) {
                        closeAllDropdowns(menu);
                        if (prevTimer) {
                            clearTimeout(prevTimer);
                            dropdownTimers.delete(menu);
                        }
                        menu.classList.remove('hidden');
                        btn.setAttribute('aria-expanded', 'true');
                        if (icon) icon.classList.add('rotate-180');
                        requestAnimationFrame(() => {
                            menu.classList.remove('opacity-0', 'scale-95');
                            menu.classList.add('opacity-100', 'scale-100');
                        });
                    } else {
                        closeAllDropdowns();
                    }
                });
            };

            setupDropdown('domainFilterBtn', 'domainFilterMenu', 'domainFilterIcon');
            setupDropdown('timeRangeBtn', 'timeRangeMenu', 'timeRangeIcon');
            setupDropdown('exportBtn', 'exportMenu', null);

            document.addEventListener('click', () => closeAllDropdowns());
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    closeAllDropdowns();
                    document.getElementById('snippetModal')?.classList.add('hidden');
                    const closeBtn = document.getElementById('authCloseBtn');
                    if (closeBtn && !closeBtn.classList.contains('hidden')) {
                        document.getElementById('authModal')?.classList.add('hidden');
                    }
                }
            });

            document.getElementById('authCloseBtn')?.addEventListener('click', () => {
                document.getElementById('authModal')?.classList.add('hidden');
            });

            document.getElementById('navLogo')?.addEventListener('click', () => {
                document.getElementById('domainFilter').value = '';
                document.getElementById('timeRange').value = 'all';
                document.querySelectorAll('.time-option').forEach(o => {
                    const isAll = o.getAttribute('data-value') === 'all';
                    o.setAttribute('aria-selected', isAll ? 'true' : 'false');
                    o.classList.toggle('selected', isAll);
                    o.classList.toggle('bg-indigo-50', isAll);
                    o.classList.toggle('text-indigo-600', isAll);
                    o.classList.toggle('dark:bg-indigo-900/30', isAll);
                    o.classList.toggle('dark:text-indigo-400', isAll);
                    o.classList.toggle('text-gray-700', !isAll);
                    o.classList.toggle('dark:text-gray-200', !isAll);
                    const svg = o.querySelector('svg');
                    if (svg) {
                        svg.classList.toggle('opacity-100', isAll);
                        svg.classList.toggle('opacity-0', !isAll);
                    }
                });
                const rangeLabel = document.getElementById('timeRangeLabel');
                if (rangeLabel) rangeLabel.setAttribute('data-i18n', 'all');
                closeAllDropdowns();
                updateLangUI(false);
                loadData(true);
            });

            document.querySelectorAll('.time-option').forEach(opt => {
                opt.addEventListener('click', () => {
                    const val = opt.getAttribute('data-value');
                    document.getElementById('timeRange').value = val;

                    document.querySelectorAll('.time-option').forEach(o => {
                        o.setAttribute('aria-selected', 'false');
                        o.classList.remove('selected', 'bg-indigo-50', 'text-indigo-600', 'dark:bg-indigo-900/30', 'dark:text-indigo-400');
                        o.classList.add('text-gray-700', 'dark:text-gray-200');
                        o.querySelector('svg')?.classList.replace('opacity-100', 'opacity-0');
                    });

                    opt.setAttribute('aria-selected', 'true');
                    opt.classList.remove('text-gray-700', 'dark:text-gray-200');
                    opt.classList.add('selected', 'bg-indigo-50', 'text-indigo-600', 'dark:bg-indigo-900/30', 'dark:text-indigo-400');
                    opt.querySelector('svg')?.classList.replace('opacity-0', 'opacity-100');

                    document.getElementById('timeRangeLabel').setAttribute('data-i18n', val);
                    updateLangUI(false);
                    loadData(true);
                });
            });

            document.getElementById('langToggle').addEventListener('click', () => {
                state.lang = state.lang === 'en' ? 'zh' : 'en';
                safeLocalStorage.setItem('mh_lang', state.lang);
                updateLangUI();
            });

            document.getElementById('themeToggle').addEventListener('click', () => {
                const isDark = document.documentElement.classList.toggle('dark');
                safeLocalStorage.setItem('theme', isDark ? 'dark' : 'light');
                if (state.chartInstance && state.lastData && state.lastData.chartData) {
                    renderChart(state.lastData.chartData);
                }
            });

            document.getElementById('refreshToggle').addEventListener('click', function() {
                if (state.autoRefreshTimer) {
                    clearInterval(state.autoRefreshTimer);
                    state.autoRefreshTimer = null;
                    this.classList.remove('text-indigo-600', 'bg-indigo-50', 'dark:bg-indigo-900/40');
                    this.classList.add('text-gray-600', 'dark:text-gray-300');
                    this.title = translations[state.lang].autoRefreshOff;
                } else {
                    loadData(false);
                    state.autoRefreshTimer = setInterval(() => loadData(false), 30000);
                    this.classList.add('text-indigo-600', 'bg-indigo-50', 'dark:bg-indigo-900/40');
                    this.classList.remove('text-gray-600', 'dark:text-gray-300');
                    this.title = translations[state.lang].autoRefreshOn;
                }
            });

            async function copyText(text, okMsg) {
                try {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(text);
                    } else {
                        const ta = document.createElement('textarea');
                        ta.value = text;
                        ta.style.position = 'fixed';
                        ta.style.opacity = '0';
                        document.body.appendChild(ta);
                        ta.select();
                        const ok = document.execCommand('copy');
                        document.body.removeChild(ta);
                        if (!ok) throw new Error('Copy failed');
                    }
                    showDashToast(okMsg || translations[state.lang].scriptCopied, false);
                    return true;
                } catch {
                    showDashToast(state.lang === 'zh' ? '复制失败，请手动复制' : 'Copy failed', true);
                    return false;
                }
            }

            async function triggerExport(format) {
                closeAllDropdowns();
                if (!REQUIRE_AUTH) {
                    showDashToast(translations[state.lang].exportNeedKey, true);
                    return;
                }
                const range = document.getElementById('timeRange').value;
                const domain = document.getElementById('domainFilter').value;
                const apiKey = safeLocalStorage.getItem('mh_api_key');
                const params = new URLSearchParams({ range, format });
                if (domain) params.append('domain', domain);

                try {
                    const headers = apiKey ? { 'Authorization': 'Bearer ' + apiKey } : {};
                    const res = await fetch('/api/admin/export?' + params.toString(), { headers });
                    if (res.status === 403) {
                        showDashToast(translations[state.lang].exportNeedKey, true);
                        return;
                    }
                    if (res.status === 401) return showAuthModal(false, true);
                    if (!res.ok) throw new Error('Export failed');
                    const blob = await res.blob();
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = \`mhanalytics-export-\${range}.\${format}\`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    window.URL.revokeObjectURL(url);
                    showDashToast(translations[state.lang].exportSuccess, false);
                } catch {
                    showDashToast(translations[state.lang].exportFailed, true);
                }
            }

            document.getElementById('exportCsvBtn')?.addEventListener('click', () => triggerExport('csv'));
            document.getElementById('exportJsonBtn')?.addEventListener('click', () => triggerExport('json'));

            const origin = window.location.origin;
            const scriptSnippet = '<script defer src="' + origin + '/tracker.js" data-endpoint="' + origin + '/api/event"></' + 'script>';
            const eventSnippet = "window.mh?.track('signup', { plan: 'pro' });";
            const badgeSnippet = '<span data-mh-stat="pv">-</span>\\n<span data-mh-stat="uv">-</span>\\n<span data-mh-stat="site-pv">-</span>';

            const snippetModal = document.getElementById('snippetModal');
            document.getElementById('snippetBtn')?.addEventListener('click', () => {
                closeAllDropdowns();
                const sEl = document.getElementById('modalScriptCode');
                const bEl = document.getElementById('modalBadgeCode');
                if (sEl) sEl.textContent = scriptSnippet;
                if (bEl) bEl.textContent = badgeSnippet;
                snippetModal?.classList.remove('hidden');
            });
            document.getElementById('snippetCloseBtn')?.addEventListener('click', () => {
                snippetModal?.classList.add('hidden');
            });
            snippetModal?.addEventListener('click', (e) => {
                if (e.target === snippetModal) snippetModal.classList.add('hidden');
            });

            document.getElementById('copyModalScriptBtn')?.addEventListener('click', () => copyText(scriptSnippet));
            document.getElementById('copyModalEventBtn')?.addEventListener('click', () => copyText(eventSnippet));
            document.getElementById('copyModalBadgeBtn')?.addEventListener('click', () => copyText(badgeSnippet));

            document.getElementById('authForm').addEventListener('submit', () => {
                const input = document.getElementById('authKey');
                const key = input.value.trim();
                if (!key) {
                    document.getElementById('authError')?.classList.remove('hidden');
                    input.focus();
                    return;
                }
                state.submittingAuth = true;
                safeLocalStorage.setItem('mh_api_key', key);
                loadData(true);
            });

            const copyBtn = document.getElementById('copyScriptBtn');
            if (copyBtn) {
                copyBtn.addEventListener('click', async () => {
                    if (await copyText(scriptSnippet)) {
                        copyBtn.textContent = translations[state.lang].scriptCopied;
                        setTimeout(() => { copyBtn.textContent = translations[state.lang].copyScript; }, 2000);
                    }
                });
            }
        }

        init();
    </script>
`;
