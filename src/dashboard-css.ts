export const dashboardCss = `
    <style>
        body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; -webkit-font-smoothing: antialiased; }
        .tabular-nums { font-variant-numeric: tabular-nums; }

        .mesh-bg {
            background-color: #F6F7FB;
            background-image:
                radial-gradient(at 18% 8%, rgba(79, 70, 229, 0.08) 0px, transparent 52%),
                radial-gradient(at 86% 6%, rgba(20, 184, 166, 0.07) 0px, transparent 48%),
                radial-gradient(at 8% 72%, rgba(56, 189, 248, 0.06) 0px, transparent 50%);
            background-attachment: fixed;
            position: relative;
        }
        .dark .mesh-bg {
            background-color: #090C12;
            background-image:
                radial-gradient(at 22% 12%, rgba(99, 102, 241, 0.12) 0px, transparent 52%),
                radial-gradient(at 84% 8%, rgba(20, 184, 166, 0.08) 0px, transparent 48%);
        }

        .glass-panel {
            background: rgba(255, 255, 255, 0.92);
            backdrop-filter: blur(20px) saturate(160%);
            -webkit-backdrop-filter: blur(20px) saturate(160%);
            border: 1px solid rgba(15, 23, 42, 0.08);
            box-shadow: 0 2px 12px rgba(15, 23, 42, 0.05);
        }
        .dark .glass-panel {
            background: rgba(15, 19, 28, 0.92);
            border: 1px solid rgba(255, 255, 255, 0.09);
            box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
        }

        .stats-card {
            background: rgba(255, 255, 255, 0.86);
            backdrop-filter: blur(18px) saturate(150%);
            -webkit-backdrop-filter: blur(18px) saturate(150%);
            border: 1px solid rgba(15, 23, 42, 0.08);
            border-radius: 18px;
            box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03), 0 8px 24px -10px rgba(15, 23, 42, 0.07);
            transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease, border-color 0.22s ease;
        }
        .dark .stats-card {
            background: rgba(18, 22, 32, 0.78);
            border: 1px solid rgba(255, 255, 255, 0.08);
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.28);
        }
        .stats-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 26px -8px rgba(15, 23, 42, 0.10);
            border-color: rgba(79, 70, 229, 0.22);
            background: rgba(255, 255, 255, 0.96);
        }
        .dark .stats-card:hover {
            border-color: rgba(129, 140, 248, 0.26);
            box-shadow: 0 12px 26px rgba(0, 0, 0, 0.44);
            background: rgba(24, 29, 42, 0.88);
        }

        .ios-card {
            background: rgba(255, 255, 255, 0.86);
            backdrop-filter: blur(18px) saturate(150%);
            -webkit-backdrop-filter: blur(18px) saturate(150%);
            border: 1px solid rgba(15, 23, 42, 0.08);
            border-radius: 18px;
            box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03), 0 8px 24px -10px rgba(15, 23, 42, 0.07);
            transition: border-color 0.22s ease, box-shadow 0.22s ease;
            overflow: hidden;
        }
        .dark .ios-card {
            background: rgba(18, 22, 32, 0.78);
            border: 1px solid rgba(255, 255, 255, 0.08);
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        }
        .ios-card:hover {
            border-color: rgba(79, 70, 229, 0.20);
        }
        .dark .ios-card:hover {
            border-color: rgba(255, 255, 255, 0.14);
        }

        .sticky-header {
            position: sticky;
            top: 0;
            z-index: 15;
            background: rgba(248, 250, 252, 0.94);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
        }
        .dark .sticky-header {
            background: rgba(18, 22, 32, 0.94);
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
