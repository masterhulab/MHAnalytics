export const dashboardCss = `
    <style>
        body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; -webkit-font-smoothing: antialiased; }
        .tabular-nums { font-variant-numeric: tabular-nums; }

        .mesh-bg {
            background-color: #F4F5F9;
            background-image:
                radial-gradient(at 20% 10%, rgba(99, 102, 241, 0.14) 0px, transparent 50%),
                radial-gradient(at 85% 5%, rgba(20, 184, 166, 0.12) 0px, transparent 48%),
                radial-gradient(at 5% 65%, rgba(168, 85, 247, 0.10) 0px, transparent 48%),
                radial-gradient(at 90% 75%, rgba(59, 130, 246, 0.10) 0px, transparent 50%);
            background-attachment: fixed;
            position: relative;
        }
        .dark .mesh-bg {
            background-color: #07080D;
            background-image:
                radial-gradient(at 25% 15%, rgba(99, 102, 241, 0.18) 0px, transparent 50%),
                radial-gradient(at 85% 5%, rgba(20, 184, 166, 0.12) 0px, transparent 48%),
                radial-gradient(at 10% 80%, rgba(139, 92, 246, 0.12) 0px, transparent 50%);
        }

        .glass-panel {
            background: rgba(255, 255, 255, 0.72);
            backdrop-filter: blur(22px) saturate(180%);
            -webkit-backdrop-filter: blur(22px) saturate(180%);
            border: 1px solid rgba(255, 255, 255, 0.6);
            box-shadow: 0 8px 32px rgba(15, 23, 42, 0.06);
        }
        .dark .glass-panel {
            background: rgba(20, 22, 30, 0.72);
            border: 1px solid rgba(255, 255, 255, 0.08);
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
        }

        .stats-card {
            background: rgba(255, 255, 255, 0.78);
            backdrop-filter: blur(20px) saturate(160%);
            -webkit-backdrop-filter: blur(20px) saturate(160%);
            border: 1px solid rgba(255, 255, 255, 0.65);
            border-radius: 22px;
            box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
            transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease, border-color 0.3s ease;
        }
        .dark .stats-card {
            background: rgba(24, 26, 36, 0.68);
            border: 1px solid rgba(255, 255, 255, 0.08);
            box-shadow: 0 4px 24px rgba(0, 0, 0, 0.28);
        }
        .stats-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 14px 30px rgba(99, 102, 241, 0.10);
            border-color: rgba(99, 102, 241, 0.28);
            background: rgba(255, 255, 255, 0.92);
        }
        .dark .stats-card:hover {
            border-color: rgba(129, 140, 248, 0.28);
            box-shadow: 0 14px 32px rgba(0, 0, 0, 0.48);
            background: rgba(30, 33, 46, 0.86);
        }

        .ios-card {
            background: rgba(255, 255, 255, 0.78);
            backdrop-filter: blur(20px) saturate(160%);
            -webkit-backdrop-filter: blur(20px) saturate(160%);
            border: 1px solid rgba(255, 255, 255, 0.65);
            border-radius: 22px;
            box-shadow: 0 4px 24px rgba(15, 23, 42, 0.04);
            transition: border-color 0.25s ease, box-shadow 0.25s ease;
            overflow: hidden;
        }
        .dark .ios-card {
            background: rgba(24, 26, 36, 0.68);
            border: 1px solid rgba(255, 255, 255, 0.08);
            box-shadow: 0 4px 24px rgba(0, 0, 0, 0.3);
        }
        .ios-card:hover {
            border-color: rgba(99, 102, 241, 0.22);
        }
        .dark .ios-card:hover {
            border-color: rgba(255, 255, 255, 0.14);
        }

        .sticky-header {
            position: sticky;
            top: 0;
            z-index: 15;
            background: rgba(248, 250, 252, 0.88);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
        }
        .dark .sticky-header {
            background: rgba(24, 26, 36, 0.88);
        }

        .bar-bg {
            position: absolute;
            top: 4px;
            bottom: 4px;
            left: 0;
            z-index: 0;
            background: linear-gradient(90deg, rgba(99, 102, 241, 0.08), rgba(99, 102, 241, 0.18));
            border-radius: 0 8px 8px 0;
            transition: width 0.7s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .dark .bar-bg {
            background: linear-gradient(90deg, rgba(129, 140, 248, 0.12), rgba(129, 140, 248, 0.26));
        }

        .data-row {
            position: relative;
            transition: background-color 0.18s ease;
        }
        .data-row::before {
            content: '';
            position: absolute;
            left: 0;
            top: 4px;
            bottom: 4px;
            width: 3px;
            background: #6366f1;
            opacity: 0;
            transition: opacity 0.18s ease;
            border-radius: 0 4px 4px 0;
        }
        .data-row:hover::before {
            opacity: 1;
        }

        #dbErrorOverlay, #loadingOverlay {
            position: fixed; inset: 0; z-index: 100; display: flex;
            justify-content: center; align-items: center; backdrop-filter: blur(10px);
            transition: opacity 0.25s ease;
        }
        #dbErrorOverlay { background: rgba(255,255,255,0.88); z-index: 200; opacity: 0; pointer-events: none; }
        .dark #dbErrorOverlay { background: rgba(0,0,0,0.88); }
        #dbErrorOverlay.show { opacity: 1; pointer-events: auto; }
        #loadingOverlay { background: rgba(244,245,249,0.75); }
        .dark #loadingOverlay { background: rgba(7,8,13,0.75); }
        #loadingOverlay.hidden { display: none; }

        .custom-scrollbar::-webkit-scrollbar,
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.35); border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(148, 163, 184, 0.55); }

        .fade-in-up { animation: fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; transform: translateY(14px); }
        @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }

        #theme-moon { display: block !important; }
        #theme-sun { display: none !important; }
        :root.dark #theme-moon { display: none !important; }
        :root.dark #theme-sun { display: block !important; }

        #dashToast {
            position: fixed;
            top: 24px;
            left: 50%;
            transform: translateX(-50%) translateY(-16px);
            z-index: 120;
            opacity: 0;
            pointer-events: none;
            transition: all 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28);
        }
        #dashToast.show {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }

        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
            }
        }
    </style>
`;
