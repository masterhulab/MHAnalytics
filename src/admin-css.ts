export const adminCss = `
<style>
    :root {
        --bg-page: #F4F5F9;
        --bg-card: rgba(255, 255, 255, 0.78);
        --text-main: #0F172A;
        --text-muted: #64748B;
        --accent-primary: #4F46E5;
        --accent-secondary: #7C3AED;
        --border-separator: rgba(15, 23, 42, 0.08);
        --status-danger: #EF4444;
        --status-success: #10B981;
        --glass-border: rgba(255, 255, 255, 0.65);
        --shadow-sm: 0 2px 8px rgba(15, 23, 42, 0.04);
        --shadow-md: 0 8px 32px rgba(15, 23, 42, 0.06);
    }

    :root.dark {
        --bg-page: #07080D;
        --bg-card: rgba(24, 26, 36, 0.72);
        --text-main: #F8FAFC;
        --text-muted: #94A3B8;
        --accent-primary: #6366F1;
        --accent-secondary: #8B5CF6;
        --border-separator: rgba(255, 255, 255, 0.08);
        --status-danger: #F87171;
        --status-success: #34D399;
        --glass-border: rgba(255, 255, 255, 0.08);
        --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.25);
        --shadow-md: 0 12px 48px rgba(0, 0, 0, 0.4);
    }

    body {
        margin: 0;
        padding: 0;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        background-color: var(--bg-page);
        color: var(--text-main);
        -webkit-font-smoothing: antialiased;
        transition: background-color 0.35s ease, color 0.35s ease;
        min-height: 100vh;
        overflow-x: clip;
    }

    .mesh-bg {
        position: fixed;
        inset: 0;
        z-index: -1;
        overflow: hidden;
        background: var(--bg-page);
    }
    .mesh-ball {
        position: absolute;
        border-radius: 50%;
        filter: blur(85px);
        opacity: 0.16;
        z-index: -1;
        animation: float 20s infinite alternate ease-in-out, pulse 10s infinite alternate;
    }
    .dark .mesh-ball { opacity: 0.12; }
    @keyframes pulse {
        0% { transform: scale(1); opacity: 0.14; }
        100% { transform: scale(1.1); opacity: 0.2; }
    }
    @keyframes float {
        0% { transform: translate(0, 0) scale(1); }
        100% { transform: translate(80px, 40px) scale(1.15); }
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

    .admin-card {
        background-color: var(--bg-card);
        backdrop-filter: blur(26px) saturate(180%);
        -webkit-backdrop-filter: blur(26px) saturate(180%);
        border-radius: 22px;
        border: 1px solid var(--glass-border);
        overflow: hidden;
        margin-bottom: 28px;
        box-shadow: var(--shadow-md);
        transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
    }
    .admin-card:hover {
        border-color: rgba(99, 102, 241, 0.22);
    }

    input:-webkit-autofill,
    input:-webkit-autofill:hover,
    input:-webkit-autofill:focus,
    input:-webkit-autofill:active {
        -webkit-text-fill-color: var(--text-main) !important;
        -webkit-box-shadow: 0 0 0 1000px var(--bg-page) inset !important;
        background-color: transparent !important;
        transition: background-color 5000s ease-in-out 0s;
    }

    .list-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16px 24px;
        border-bottom: 1px solid var(--border-separator);
        min-height: 64px;
        transition: background 0.2s;
    }
    .list-item:hover { background: rgba(99, 102, 241, 0.02); }
    .list-item:last-child { border-bottom: none; }

    .list-item-vertical {
        display: flex;
        flex-direction: column;
        padding: 20px 24px;
        border-bottom: 1px solid var(--border-separator);
    }

    .input-container {
        flex: 1;
        display: flex;
        align-items: center;
        background: rgba(15, 23, 42, 0.04);
        padding: 11px 14px;
        border-radius: 13px;
        border: 1px solid transparent;
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .dark .input-container {
        background: rgba(255, 255, 255, 0.06);
    }
    .input-container:focus-within {
        border-color: var(--accent-primary);
        background: var(--bg-card);
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.16);
    }

    .input-field {
        background: transparent !important;
        border: none;
        outline: none;
        color: var(--text-main);
        font-size: 14px;
        width: 100%;
        font-family: inherit;
        font-weight: 400;
    }
    .input-field::placeholder {
        color: var(--text-muted);
        opacity: 0.65;
    }

    .pw-toggle {
        padding: 4px;
        color: var(--text-muted);
        cursor: pointer;
        opacity: 0.65;
        transition: opacity 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        border: none;
    }
    .pw-toggle:hover { opacity: 1; }
    .pw-toggle svg { width: 18px; height: 18px; }

    .switch-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 24px;
        border-bottom: 1px solid var(--border-separator);
        transition: background 0.2s;
    }
    .switch-item:hover { background: rgba(99, 102, 241, 0.02); }
    .switch-item:last-child { border-bottom: none; }
    .switch-item .label-text { margin-bottom: 0; opacity: 1; font-size: 14px; }

    .var-header {
        display: grid;
        grid-template-columns: 44px 180px 1fr 92px;
        align-items: center;
        padding: 12px 24px;
        background: rgba(15, 23, 42, 0.025);
        border-bottom: 1px solid var(--border-separator);
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }
    .dark .var-header { background: rgba(255, 255, 255, 0.025); }

    .var-row {
        display: grid;
        grid-template-columns: 44px 180px 1fr 92px;
        align-items: center;
        padding: 10px 24px;
        border-bottom: 1px solid var(--border-separator);
        transition: background-color 0.2s ease;
        min-height: 54px;
    }
    .var-row:hover { background: rgba(99, 102, 241, 0.03); }

    .var-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--text-muted);
        opacity: 0.5;
    }
    .var-icon svg { width: 17px; height: 17px; }

    .var-key-container { display: flex; align-items: center; min-width: 0; }
    .var-key {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 12px;
        font-weight: 600;
        color: var(--accent-primary);
        background: rgba(99, 102, 241, 0.1);
        padding: 4px 10px;
        border-radius: 8px;
        white-space: nowrap;
        max-width: 165px;
        overflow: hidden;
        text-overflow: ellipsis;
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
        opacity: 0.85;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 100%;
    }
    .var-value.expanded {
        white-space: normal;
        word-break: break-all;
        overflow: visible;
        padding: 6px 0;
    }
    .var-value.masked {
        letter-spacing: 2px;
        font-family: monospace;
        opacity: 0.45;
    }

    .var-actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 4px;
    }

    .btn-delete, .btn-copy {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        transition: all 0.2s ease;
        opacity: 0.35;
        background: transparent;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .var-row:hover .btn-delete,
    .var-row:hover .btn-copy,
    .btn-delete:focus-visible,
    .btn-copy:focus-visible { opacity: 0.8; }
    .btn-delete:hover { opacity: 1 !important; background: rgba(239, 68, 68, 0.1); color: var(--status-danger); }
    .btn-copy:hover { opacity: 1 !important; background: rgba(99, 102, 241, 0.12); color: var(--accent-primary); }
    .btn-delete { color: var(--status-danger); }
    .btn-copy { color: var(--accent-primary); }

    @media (hover: none) {
        .btn-delete, .btn-copy { opacity: 0.75; }
    }
    @media (max-width: 640px) {
        .var-header { display: none; }
        .var-row {
            grid-template-columns: 32px minmax(0, 1fr) auto;
            grid-template-areas: "icon key actions" "icon val val";
            gap: 6px 8px;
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
        background: rgba(15, 23, 42, 0.9);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        color: white;
        padding: 10px 20px;
        border-radius: 9999px;
        box-shadow: 0 10px 32px rgba(0, 0, 0, 0.25);
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 13px;
        font-weight: 600;
        border: 1px solid rgba(255, 255, 255, 0.12);
        transform: translateY(-20px);
        opacity: 0;
        transition: all 0.35s cubic-bezier(0.18, 0.89, 0.32, 1.28);
    }
    .dark .toast-content {
        background: rgba(248, 250, 252, 0.95);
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

    .btn-secondary, .btn-danger-alt {
        padding: 9px 16px;
        border-radius: 12px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
        border: none;
        display: inline-flex;
        align-items: center;
        gap: 7px;
    }
    .btn-secondary {
        background: rgba(99, 102, 241, 0.1);
        color: var(--accent-primary);
    }
    .btn-secondary:hover { background: rgba(99, 102, 241, 0.18); }

    .btn-danger-alt {
        background: rgba(239, 68, 68, 0.1);
        color: var(--status-danger);
    }
    .btn-danger-alt:hover { background: rgba(239, 68, 68, 0.18); }

    .admin-container {
        display: grid;
        grid-template-columns: 250px 1fr;
        gap: 36px;
        align-items: start;
    }
    .sidebar {
        position: sticky;
        top: 96px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        height: calc(100vh - 120px);
    }
    @media (max-width: 1024px) {
        .admin-container { grid-template-columns: 1fr; }
        .sidebar { display: none; }
    }

    .sidebar-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 11px 16px;
        border-radius: 12px;
        color: var(--text-main);
        text-decoration: none;
        font-size: 14px;
        font-weight: 500;
        transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        cursor: pointer;
        opacity: 0.65;
    }
    .sidebar-item:hover {
        background: rgba(99, 102, 241, 0.06);
        opacity: 1;
        transform: translateX(3px);
    }
    .sidebar-item.active {
        background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
        color: white;
        opacity: 1;
        box-shadow: 0 8px 20px rgba(99, 102, 241, 0.28);
    }
    .sidebar-item svg { width: 19px; height: 19px; }

    .sidebar-save-area {
        margin-top: auto;
        padding: 18px 0;
        border-top: 1px solid var(--border-separator);
    }

    .grid-inputs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
        padding: 20px 24px;
        border-bottom: 1px solid var(--border-separator);
    }
    @media (max-width: 640px) { .grid-inputs { grid-template-columns: 1fr; } }

    .label-text {
        font-size: 13px;
        font-weight: 600;
        color: var(--text-main);
        opacity: 0.85;
        margin-bottom: 6px;
        display: block;
    }
    .list-item .label-text { margin-bottom: 0; opacity: 1; }

    .glass-nav {
        position: sticky;
        top: 0;
        z-index: 50;
        background: rgba(255, 255, 255, 0.72);
        backdrop-filter: blur(20px) saturate(180%);
        -webkit-backdrop-filter: blur(20px) saturate(180%);
        border-bottom: 1px solid var(--border-separator);
        padding: 10px 0;
    }
    .dark .glass-nav { background: rgba(15, 17, 25, 0.75); }

    .section-title {
        padding: 0 4px 14px 4px;
        font-size: 20px;
        font-weight: 800;
        color: var(--text-main);
        letter-spacing: -0.02em;
        display: flex;
        align-items: center;
        gap: 10px;
    }
    .section-title::before {
        content: '';
        width: 4px;
        height: 22px;
        background: linear-gradient(180deg, var(--accent-primary), var(--accent-secondary));
        border-radius: 2px;
    }

    .glass-fab {
        background: var(--bg-card);
        backdrop-filter: blur(30px) saturate(200%);
        -webkit-backdrop-filter: blur(30px) saturate(200%);
        border: 1px solid var(--glass-border);
        padding: 8px;
        border-radius: 40px;
        box-shadow: 0 16px 48px rgba(0, 0, 0, 0.18);
        display: flex;
        align-items: center;
    }

    .btn-primary {
        background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
        color: white;
        font-weight: 600;
        padding: 11px 22px;
        border-radius: 18px;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        transition: all 0.25s ease;
        box-shadow: 0 4px 14px rgba(99, 102, 241, 0.28);
        position: relative;
        overflow: hidden;
    }
    .btn-primary svg { width: 17px; height: 17px; flex-shrink: 0; }
    .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 22px rgba(99, 102, 241, 0.38); }
    .btn-primary:active { transform: scale(0.97); }
    .btn-primary.dirty::before {
        content: '';
        width: 7px;
        height: 7px;
        border-radius: 9999px;
        background: #FDE047;
        box-shadow: 0 0 8px #FDE047;
        margin-right: 2px;
    }
    .btn-primary.loading svg { animation: rotate 1s linear infinite; }
    @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

    .switch {
        position: relative;
        display: inline-block;
        width: 48px;
        height: 28px;
        flex-shrink: 0;
    }
    .switch input { opacity: 0; width: 0; height: 0; }
    .slider {
        position: absolute;
        cursor: pointer;
        inset: 0;
        background-color: #CBD5E1;
        transition: .25s;
        border-radius: 34px;
    }
    .dark .slider { background-color: #334155; }
    .slider:before {
        position: absolute;
        content: "";
        height: 24px;
        width: 24px;
        left: 2px;
        bottom: 2px;
        background-color: white;
        transition: .25s;
        border-radius: 50%;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.16);
    }
    input:checked + .slider { background-color: var(--status-success); }
    input:checked + .slider:before { transform: translateX(20px); }
    input:focus-visible + .slider { outline: 2px solid var(--accent-primary); outline-offset: 2px; }

    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }

    @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
        }
    }
</style>
`;
