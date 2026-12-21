export const adminCss = `
<style>
    :root {
        --bg-page: #F6F7FB;
        --bg-card: rgba(255, 255, 255, 0.86);
        --text-main: #0F172A;
        --text-muted: #64748B;
        --accent-primary: #4F46E5;
        --accent-secondary: #6366F1;
        --border-separator: rgba(15, 23, 42, 0.08);
        --border-input: rgba(15, 23, 42, 0.13);
        --status-danger: #DC2626;
        --status-warning: #B45309;
        --status-success: #10B981;
        --glass-border: rgba(15, 23, 42, 0.08);
        --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04);
        --shadow-md: 0 1px 2px rgba(15, 23, 42, 0.03), 0 8px 24px -10px rgba(15, 23, 42, 0.07);
    }

    :root.dark {
        --bg-page: #090C12;
        --bg-card: rgba(18, 22, 32, 0.78);
        --text-main: #F8FAFC;
        --text-muted: #94A3B8;
        --accent-primary: #6366F1;
        --accent-secondary: #818CF8;
        --border-separator: rgba(255, 255, 255, 0.08);
        --border-input: rgba(255, 255, 255, 0.12);
        --status-danger: #F87171;
        --status-warning: #FBBF24;
        --status-success: #34D399;
        --glass-border: rgba(255, 255, 255, 0.08);
        --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.3);
        --shadow-md: 0 4px 20px rgba(0, 0, 0, 0.32);
    }

    body {
        margin: 0;
        padding: 0;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        background-color: var(--bg-page);
        background-image:
            radial-gradient(at 18% 8%, rgba(79, 70, 229, 0.08) 0px, transparent 52%),
            radial-gradient(at 86% 6%, rgba(20, 184, 166, 0.07) 0px, transparent 48%),
            radial-gradient(at 8% 72%, rgba(56, 189, 248, 0.06) 0px, transparent 50%);
        background-attachment: fixed;
        color: var(--text-main);
        -webkit-font-smoothing: antialiased;
        transition: background-color 0.25s ease, color 0.25s ease;
        min-height: 100vh;
        overflow-x: clip;
    }
    :root.dark body {
        background-image:
            radial-gradient(at 22% 12%, rgba(99, 102, 241, 0.12) 0px, transparent 52%),
            radial-gradient(at 84% 8%, rgba(20, 184, 166, 0.08) 0px, transparent 48%);
    }

    * {
        box-sizing: border-box;
        list-style: none !important;
        -webkit-tap-highlight-color: transparent;
    }

    #admin-moon { display: block; }
    #admin-sun { display: none; }
    :root.dark #admin-moon { display: none; }
    :root.dark #admin-sun { display: block; }

    .glass-nav-shell {
        position: sticky;
        top: 0;
        z-index: 50;
        background: linear-gradient(to bottom, rgba(246, 247, 251, 0.96), rgba(246, 247, 251, 0.78) 72%, transparent);
        pointer-events: none;
    }
    :root.dark .glass-nav-shell {
        background: linear-gradient(to bottom, rgba(9, 12, 18, 0.96), rgba(9, 12, 18, 0.78) 72%, transparent);
    }

    .glass-nav {
        pointer-events: auto;
        background: rgba(255, 255, 255, 0.92);
        backdrop-filter: blur(20px) saturate(160%);
        -webkit-backdrop-filter: blur(20px) saturate(160%);
        border: 1px solid var(--glass-border);
        border-radius: 16px;
        box-shadow: 0 2px 12px rgba(15, 23, 42, 0.05);
    }
    :root.dark .glass-nav {
        background: rgba(15, 19, 28, 0.92);
        border-color: rgba(255, 255, 255, 0.09);
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
    }

    .admin-card {
        background-color: var(--bg-card);
        backdrop-filter: blur(18px) saturate(150%);
        -webkit-backdrop-filter: blur(18px) saturate(150%);
        border-radius: 18px;
        border: 1px solid var(--glass-border);
        overflow: hidden;
        box-shadow: var(--shadow-md);
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .admin-card:hover {
        border-color: rgba(79, 70, 229, 0.16);
    }
    :root.dark .admin-card:hover {
        border-color: rgba(255, 255, 255, 0.14);
    }

    input:-webkit-autofill,
    input:-webkit-autofill:hover,
    input:-webkit-autofill:focus,
    input:-webkit-autofill:active {
        -webkit-text-fill-color: var(--text-main) !important;
        -webkit-box-shadow: 0 0 0 1000px #FFFFFF inset !important;
        background-color: transparent !important;
        transition: background-color 5000s ease-in-out 0s;
    }
    :root.dark input:-webkit-autofill,
    :root.dark input:-webkit-autofill:hover,
    :root.dark input:-webkit-autofill:focus,
    :root.dark input:-webkit-autofill:active {
        -webkit-box-shadow: 0 0 0 1000px #121620 inset !important;
    }

    .setting-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 20px;
        border-bottom: 1px solid var(--border-separator);
        min-height: 58px;
        transition: background 0.18s;
    }
    .setting-row:hover { background: rgba(15, 23, 42, 0.015); }
    .setting-row:last-child { border-bottom: none; }

    .setting-field {
        display: flex;
        flex-direction: column;
    }

    .input-container {
        flex: 1;
        display: flex;
        align-items: center;
        background: rgba(255, 255, 255, 0.94);
        padding: 9px 13px;
        border-radius: 11px;
        border: 1px solid var(--border-input);
        box-shadow: var(--shadow-sm);
        transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
    }
    .input-container:hover {
        border-color: rgba(15, 23, 42, 0.24);
    }
    :root.dark .input-container {
        background: rgba(255, 255, 255, 0.04);
        border-color: var(--border-input);
    }
    :root.dark .input-container:hover {
        border-color: rgba(255, 255, 255, 0.22);
    }
    .input-container:focus-within {
        border-color: var(--accent-primary);
        background: #FFFFFF;
        box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
    }
    :root.dark .input-container:focus-within {
        background: rgba(15, 19, 28, 0.9);
        border-color: var(--accent-primary);
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.22);
    }

    .input-field {
        background: transparent !important;
        border: none;
        outline: none;
        color: var(--text-main);
        font-size: 13.5px;
        line-height: 1.45;
        width: 100%;
        font-family: inherit;
        font-weight: 450;
    }
    .input-field::placeholder {
        color: var(--text-muted);
        opacity: 0.7;
    }
    select.input-field { cursor: pointer; }
    select.input-field option {
        background-color: #FFFFFF;
        color: #0F172A;
    }
    :root.dark select.input-field option {
        background-color: #121620;
        color: #F8FAFC;
    }

    .pw-toggle {
        padding: 3px;
        color: var(--text-muted);
        cursor: pointer;
        opacity: 0.75;
        transition: opacity 0.18s, color 0.18s;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        border: none;
    }
    .pw-toggle:hover { opacity: 1; color: var(--text-main); }
    .pw-toggle svg { width: 17px; height: 17px; }

    .label-text {
        font-size: 13px;
        font-weight: 600;
        color: var(--text-main);
        margin-bottom: 6px;
        display: block;
    }
    .setting-row .label-text { margin-bottom: 0; }

    .section-title {
        padding: 0 2px 10px 2px;
        font-size: 16px;
        font-weight: 700;
        color: var(--text-main);
        letter-spacing: -0.015em;
        margin: 0;
    }

    .admin-container {
        display: grid;
        grid-template-columns: 224px minmax(0, 1fr);
        gap: 32px;
        align-items: start;
    }

    .sidebar {
        position: sticky;
        top: 96px;
        display: flex;
        flex-direction: column;
        gap: 2px;
        height: auto;
    }
    @media (max-width: 1024px) {
        .admin-container { grid-template-columns: 1fr; }
        .sidebar { display: none; }
    }

    .sidebar-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 12px;
        border-radius: 10px;
        color: var(--text-muted);
        text-decoration: none;
        font-size: 13.5px;
        font-weight: 500;
        transition: background-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
        cursor: pointer;
    }
    .sidebar-item:hover {
        background: rgba(15, 23, 42, 0.045);
        color: var(--text-main);
    }
    :root.dark .sidebar-item:hover {
        background: rgba(255, 255, 255, 0.06);
        color: var(--text-main);
    }
    .sidebar-item.active {
        background: rgba(255, 255, 255, 0.85);
        color: var(--text-main);
        font-weight: 600;
        box-shadow: inset 3px 0 0 var(--accent-primary), 0 1px 3px rgba(15, 23, 42, 0.06);
    }
    :root.dark .sidebar-item.active {
        background: rgba(255, 255, 255, 0.08);
        color: #FFFFFF;
        box-shadow: inset 3px 0 0 var(--accent-primary);
    }
    .sidebar-item svg { width: 17px; height: 17px; flex-shrink: 0; }

    .sidebar-save-area {
        margin-top: 14px;
        padding-top: 14px;
        border-top: 1px solid var(--border-separator);
    }

    .btn-primary {
        background: #0F172A;
        color: #FFFFFF;
        font-weight: 600;
        padding: 10px 18px;
        border-radius: 11px;
        border: 1px solid rgba(15, 23, 42, 0.12);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        transition: background-color 0.18s ease, transform 0.15s ease, box-shadow 0.18s ease;
        box-shadow: 0 2px 6px rgba(15, 23, 42, 0.12);
        position: relative;
    }
    .btn-primary:hover { background: #1E293B; }
    .btn-primary:active { transform: scale(0.98); }
    :root.dark .btn-primary {
        background: #F1F5F9;
        color: #0F172A;
        border-color: rgba(255, 255, 255, 0.1);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
    }
    :root.dark .btn-primary:hover { background: #FFFFFF; }
    .btn-primary svg { width: 16px; height: 16px; flex-shrink: 0; }
    .btn-primary.dirty::before {
        content: '';
        width: 6px;
        height: 6px;
        border-radius: 9999px;
        background: #F59E0B;
        box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.25);
    }
    .btn-primary.loading svg { animation: rotate 1s linear infinite; }
    @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

    .btn-secondary, .btn-neutral, .btn-warning, .btn-danger-alt {
        padding: 8px 14px;
        border-radius: 10px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
        display: inline-flex;
        align-items: center;
        gap: 6px;
    }
    .btn-secondary svg, .btn-neutral svg, .btn-warning svg, .btn-danger-alt svg {
        width: 15px;
        height: 15px;
        flex-shrink: 0;
    }
    .btn-secondary, .btn-neutral {
        background: rgba(15, 23, 42, 0.045);
        color: var(--text-main);
        border: 1px solid var(--border-separator);
    }
    .btn-secondary:hover, .btn-neutral:hover {
        background: rgba(15, 23, 42, 0.085);
    }
    :root.dark .btn-secondary, :root.dark .btn-neutral {
        background: rgba(255, 255, 255, 0.06);
        border-color: rgba(255, 255, 255, 0.1);
    }
    :root.dark .btn-secondary:hover, :root.dark .btn-neutral:hover {
        background: rgba(255, 255, 255, 0.11);
    }

    .btn-warning {
        background: rgba(245, 158, 11, 0.11);
        color: var(--status-warning);
        border: 1px solid rgba(245, 158, 11, 0.24);
    }
    .btn-warning:hover {
        background: rgba(245, 158, 11, 0.18);
    }

    .btn-danger-alt {
        background: rgba(239, 68, 68, 0.09);
        color: var(--status-danger);
        border: 1px solid rgba(239, 68, 68, 0.22);
    }
    .btn-danger-alt:hover {
        background: rgba(239, 68, 68, 0.16);
    }

    .tab-btn {
        padding: 6px 12px;
        border-radius: 8px;
        font-size: 12.5px;
        font-weight: 500;
        color: var(--text-muted);
        background: transparent;
        border: none;
        cursor: pointer;
        transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
        white-space: nowrap;
    }
    .tab-btn:hover { color: var(--text-main); }
    .tab-btn.active {
        background: #FFFFFF;
        color: var(--text-main);
        font-weight: 600;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
    }
    :root.dark .tab-btn.active {
        background: rgba(255, 255, 255, 0.12);
        color: #FFFFFF;
        box-shadow: none;
    }

    .var-header {
        display: grid;
        grid-template-columns: 40px 180px 1fr 84px;
        align-items: center;
        padding: 10px 20px;
        background: rgba(15, 23, 42, 0.028);
        border-bottom: 1px solid var(--border-separator);
        font-size: 11px;
        font-weight: 600;
        color: var(--text-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }
    :root.dark .var-header { background: rgba(255, 255, 255, 0.03); }

    .var-row {
        display: grid;
        grid-template-columns: 40px 180px 1fr 84px;
        align-items: center;
        padding: 10px 20px;
        border-bottom: 1px solid var(--border-separator);
        transition: background-color 0.15s ease;
        min-height: 48px;
    }
    .var-row:last-child { border-bottom: none; }
    .var-row:hover { background: rgba(15, 23, 42, 0.02); }
    :root.dark .var-row:hover { background: rgba(255, 255, 255, 0.03); }

    .var-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--text-muted);
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 12px;
        font-variant-numeric: tabular-nums;
    }

    .var-key-container { display: flex; align-items: center; min-width: 0; }
    .var-key {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 12px;
        font-weight: 600;
        color: var(--text-main);
        background: rgba(15, 23, 42, 0.05);
        padding: 3px 8px;
        border-radius: 7px;
        white-space: nowrap;
        max-width: 165px;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    :root.dark .var-key {
        background: rgba(255, 255, 255, 0.08);
        color: #E2E8F0;
    }

    .var-value-container {
        display: flex;
        align-items: center;
        gap: 8px;
        padding-right: 12px;
        overflow: hidden;
        cursor: pointer;
        user-select: none;
    }
    .var-value {
        font-size: 13px;
        color: var(--text-main);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 100%;
    }
    .var-value.empty-val { color: var(--text-muted); opacity: 0.65; }
    .var-value.expanded {
        white-space: normal;
        word-break: break-all;
        overflow: visible;
        padding: 4px 0;
    }
    .var-value.masked {
        letter-spacing: 2px;
        font-family: monospace;
        color: var(--text-muted);
    }

    .var-actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 2px;
    }

    .btn-delete, .btn-copy {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        transition: background-color 0.15s ease, color 0.15s ease, opacity 0.15s ease;
        opacity: 0.6;
        background: transparent;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--text-muted);
    }
    .btn-delete svg, .btn-copy svg { width: 15px; height: 15px; }
    .var-row:hover .btn-delete,
    .var-row:hover .btn-copy,
    .btn-delete:focus-visible,
    .btn-copy:focus-visible { opacity: 0.9; }
    .btn-copy:hover { opacity: 1 !important; background: rgba(79, 70, 229, 0.1); color: var(--accent-primary); }
    .btn-delete:hover { opacity: 1 !important; background: rgba(239, 68, 68, 0.1); color: var(--status-danger); }

    @media (hover: none) {
        .btn-delete, .btn-copy { opacity: 0.85; }
    }
    @media (max-width: 640px) {
        .var-header { display: none; }
        .var-row {
            grid-template-columns: 28px minmax(0, 1fr) auto;
            grid-template-areas: "icon key actions" "icon val val";
            gap: 4px 8px;
            padding: 12px 16px;
        }
        .var-icon { grid-area: icon; }
        .var-key-container { grid-area: key; }
        .var-actions { grid-area: actions; }
        .var-value-container { grid-area: val; padding-right: 0; }
    }

    #toast {
        position: fixed;
        top: 24px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 9999;
        pointer-events: none;
    }
    .toast-content {
        background: rgba(15, 23, 42, 0.94);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        color: white;
        padding: 10px 18px;
        border-radius: 9999px;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.2);
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        font-weight: 600;
        border: 1px solid rgba(255, 255, 255, 0.1);
        transform: translateY(-20px);
        opacity: 0;
        transition: all 0.28s cubic-bezier(0.18, 0.89, 0.32, 1.28);
    }
    :root.dark .toast-content {
        background: rgba(248, 250, 252, 0.96);
        color: #0F172A;
        border-color: rgba(0, 0, 0, 0.08);
    }
    #toast.visible .toast-content {
        transform: translateY(0);
        opacity: 1;
    }
    .toast-error .toast-content {
        background: var(--status-danger);
        color: white;
    }
    .toast-error .toast-content span:first-child { color: white; }

    .switch {
        position: relative;
        display: inline-block;
        width: 38px;
        height: 22px;
        flex-shrink: 0;
    }
    .switch input { opacity: 0; width: 0; height: 0; }
    .slider {
        position: absolute;
        cursor: pointer;
        inset: 0;
        background-color: #CBD5E1;
        transition: background-color 0.2s ease;
        border-radius: 9999px;
    }
    :root.dark .slider { background-color: #334155; }
    .slider:before {
        position: absolute;
        content: "";
        height: 18px;
        width: 18px;
        left: 2px;
        bottom: 2px;
        background-color: white;
        transition: transform 0.2s ease;
        border-radius: 50%;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.22);
    }
    input:checked + .slider { background-color: var(--status-success); }
    input:checked + .slider:before { transform: translateX(16px); }
    input:focus-visible + .slider { outline: 2px solid var(--accent-primary); outline-offset: 2px; }

    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in { animation: fadeIn 0.24s ease-out forwards; }

    @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
        }
    }
</style>
`;
