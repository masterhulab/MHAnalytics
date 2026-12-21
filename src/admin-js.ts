import { Icons } from './icons';

export const getAdminJs = (requireAuth: boolean) => `
<script>
    (function() {
        const ICONS = {
            shield: ${JSON.stringify(Icons.ui.shield)},
            page: ${JSON.stringify(Icons.ui.page)},
            trash: ${JSON.stringify(Icons.ui.trash)},
            eye: ${JSON.stringify(Icons.ui.eye)},
            eyeOff: ${JSON.stringify(Icons.ui.eyeOff)},
            loading: ${JSON.stringify(Icons.ui.loading)},
            check: ${JSON.stringify(Icons.ui.check)},
            copy: ${JSON.stringify(Icons.ui.copy)},
            sparkles: ${JSON.stringify(Icons.ui.sparkles)},
            bolt: ${JSON.stringify(Icons.ui.bolt)}
        };

        const translations = {
            en: {
                adminTitle: 'Admin Panel',
                viewDashboard: 'Live Analytics',
                settingsGroup: 'Settings',
                generalSettings: 'General Settings',
                siteName: 'Site Name',
                authorName: 'Author Name',
                apiKey: 'API Key / Admin Password',
                apiKeyDesc: 'Used for unlocking the dashboard and this admin panel.',
                tzOffset: 'Timezone Offset',
                allowedOrigins: 'Allowed Origins (CORS)',
                allowedOriginsDesc: 'Comma-separated domains allowed to report (e.g. *, https://*.example.com).',
                displaySettings: 'Display Settings',
                showChart: 'Traffic Chart',
                showPages: 'Top Pages',
                showReferrers: 'Referrers',
                showCountries: 'Countries',
                showOS: 'OS',
                showBrowsers: 'Browsers',
                showSources: 'Channels',
                showDevices: 'Devices',
                showEvents: 'Custom Events',
                integration: 'Integration',
                basicScript: 'Basic Script',
                customEventSnippet: 'Custom Event',
                publicBadgeSnippet: 'Counter Badge',
                scriptHint: 'Add this snippet to your site <head> or <body> to track pageviews and duration.',
                eventHint: 'Call window.mh?.track() anywhere in your app to record custom events.',
                badgeHint: 'Add data-mh-stat attributes to display live page or site counters.',
                copy: 'Copy',
                dbVariables: 'Database Variables',
                key: 'Key',
                value: 'Value',
                actions: 'Actions',
                filterRules: 'Filter Rules',
                ignoreIps: 'Ignore IPs',
                ignoreIpsDesc: 'Comma-separated IPs excluded from tracking.',
                ignorePaths: 'Ignore Paths',
                ignorePathsDesc: 'Comma-separated path prefixes to skip.',
                addVarHint: 'Custom keys are stored in D1 settings. Press Enter to add quickly.',
                noCustomVars: 'No custom variables yet. Built-in settings are collapsed above.',
                showSysVars: 'Show built-in ({count})',
                hideSysVars: 'Hide built-in',
                maintenance: 'Maintenance',
                dbVisits: 'Page Views',
                dbEvents: 'Custom Events',
                dbDomains: 'Domains',
                dbOldest: 'Oldest Record',
                retentionPeriod: 'Retention Period',
                clearData: 'Clear Data',
                clearDesc: 'Wipe all records from the visits table.',
                cleanOldData: 'Clean Old Data',
                cleanOldDesc: 'Delete records older than the selected retention period.',
                cleanDaysBtn: 'Clean {days}d+',
                optimize: 'Optimize',
                optimizeDesc: 'Run PRAGMA optimize to tune query plans and indexes.',
                saveAll: 'Save Changes',
                saveShort: 'Save',
                unsaved: 'Unsaved changes',
                saved: 'Settings saved!',
                failed: 'Failed to save',
                unauthorized: 'Unauthorized: please re-authenticate',
                needApiKey: 'Please configure and save an API Key first',
                networkError: 'Network error',
                confirmTitle: 'Please Confirm',
                confirmBtn: 'Confirm',
                cancel: 'Cancel',
                confirmClear: 'Wipe all visit data? This cannot be undone!',
                confirmCleanDays: 'Delete visit records older than {days} days?',
                confirmOptimize: 'Run database optimization?',
                confirmDelete: 'Delete variable "{key}"?',
                noVariables: 'No variables found'
            },
            zh: {
                adminTitle: '管理后台',
                viewDashboard: '实时统计',
                settingsGroup: '设置项',
                generalSettings: '常规设置',
                siteName: '站点名称',
                authorName: '作者名称',
                apiKey: 'API Key / 管理密码',
                apiKeyDesc: '用于解锁仪表盘和此管理面板。',
                tzOffset: '时区偏移',
                allowedOrigins: '允许的来源 (CORS)',
                allowedOriginsDesc: '允许上报数据的域名列表，逗号分隔（如 * 或 https://*.example.com）。',
                displaySettings: '显示设置',
                showChart: '流量图表',
                showPages: '热门页面',
                showReferrers: '来源域名',
                showCountries: '国家/地区',
                showOS: '操作系统',
                showBrowsers: '浏览器',
                showSources: '渠道分析',
                showDevices: '设备分类',
                showEvents: '自定义事件',
                integration: '接入代码',
                basicScript: '基础统计脚本',
                customEventSnippet: '自定义事件',
                publicBadgeSnippet: '公开统计徽章',
                scriptHint: '添加到网站 <head> 或 <body> 中，自动采集访问量、停留时长与 SPA 路由切换。',
                eventHint: '在业务代码中调用 window.mh?.track() 上报自定义事件。',
                badgeHint: '在 HTML 元素上添加 data-mh-stat 属性即可自动填充实时访问计数。',
                copy: '复制',
                dbVariables: '数据库变量',
                key: '键',
                value: '值',
                actions: '操作',
                filterRules: '过滤规则',
                ignoreIps: '忽略 IP',
                ignoreIpsDesc: '逗号分隔，列出的 IP 不会被计入统计。',
                ignorePaths: '忽略路径',
                ignorePathsDesc: '逗号分隔，匹配前缀的路径将被忽略。',
                addVarHint: '自定义键值保存在 D1 settings 表中，按回车可快速添加。',
                noCustomVars: '暂无自定义变量，内置配置项已在上方折叠。',
                showSysVars: '显示内置项 ({count})',
                hideSysVars: '隐藏内置项',
                maintenance: '系统维护',
                dbVisits: '访问记录',
                dbEvents: '自定义事件',
                dbDomains: '站点域名',
                dbOldest: '最早记录',
                retentionPeriod: '保留天数',
                clearData: '清空数据',
                clearDesc: '抹除 visits 表中的所有记录。',
                cleanOldData: '清理历史数据',
                cleanOldDesc: '按所选保留期清理历史记录以释放 D1 空间。',
                cleanDaysBtn: '清理 {days} 天前',
                optimize: '优化数据库',
                optimizeDesc: '运行 PRAGMA optimize 优化查询计划与索引。',
                saveAll: '保存所有更改',
                saveShort: '保存',
                unsaved: '有未保存的更改',
                saved: '设置已保存！',
                failed: '保存失败',
                unauthorized: '未授权，请重新验证密钥',
                needApiKey: '请先在常规设置中配置并保存 API Key',
                networkError: '网络错误',
                confirmTitle: '操作确认',
                confirmBtn: '确认执行',
                cancel: '取消',
                confirmClear: '确定要抹除所有访问数据吗？此操作无法撤销！',
                confirmCleanDays: '确定清理 {days} 天前的所有历史访问记录吗？',
                confirmOptimize: '确定要运行数据库优化吗？',
                confirmDelete: '确定要删除变量 "{key}" 吗？',
                noVariables: '暂无变量'
            }
        };

        const DEFAULT_SETTINGS = {
            siteName: 'MHAnalytics',
            authorName: 'masterhulab',
            tzOffset: '8',
            allowedOrigins: '*',
            showChart: true,
            showPages: true,
            showReferrers: true,
            showCountries: true,
            showOS: true,
            showBrowsers: true,
            showSources: true,
            showDevices: true,
            showEvents: true,
            retentionDays: '180',
            ignoreIps: '',
            ignorePaths: '/admin, /login'
        };

        const safeLocalStorage = {
            getItem: (key) => { try { return localStorage.getItem(key); } catch { return null; } },
            setItem: (key, val) => { try { localStorage.setItem(key, val); } catch {} },
            removeItem: (key) => { try { localStorage.removeItem(key); } catch {} }
        };

        const SYSTEM_KEYS = new Set([
            'siteName', 'authorName', 'tzOffset', 'allowedOrigins',
            'ignoreIps', 'ignorePaths', 'retentionDays',
            'showChart', 'showPages', 'showReferrers', 'showCountries',
            'showOS', 'showBrowsers', 'showSources', 'showDevices', 'showEvents'
        ]);

        const state = {
            settings: { ...DEFAULT_SETTINGS },
            loading: true,
            dirty: false,
            showSystemVars: false,
            activeSnippetTab: 'script',
            lang: safeLocalStorage.getItem('mh_lang') || ((navigator.language || '').startsWith('zh') ? 'zh' : 'en')
        };

        const initTheme = () => {
            const storedTheme = safeLocalStorage.getItem('theme');
            if (storedTheme === 'dark' || (!storedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                document.documentElement.classList.add('dark');
            }
        };

        window.toggleAdminTheme = () => {
            const isDark = document.documentElement.classList.toggle('dark');
            safeLocalStorage.setItem('theme', isDark ? 'dark' : 'light');
        };

        const setDirty = (flag) => {
            state.dirty = flag;
            ['saveBtn', 'mobileSaveBtn'].forEach(id => {
                const btn = document.getElementById(id);
                if (btn) btn.classList.toggle('dirty', flag);
            });
            const badge = document.getElementById('dirtyBadge');
            if (badge) badge.classList.toggle('hidden', !flag);
        };

        const t = (key, data = {}) => {
            let str = translations[state.lang][key] || key;
            Object.keys(data).forEach(k => {
                str = str.replace('{' + k + '}', data[k]);
            });
            return str;
        };

        const showToast = (msg, isError = false) => {
            const toast = document.getElementById('toast');
            const toastMsg = document.getElementById('toastMsg');
            if (!toast || !toastMsg) return;

            toastMsg.innerText = msg;
            toast.className = isError ? 'visible toast-error' : 'visible';

            clearTimeout(window.toastTimer);
            window.toastTimer = setTimeout(() => {
                toast.classList.remove('visible');
            }, 3000);
        };

        const openConfirmDialog = (message, isDanger = false) => {
            return new Promise((resolve) => {
                const modal = document.getElementById('confirmModal');
                const titleEl = document.getElementById('confirmTitle');
                const descEl = document.getElementById('confirmDesc');
                const cancelBtn = document.getElementById('confirmCancelBtn');
                const okBtn = document.getElementById('confirmOkBtn');

                if (!modal || !descEl || !cancelBtn || !okBtn) {
                    resolve(window.confirm(message));
                    return;
                }

                titleEl.textContent = t('confirmTitle');
                descEl.textContent = message;
                okBtn.textContent = t('confirmBtn');
                cancelBtn.textContent = t('cancel');
                okBtn.className = isDanger
                    ? 'px-4 py-2 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors'
                    : 'px-4 py-2 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors';

                const cleanup = (result) => {
                    modal.classList.add('hidden');
                    cancelBtn.onclick = null;
                    okBtn.onclick = null;
                    modal.onclick = null;
                    document.removeEventListener('keydown', onKey);
                    resolve(result);
                };

                const onKey = (e) => {
                    if (e.key === 'Escape') cleanup(false);
                };

                cancelBtn.onclick = () => cleanup(false);
                okBtn.onclick = () => cleanup(true);
                modal.onclick = (e) => {
                    if (e.target === modal) cleanup(false);
                };
                document.addEventListener('keydown', onKey);
                modal.classList.remove('hidden');
                cancelBtn.focus();
            });
        };

        window.copyToClipboard = (text) => {
            const onOk = () => showToast(state.lang === 'zh' ? '已复制到剪贴板' : 'Copied to clipboard');
            const onErr = () => showToast(state.lang === 'zh' ? '复制失败，请手动复制' : 'Copy failed', true);
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(onOk).catch(onErr);
                return;
            }
            try {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                const ok = document.execCommand('copy');
                document.body.removeChild(ta);
                if (ok) onOk(); else onErr();
            } catch {
                onErr();
            }
        };

        async function fetchSettings() {
            const apiKey = safeLocalStorage.getItem('mh_api_key');
            if (${requireAuth} && !apiKey) {
                window.location.href = '/?auth=1';
                return;
            }

            try {
                const headers = apiKey ? { 'Authorization': 'Bearer ' + apiKey } : {};
                const res = await fetch('/api/admin/settings', { headers });
                if (res.status === 401) {
                    safeLocalStorage.removeItem('mh_api_key');
                    window.location.href = '/?auth=1';
                    return;
                }
                const fetched = await res.json();
                state.settings = { ...DEFAULT_SETTINGS, ...fetched };
                renderAll();
                setDirty(false);
            } catch (err) {
                console.error('Fetch settings failed:', err);
                showToast(t('networkError'), true);
                renderAll();
            } finally {
                state.loading = false;
            }
        }

        function renderDbStats() {
            const stats = state.settings._stats;
            if (!stats) return;
            const vEl = document.getElementById('statTotalVisits');
            const eEl = document.getElementById('statTotalEvents');
            const dEl = document.getElementById('statTotalDomains');
            const oEl = document.getElementById('statOldestVisit');
            if (vEl) vEl.textContent = (stats.totalVisits || 0).toLocaleString();
            if (eEl) eEl.textContent = (stats.totalEvents || 0).toLocaleString();
            if (dEl) dEl.textContent = (stats.totalDomains || 0).toLocaleString();
            if (oEl) oEl.textContent = stats.oldestVisit ? String(stats.oldestVisit).slice(0, 10) : '--';
        }

        function updateRetentionUI() {
            const sel = document.getElementById('retentionSelect');
            const label = document.getElementById('cleanOldBtnLabel');
            if (!sel) return;
            Array.from(sel.options).forEach(opt => {
                const d = opt.value;
                opt.textContent = state.lang === 'zh' ? d + ' 天' : d + ' days';
            });
            if (label) {
                label.textContent = t('cleanDaysBtn', { days: sel.value || '180' });
            }
        }

        function renderAll() {
            updateLangUI();
            populateForm();
            renderDbStats();
            updateRetentionUI();
            renderSnippetTab();
            renderVariables();
        }

        function updateLangUI() {
            document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                const val = t(key);
                if (el.tagName === 'SPAN' || el.children.length === 0) {
                    el.innerText = val;
                } else {
                    const innerSpan = el.querySelector('span[data-i18n]');
                    if (innerSpan) innerSpan.innerText = val;
                }
            });

            document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
                const key = el.getAttribute('data-i18n-placeholder');
                el.placeholder = t(key);
            });

            const langBtn = document.getElementById('langToggle');
            if (langBtn) langBtn.innerText = state.lang === 'zh' ? '中' : 'EN';
        }

        function populateForm() {
            Object.keys(state.settings).forEach(key => {
                if (key.startsWith('_')) return;
                const inputs = document.querySelectorAll(\`[name="\${key}"]\`);
                inputs.forEach(input => {
                    if (input.type === 'checkbox') {
                        input.checked = state.settings[key] === true || state.settings[key] === 'true';
                    } else if (input.tagName === 'SELECT') {
                        const val = state.settings[key] == null ? '' : String(state.settings[key]);
                        if (val && !Array.from(input.options).some(o => o.value === val)) {
                            const opt = document.createElement('option');
                            opt.value = val;
                            opt.textContent = key === 'retentionDays'
                                ? (state.lang === 'zh' ? val + ' 天' : val + ' days')
                                : val;
                            input.appendChild(opt);
                            Array.from(input.options)
                                .sort((a, b) => Number(a.value) - Number(b.value))
                                .forEach(o => input.appendChild(o));
                        }
                        input.value = val;
                    } else {
                        input.value = state.settings[key] == null ? '' : String(state.settings[key]);
                    }
                });
            });
        }

        function renderVariables() {
            const varList = document.getElementById('variableList');
            if (!varList) return;
            varList.innerHTML = '';

            const allKeys = Object.keys(state.settings)
                .filter(k => !k.startsWith('_') && !(k === 'apiKey' && !state.settings._hasApiKey))
                .sort();
            const sysCount = allKeys.filter(k => SYSTEM_KEYS.has(k)).length;
            const toggleBtn = document.getElementById('toggleSysVarsBtn');
            if (toggleBtn) {
                toggleBtn.textContent = state.showSystemVars
                    ? t('hideSysVars')
                    : t('showSysVars', { count: sysCount });
            }

            const keys = state.showSystemVars
                ? allKeys
                : allKeys.filter(k => !SYSTEM_KEYS.has(k));

            if (keys.length === 0) {
                const msg = state.showSystemVars ? t('noVariables') : t('noCustomVars');
                varList.innerHTML = '<div class="px-5 py-6 text-center text-slate-500 dark:text-slate-400 text-[13px]">' + msg + '</div>';
                return;
            }

            keys.forEach((key, idx) => {
                const row = document.createElement('div');
                row.className = 'var-row animate-fade-in';

                const iconDiv = document.createElement('div');
                iconDiv.className = 'var-icon';
                iconDiv.textContent = String(idx + 1);

                const keyContainer = document.createElement('div');
                keyContainer.className = 'var-key-container';
                const keySpan = document.createElement('span');
                keySpan.className = 'var-key';
                keySpan.textContent = key;
                keySpan.title = key;
                keyContainer.appendChild(keySpan);

                const isSensitive = /apiKey|APIKEY|password|SECRET/i.test(key);

                const valueContainer = document.createElement('div');
                valueContainer.className = 'var-value-container';
                const valueSpan = document.createElement('span');
                valueSpan.className = 'var-value';

                const valStr = state.settings[key] == null ? '' : String(state.settings[key]);
                let isMasked = isSensitive;
                const updateValueDisplay = () => {
                    if (isMasked) {
                        valueSpan.className = 'var-value masked';
                        valueSpan.textContent = '••••••••••••••••';
                    } else if (!valStr) {
                        valueSpan.className = 'var-value empty-val';
                        valueSpan.textContent = '—';
                    } else {
                        valueSpan.className = 'var-value';
                        valueSpan.textContent = valStr;
                    }
                };
                updateValueDisplay();

                valueContainer.onclick = () => {
                    if (isSensitive) {
                        isMasked = !isMasked;
                        updateValueDisplay();
                    } else {
                        valueSpan.classList.toggle('expanded');
                    }
                };
                valueContainer.appendChild(valueSpan);

                const actionsDiv = document.createElement('div');
                actionsDiv.className = 'var-actions';

                const copyBtn = document.createElement('button');
                copyBtn.type = 'button';
                copyBtn.className = 'btn-copy';
                copyBtn.innerHTML = ICONS.copy;
                copyBtn.title = state.lang === 'zh' ? '复制' : 'Copy';
                copyBtn.setAttribute('aria-label', (state.lang === 'zh' ? '复制 ' : 'Copy ') + key);
                copyBtn.onclick = (e) => {
                    e.stopPropagation();
                    copyToClipboard(valStr);
                };
                actionsDiv.appendChild(copyBtn);

                const deleteBtn = document.createElement('button');
                deleteBtn.type = 'button';
                deleteBtn.className = 'btn-delete';
                deleteBtn.innerHTML = ICONS.trash;
                deleteBtn.title = state.lang === 'zh' ? '删除' : 'Delete';
                deleteBtn.setAttribute('aria-label', (state.lang === 'zh' ? '删除 ' : 'Delete ') + key);
                deleteBtn.onclick = (e) => {
                    e.stopPropagation();
                    deleteVariable(key);
                };
                actionsDiv.appendChild(deleteBtn);

                row.appendChild(iconDiv);
                row.appendChild(keyContainer);
                row.appendChild(valueContainer);
                row.appendChild(actionsDiv);
                varList.appendChild(row);
            });
        }

        window.togglePasswordVisibility = () => {
            const input = document.getElementById('apiKeyInput');
            if (!input) return;
            const btn = input.parentElement.querySelector('.pw-toggle');
            if (input.type === 'password') {
                input.type = 'text';
                btn.innerHTML = ICONS.eyeOff;
            } else {
                input.type = 'password';
                btn.innerHTML = ICONS.eye;
            }
        };

        window.toggleLang = () => {
            state.lang = state.lang === 'zh' ? 'en' : 'zh';
            safeLocalStorage.setItem('mh_lang', state.lang);
            renderAll();
        };

        window.saveAllSettings = async () => {
            const buttons = ['saveBtn', 'mobileSaveBtn']
                .map(id => document.getElementById(id))
                .filter(Boolean);

            const originals = buttons.map(b => b.innerHTML);
            buttons.forEach(b => {
                b.classList.add('loading');
                b.disabled = true;
            });

            const updated = { ...state.settings };
            document.querySelectorAll('#settingsForm input, #settingsForm textarea, #settingsForm select').forEach(el => {
                if (el.id.startsWith('newVar')) return;
                if (el.type === 'checkbox') updated[el.name] = el.checked;
                else if (el.name) updated[el.name] = el.value.trim();
            });

            const result = await pushSettings(updated);
            if (result === true) {
                setDirty(false);
                showToast(t('saved'));
            } else if (result === 'unauthorized') {
                showToast(t('unauthorized'), true);
            } else {
                showToast(t('failed'), true);
            }

            buttons.forEach((b, idx) => {
                b.classList.remove('loading');
                b.innerHTML = originals[idx];
                b.disabled = false;
            });
            setDirty(state.dirty);
        };

        window.addVariable = async () => {
            const keyEl = document.getElementById('newVarKey');
            const valEl = document.getElementById('newVarValue');
            const key = keyEl.value.trim();
            const value = valEl.value.trim();
            if (!key) {
                keyEl.focus();
                showToast(state.lang === 'zh' ? '请输入变量名' : 'Please enter a variable key', true);
                return;
            }
            if (!/^[a-zA-Z0-9_.-]{1,64}$/.test(key) || ['__proto__', 'constructor', 'prototype'].includes(key)) {
                keyEl.focus();
                showToast(state.lang === 'zh' ? '变量名仅支持字母、数字及 _ . -' : 'Invalid key (use letters, digits, _ . -)', true);
                return;
            }

            const updated = { ...state.settings, [key]: value };
            const result = await pushSettings(updated);
            if (result === true) {
                keyEl.value = '';
                valEl.value = '';
                showToast(t('saved'));
            } else if (result === 'unauthorized') {
                showToast(t('unauthorized'), true);
            } else {
                showToast(t('failed'), true);
            }
        };

        async function deleteVariable(key) {
            if (!await openConfirmDialog(t('confirmDelete', { key }), true)) return;
            const apiKey = safeLocalStorage.getItem('mh_api_key');
            try {
                const headers = apiKey ? { 'Authorization': 'Bearer ' + apiKey } : {};
                const res = await fetch('/api/admin/settings/' + encodeURIComponent(key), {
                    method: 'DELETE',
                    headers
                });
                if (res.status === 403) {
                    showToast(t('needApiKey'), true);
                    return;
                }
                if (res.status === 401) {
                    showToast(t('unauthorized'), true);
                    return;
                }
                if (res.ok) {
                    delete state.settings[key];
                    if (key === 'apiKey') {
                        delete state.settings._hasApiKey;
                        safeLocalStorage.removeItem('mh_api_key');
                    }
                    renderVariables();
                    populateForm();
                    showToast(t('saved'));
                } else {
                    showToast(t('failed'), true);
                }
            } catch {
                showToast(t('networkError'), true);
            }
        }

        async function pushSettings(updated) {
            const existingKey = safeLocalStorage.getItem('mh_api_key');
            const payload = { ...updated };
            let newPlainApiKey = '';

            if (typeof payload.apiKey === 'string') {
                const trimmed = payload.apiKey.trim();
                if (!trimmed || trimmed === '********' || /^[•]+$/.test(trimmed)) {
                    delete payload.apiKey;
                } else {
                    newPlainApiKey = trimmed;
                }
            }

            try {
                const headers = { 'Content-Type': 'application/json' };
                if (existingKey) headers['Authorization'] = 'Bearer ' + existingKey;

                const res = await fetch('/api/admin/settings', {
                    method: 'POST',
                    headers,
                    body: JSON.stringify(payload)
                });

                if (res.status === 401) {
                    return 'unauthorized';
                }

                if (res.ok) {
                    if (newPlainApiKey) {
                        safeLocalStorage.setItem('mh_api_key', newPlainApiKey);
                        updated._hasApiKey = true;
                        updated.apiKey = '********';
                    } else if (updated._hasApiKey || existingKey) {
                        updated.apiKey = '********';
                    }
                    state.settings = updated;
                    renderAll();
                    return true;
                }
            } catch (err) {
                console.error(err);
            }
            return false;
        }

        window.confirmAction = async (btn, action) => {
            const msgs = {
                clearData: t('confirmClear'),
                optimize: t('confirmOptimize')
            };
            if (!await openConfirmDialog(msgs[action], action === 'clearData')) return;

            const originalHtml = btn.innerHTML;
            btn.innerHTML = ICONS.loading + ' <span>' + (state.lang === 'zh' ? '处理中...' : 'Processing...') + '</span>';
            btn.disabled = true;

            const apiKey = safeLocalStorage.getItem('mh_api_key');
            try {
                const headers = apiKey ? { 'Authorization': 'Bearer ' + apiKey } : {};
                const res = await fetch('/api/admin/' + action, {
                    method: 'POST',
                    headers
                });
                if (res.status === 403) showToast(t('needApiKey'), true);
                else if (res.status === 401) showToast(t('unauthorized'), true);
                else if (res.ok) {
                    showToast(state.lang === 'zh' ? '操作成功' : 'Success!');
                    if (action === 'clearData') fetchSettings();
                } else showToast(state.lang === 'zh' ? '操作失败' : 'Action failed', true);
            } catch {
                showToast(t('networkError'), true);
            } finally {
                btn.innerHTML = originalHtml;
                btn.disabled = false;
            }
        };

        window.cleanOldData = async (btn) => {
            const sel = document.getElementById('retentionSelect');
            const days = Math.max(7, parseInt(sel ? sel.value : '180', 10) || 180);
            if (!await openConfirmDialog(t('confirmCleanDays', { days }), true)) return;

            const originalHtml = btn.innerHTML;
            btn.innerHTML = ICONS.loading + ' <span>' + (state.lang === 'zh' ? '清理中...' : 'Cleaning...') + '</span>';
            btn.disabled = true;

            const apiKey = safeLocalStorage.getItem('mh_api_key');
            try {
                const headers = { 'Content-Type': 'application/json' };
                if (apiKey) headers['Authorization'] = 'Bearer ' + apiKey;

                const res = await fetch('/api/admin/cleanOldData', {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({ days })
                });
                if (res.status === 403) {
                    showToast(t('needApiKey'), true);
                    return;
                }
                if (res.status === 401) {
                    showToast(t('unauthorized'), true);
                    return;
                }
                const result = await res.json();
                if (res.ok) {
                    showToast(state.lang === 'zh' ? \`已清理 \${result.deletedRows || 0} 条历史记录\` : \`Deleted \${result.deletedRows || 0} old records\`);
                    fetchSettings();
                } else {
                    showToast(state.lang === 'zh' ? '清理失败' : 'Cleaning failed', true);
                }
            } catch {
                showToast(t('networkError'), true);
            } finally {
                btn.innerHTML = originalHtml;
                btn.disabled = false;
            }
        };

        document.getElementById('retentionSelect')?.addEventListener('change', updateRetentionUI);

        const adminOrigin = window.location.origin;
        const SNIPPETS = {
            script: '<script defer src="' + adminOrigin + '/tracker.js" data-endpoint="' + adminOrigin + '/api/event"></' + 'script>',
            event: "window.mh?.track('signup', { plan: 'pro' });",
            badge: '<span data-mh-stat="pv">-</span>\\n<span data-mh-stat="uv">-</span>\\n<span data-mh-stat="site-pv">-</span>'
        };
        const SNIPPET_HINTS = { script: 'scriptHint', event: 'eventHint', badge: 'badgeHint' };

        function renderSnippetTab() {
            const tab = state.activeSnippetTab || 'script';
            const codeEl = document.getElementById('adminActiveSnippet');
            const hintEl = document.getElementById('adminSnippetHint');
            if (codeEl) codeEl.textContent = SNIPPETS[tab] || SNIPPETS.script;
            if (hintEl) hintEl.textContent = t(SNIPPET_HINTS[tab] || 'scriptHint');
            document.querySelectorAll('.tab-btn').forEach(btn => {
                const isActive = btn.getAttribute('data-tab') === tab;
                btn.classList.toggle('active', isActive);
                btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });
        }

        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.activeSnippetTab = btn.getAttribute('data-tab') || 'script';
                renderSnippetTab();
            });
        });

        document.getElementById('copyActiveSnippetBtn')?.addEventListener('click', () => {
            copyToClipboard(SNIPPETS[state.activeSnippetTab] || SNIPPETS.script);
        });

        document.getElementById('toggleSysVarsBtn')?.addEventListener('click', () => {
            state.showSystemVars = !state.showSystemVars;
            renderVariables();
        });

        document.querySelectorAll('#settingsForm input, #settingsForm textarea, #settingsForm select').forEach(el => {
            if (el.id && el.id.startsWith('newVar')) {
                el.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        window.addVariable();
                    }
                });
                return;
            }
            el.addEventListener('input', () => setDirty(true));
            el.addEventListener('change', () => setDirty(true));
        });

        document.querySelectorAll('.sidebar-item').forEach(item => {
            item.onclick = (e) => {
                e.preventDefault();
                const targetId = item.getAttribute('href').slice(1);
                const targetEl = document.getElementById(targetId);
                if (targetEl) {
                    window.scrollTo({
                        top: targetEl.offsetTop - 90,
                        behavior: 'smooth'
                    });
                }
                document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');
            };
        });

        const scrollHandler = () => {
            const sections = ['general', 'display', 'integration', 'tracking', 'database', 'maintenance'];
            let current = sections[0];
            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
                current = sections[sections.length - 1];
            } else {
                for (const id of sections) {
                    const el = document.getElementById(id);
                    if (el && el.getBoundingClientRect().top <= 160) {
                        current = id;
                    }
                }
            }

            document.querySelectorAll('.sidebar-item').forEach(item => {
                const isActive = item.getAttribute('href') === '#' + current;
                item.classList.toggle('active', isActive);
            });
        };

        window.addEventListener('scroll', scrollHandler, { passive: true });
        initTheme();
        scrollHandler();
        renderAll();
        fetchSettings();
    })();
</script>
`;
