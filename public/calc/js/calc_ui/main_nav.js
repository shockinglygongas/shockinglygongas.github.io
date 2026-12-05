(function () {
    let currentMainPageView = "calculator";
    let mainNavInitialized = false;
    const MAIN_PAGE_VIEW_QUERY_PARAM = "view";
    function hasMainNavShell() {
        return !!document.getElementById("main-view-tabs");
    }

    function updateMainPageTitle(title) {
        const titleEl = document.getElementById("rom-title");
        if (!titleEl) {
            return;
        }
        titleEl.textContent = window.getCalcDisplayTitle(title) || "";
        titleEl.style.display = title ? "block" : "none";
    }

    function updateBodyViewClasses(viewName) {
        document.body.classList.remove(
            "main-page-calculator-view",
            "main-page-dex-view",
            "main-page-map-view",
            "main-page-box-view",
            "main-page-fragsheet-view",
            "main-page-battle-log-view"
        );
        document.body.classList.add(`main-page-${viewName}-view`);
    }

    function setActiveMainTab(viewName) {
        document.querySelectorAll(".main-view-tab[data-view]").forEach((tab) => {
            tab.classList.toggle("active", tab.getAttribute("data-view") === viewName);
        });
    }

    function setMainViewMenuOpen(isOpen) {
        const mainTabs = document.getElementById("main-view-tabs");
        const menuToggle = document.getElementById("main-view-menu-toggle");
        if (!mainTabs || !menuToggle) {
            return;
        }
        mainTabs.classList.toggle("main-view-tabs-open", isOpen);
        menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
        menuToggle.setAttribute("aria-label", isOpen ? "Close view menu" : "Open view menu");
    }

    function setViewVisibility(viewName) {
        const calculatorView = document.getElementById("calculator-view");
        const dexView = document.getElementById("dex-view");
        const mapView = document.getElementById("map-view");
        const fragsheetShell = document.getElementById("fragsheet-shell");
        const boxView = document.getElementById("box-view");

        if (calculatorView) {
            calculatorView.style.display = viewName === "calculator" ? "block" : "none";
        }
        if (dexView) {
            dexView.style.display = viewName === "dex" ? "block" : "none";
        }
        if (mapView) {
            mapView.style.display = viewName === "map" ? "block" : "none";
        }
        if (fragsheetShell) {
            fragsheetShell.style.display = (viewName === "fragsheet" || viewName === "battle-log") ? "block" : "none";
        }
        if (boxView) {
            boxView.style.display = viewName === "box" ? "block" : "none";
        }
    }

    function ensureFragsheetShellInitialized() {
        if (typeof window.ensureFragsheetControlsInitialized === "function") {
            window.ensureFragsheetControlsInitialized();
        }
        if (typeof window.ensureBattleLogUiInitialized === "function") {
            window.ensureBattleLogUiInitialized();
        }
    }

    function ensureFragsheetGridReady() {
        if (typeof window.ensureFragsheetGridInitialized !== "function") {
            return null;
        }
        return window.ensureFragsheetGridInitialized();
    }

    function setEmbeddedMode(mode) {
        if (typeof window.setEmbeddedFragsheetMode === "function") {
            window.setEmbeddedFragsheetMode(mode);
        }
    }

    function isBattleLogAvailable() {
        return typeof window.isBattleLogEnabledForTitle === "function" && window.isBattleLogEnabledForTitle();
    }

    function isFragsheetAvailable() {
        return true;
    }

    function normalizeRequestedView(viewName) {
        const requested = String(viewName || "calculator");
        // Evergreen: Box, Fragsheet and Battle Log are hidden for now (their header tabs are removed from index.html).
        if (["box", "fragsheet", "battle-log"].includes(requested)) {
            return "calculator";
        }
        if (requested === "battle-log" && !isBattleLogAvailable()) {
            return isFragsheetAvailable() ? "fragsheet" : "calculator";
        }
        if (requested === "fragsheet" && !isFragsheetAvailable()) {
            return "calculator";
        }
        if (["calculator", "dex", "map", "box", "fragsheet", "battle-log"].includes(requested)) {
            return requested;
        }
        return "calculator";
    }

    function getMainPageViewUrl(viewName) {
        const url = new URL(window.location.href);
        url.searchParams.set(MAIN_PAGE_VIEW_QUERY_PARAM, viewName);
        return url;
    }

    function getRequestedMainPageViewFromUrl() {
        const url = new URL(window.location.href);
        return url.searchParams.get(MAIN_PAGE_VIEW_QUERY_PARAM);
    }

    function getHistoryStateForView(viewName) {
        const previousState = window.history && window.history.state && typeof window.history.state === "object"
            ? window.history.state
            : {};
        return {
            ...previousState,
            mainPageView: viewName
        };
    }

    function syncHistoryForMainPageView(viewName, replaceHistory) {
        if (!window.history || typeof window.history.pushState !== "function" || typeof window.history.replaceState !== "function") {
            return;
        }

        const url = getMainPageViewUrl(viewName);
        const nextState = getHistoryStateForView(viewName);
        const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        const nextUrl = `${url.pathname}${url.search}${url.hash}`;

        if (replaceHistory || currentUrl === nextUrl) {
            window.history.replaceState(nextState, "", nextUrl);
            return;
        }

        window.history.pushState(nextState, "", nextUrl);
    }

    function getInitialMainPageView() {
        const requestedFromUrl = getRequestedMainPageViewFromUrl();
        if (requestedFromUrl) {
            return requestedFromUrl;
        }

        const stateView = window.history && window.history.state && typeof window.history.state === "object"
            ? window.history.state.mainPageView
            : null;
        return stateView || "calculator";
    }

    function setMainPageView(viewName, options) {
        if (!hasMainNavShell()) {
            return null;
        }

        const settings = options && typeof options === "object" ? options : {};
        const nextView = normalizeRequestedView(viewName);
        ensureFragsheetShellInitialized();

        if (nextView === "fragsheet") {
            ensureFragsheetGridReady();
            setEmbeddedMode("fragsheet");
        } else if (nextView === "battle-log") {
            setEmbeddedMode("battle-log");
        } else if (nextView === "dex") {
            if (typeof window.ensureDexViewLoaded === "function") {
                window.ensureDexViewLoaded();
            }
        } else if (nextView === "map") {
            if (typeof window.ensureMapViewLoaded === "function") {
                window.ensureMapViewLoaded();
            }
        } else if (nextView === "box") {
            if (typeof window.renderBoxView === "function") {
                window.renderBoxView(true);
            }
        } else if (document.body.classList.contains("battle-log-mode")) {
            setEmbeddedMode("fragsheet");
        }

        currentMainPageView = nextView;
        setActiveMainTab(nextView);
        setViewVisibility(nextView);
        updateBodyViewClasses(nextView);

        if (!settings.skipHistory) {
            syncHistoryForMainPageView(nextView, settings.replaceHistory === true);
        }

        return nextView;
    }

    function updateMainPageHeaderState(options) {
        const state = options || {};
        if (typeof state.title === "string") {
            updateMainPageTitle(state.title);
        }

        const mainTabs = document.getElementById("main-view-tabs");
        const showMainNav = state.showMainNav !== false;
        if (mainTabs) {
            mainTabs.classList.toggle("main-view-tabs-hidden", !showMainNav);
        }

        const dexTab = document.getElementById("main-nav-dex");
        if (dexTab) {
            dexTab.style.display = state.showDex ? "inline-flex" : "none";
            // Evergreen uses its own in-page Pokédex (js/calc_ui/evergreen_dex.js).
            dexTab.textContent = state.title === "Evergreen" ? "Pokédex" : "Dex";
        }

        const fragsheetTab = document.querySelector('.main-view-tab[data-view="fragsheet"]');
        const showFragsheet = state.showFragsheet !== false;
        if (fragsheetTab) {
            fragsheetTab.style.display = showFragsheet ? "inline-flex" : "none";
        }

        const battleLogTab = document.getElementById("main-nav-battle-log");
        if (battleLogTab) {
            battleLogTab.style.display = state.showBattleLog ? "inline-flex" : "none";
        }

        if (currentMainPageView === "fragsheet" && !showFragsheet) {
            setMainPageView("calculator", { replaceHistory: true });
        } else if (currentMainPageView === "battle-log" && !state.showBattleLog) {
            setMainPageView(showFragsheet ? "fragsheet" : "calculator", { replaceHistory: true });
        }
    }

    function initializeMainNav() {
        if (mainNavInitialized || !hasMainNavShell()) {
            return;
        }
        mainNavInitialized = true;

        document.querySelectorAll(".main-view-tab[data-view]").forEach((tab) => {
            tab.addEventListener("click", function () {
                setMainPageView(this.getAttribute("data-view"));
                setMainViewMenuOpen(false);
            });
        });

        const menuToggle = document.getElementById("main-view-menu-toggle");
        if (menuToggle) {
            menuToggle.addEventListener("click", function (event) {
                event.stopPropagation();
                setMainViewMenuOpen(this.getAttribute("aria-expanded") !== "true");
            });
        }

        document.addEventListener("click", function (event) {
            const mainTabs = document.getElementById("main-view-tabs");
            const menuToggle = document.getElementById("main-view-menu-toggle");
            if (!mainTabs || !menuToggle || menuToggle.getAttribute("aria-expanded") !== "true") {
                return;
            }
            if (mainTabs.contains(event.target) || menuToggle.contains(event.target)) {
                return;
            }
            setMainViewMenuOpen(false);
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                setMainViewMenuOpen(false);
            }
        });

        window.addEventListener("popstate", function (event) {
            const stateView = event && event.state && typeof event.state === "object"
                ? event.state.mainPageView
                : null;
            const requestedView = stateView || getRequestedMainPageViewFromUrl() || "calculator";
            setMainPageView(requestedView, { skipHistory: true });
        });

        ensureDashboardLink();
        updateMainPageTitle(window.TITLE);
        setMainPageView(getInitialMainPageView(), { replaceHistory: true });
    }

    window.setMainPageView = setMainPageView;
    window.getCurrentMainPageView = function () {
        return currentMainPageView;
    };
    window.updateMainPageHeaderState = updateMainPageHeaderState;
    window.updateMainPageTitle = updateMainPageTitle;

    document.addEventListener("DOMContentLoaded", initializeMainNav);
})();
