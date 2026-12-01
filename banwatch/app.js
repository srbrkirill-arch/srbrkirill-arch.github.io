(() => {
  const APP_BUILD = "20261201-6";

  const ISO2_COUNTRY_NAMES = {
    AR: "Argentina", AT: "Austria", AU: "Australia", BA: "Bosnia and Herzegovina",
    BE: "Belgium", BG: "Bulgaria", BO: "Bolivia", BR: "Brazil", BY: "Belarus",
    BZ: "Belize", CA: "Canada", CH: "Switzerland", CL: "Chile", CN: "China",
    CO: "Colombia", CR: "Costa Rica", CU: "Cuba", CY: "Cyprus", CZ: "Czechia",
    DE: "Germany", DK: "Denmark", DO: "Dominican Republic", EC: "Ecuador",
    EE: "Estonia", ES: "Spain", FI: "Finland", FR: "France", GB: "United Kingdom",
    GR: "Greece", GT: "Guatemala", GY: "Guyana", HN: "Honduras", HR: "Croatia",
    HU: "Hungary", ID: "Indonesia", IE: "Ireland", IN: "India", IR: "Iran",
    IS: "Iceland", IT: "Italy", JM: "Jamaica", JP: "Japan", KR: "South Korea",
    LI: "Liechtenstein", LT: "Lithuania", LU: "Luxembourg", LV: "Latvia",
    MD: "Moldova", ME: "Montenegro", MK: "North Macedonia", MT: "Malta",
    MX: "Mexico", MY: "Malaysia", NL: "Netherlands", NO: "Norway",
    NZ: "New Zealand", PA: "Panama", PE: "Peru", PH: "Philippines",
    PK: "Pakistan", PL: "Poland", PT: "Portugal", PY: "Paraguay",
    RO: "Romania", RS: "Serbia", RU: "Russia", SE: "Sweden", SG: "Singapore",
    SI: "Slovenia", SK: "Slovakia", SR: "Suriname", SV: "El Salvador",
    TH: "Thailand", TR: "Turkey", TW: "Taiwan", UA: "Ukraine",
    UK: "United Kingdom", US: "United States", UY: "Uruguay", VE: "Venezuela",
    VN: "Vietnam",
  };

  const CANONICAL_COUNTRY_MAP = {
    "Viet Nam": "Vietnam",
    "Korea (Republic of)": "South Korea",
    "Republic of Korea": "South Korea",
    "Slovak Republic": "Slovakia",
    "Chinese Taipei": "Taiwan",
    "United Kingdom in respect of Northern Ireland": "United Kingdom",
    "England": "United Kingdom",
    "UK": "United Kingdom",
    "The Netherlands": "Netherlands",
    "People's Republic of China": "China",
    "China (People's Republic of)": "China",
    "United States of America": "United States",
    "United State": "United States",
    "USA": "United States",
    "US": "United States",
    "US (Pre-Publication)": "United States",
    "Bolivia (Plurinational State of)": "Bolivia",
    "РОССИЯ": "Russia",
    "Россия": "Russia",
    "RU": "Russia",
    "Türkiye": "Turkey",
    "Unknown": "unknown",
    "Not specified": "unknown",
    "Не установлено Не установлено": "unknown",
    "Не установлено": "unknown",
    "Не указано": "unknown",
    "Неизвестно": "unknown",
  };

  function normalizeJurisdiction(raw) {
    let s = String(raw || "").trim();
    if (!s) return "";
    const euMatch = s.match(/^EU\s*\((.+)\)$/i);
    if (euMatch) s = euMatch[1].trim();
    if (s.toUpperCase() === "US (PRE-PUBLICATION)") return "United States";
    if (s.length === 2 && ISO2_COUNTRY_NAMES[s.toUpperCase()]) {
      return ISO2_COUNTRY_NAMES[s.toUpperCase()];
    }
    return CANONICAL_COUNTRY_MAP[s] || s;
  }

  function normalizeOriginCountry(raw) {
    const s = String(raw || "").trim();
    if (!s) return "unknown";
    const parts = s.split(/\s*,\s*(?![^(]*\))/).map((p) => p.trim()).filter(Boolean);
    const out = [];
    const seen = new Set();
    parts.forEach((p) => {
      if (/\/import$/i.test(p)) return;
      let norm = p.length === 2 && ISO2_COUNTRY_NAMES[p.toUpperCase()]
        ? ISO2_COUNTRY_NAMES[p.toUpperCase()]
        : (CANONICAL_COUNTRY_MAP[p] || p);
      if (!norm || norm.toLowerCase() === "unknown") return;
      const key = norm.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push(norm);
      }
    });
    return out.length ? out.join(", ") : "unknown";
  }

  const SOURCE_LABELS = {
    ALL: "All Sources",
    EU_SAFETY_GATE: "EU Safety Gate (EU27+EEA)",
    OECD_GLOBAL: "OECD Global (RSS)",
    OECD_SEARCH_BACKFILL: "OECD Country Recalls",
    FR_RAPPELCONSO: "France RappelConso",
    IE_FSAI: "Ireland FSAI",
    UK_OPSS: "UK OPSS (Non-Food)",
    UK_FSA: "UK FSA (Food)",
    CH_RECALLSWISS: "Switzerland RecallSwiss",
    RS_NEPRO: "Serbia NEPRO",
    BY_GSKP: "Belarus Gosstandart",
    RU_ZPP: "Russia Rospotrebnadzor",
    MD_ANSA: "Moldova ANSA",
    ME_POTROSAC: "Montenegro Potrosac",
    BA_FSA: "Bosnia & Herz. FSA",
    MK_FVA: "North Macedonia FVA",
    TR_GUBIS: "Turkey GUBIS",
    US_CPSC: "US CPSC",
    US_FDA: "US FDA (Recalls/Food/MedWatch)",
    US_NHTSA: "US NHTSA (Vehicles)",
    US_USCG: "US Coast Guard (Boating)",
    US_NY_AG: "NY Agriculture (Food Alerts)",
    US_USDA_FSIS: "US USDA FSIS",
    US_FEDERAL_REGISTER_PI: "US Federal Register",
    ES_AESAN: "Spain AESAN (Food)",
    ES_AEMPS: "Spain AEMPS (Pharma)",
    AU_FSANZ: "Australia FSANZ (Food)",
    AU_TGA: "Australia TGA (Pharma/Devices)",
    NZ_PSNZ: "New Zealand Product Safety",
    NZ_MEDSAFE: "New Zealand Medsafe",
    SG_SFA: "Singapore Food Agency (SFA)",
    CA_HEALTH: "Canada Recalls (Open)",
    MX_PROFECO: "Mexico PROFECO",
    DO_PROCONSUMIDOR: "Dominican Rep. ProConsumidor",
    HN_ARSA: "Honduras ARSA",
    CU_CECMED: "Cuba CECMED",
    BZ_BAHA: "Belize BAHA",
    AR_ANMAT: "Argentina ANMAT",
    BO_AGEMED: "Bolivia AGEMED",
    VE_INHRR: "Venezuela INHRR",
    GY_GNBS: "Guyana GNBS",
    SR_GOV: "Suriname Gov",
    ID_BPOM: "Indonesia BPOM",
    PH_FDA: "Philippines FDA",
    JP_CAA: "Japan CAA",
    CN_SAMR_DPRC: "China SAMR",
    KR_CONSUMER24: "South Korea Consumer24",
    PK_DRAP: "Pakistan DRAP",
    AU_ACCC: "Australia ACCC",
    OONI_CONFIRMED_BLOCK: "OONI Digital Blocks",
  };

  const WATCHLIST_KEY = "banwatch_watchlist_v1";
  const WATCHLIST_V2_KEY = "banwatch_watchlist_v2";
  const SAVED_KEY = "banwatch_saved_v1";
  const SCAN_HISTORY_KEY = "banwatch_scans_v1";
  const PRO_MODE_KEY = "banwatch_pro_preview_v1";
  const MARKET_KEY = "banwatch_market_v1";
  const VIEW_KEY = "banwatch_view_mode_v1";
  const FREE_WATCHLIST_LIMIT = 5;

  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveStorage(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function loadInitialWatchlist() {
    const v2 = loadStorage(WATCHLIST_V2_KEY, null);
    if (Array.isArray(v2)) {
      return v2.filter((item) => item && item.value).slice(0, 50);
    }
    const v1 = loadStorage(WATCHLIST_KEY, null);
    if (Array.isArray(v1)) {
      return v1.filter(Boolean).slice(0, 12).map((kw) => ({ type: "keyword", value: String(kw) }));
    }
    return [
      { type: "brand", value: "Amazon" },
      { type: "keyword", value: "lithium" },
      { type: "keyword", value: "cadmium" },
    ];
  }

  const savedMarket = loadStorage(MARKET_KEY, {}) || {};
  const LEGACY_COUNTRY_ALIAS = {
    US: "United States",
    UK: "United Kingdom",
  };
  const normalizeLegacyMarket = (val) => LEGACY_COUNTRY_ALIAS[val] || val;

  const state = {
    alerts: [],
    analytics: {},
    generatedAt: "",
    refMaxMs: Date.now(),
    source: "ALL",
    region: "ALL",
    channel: "ALL",
    manufacturer: "ALL",
    origin: "ALL",
    trigger: "ALL",
    minScore: 0,
    photosOnly: false,
    barcodesOnly: false,
    watchlistOnly: false,
    savedOnly: false,
    proPreview: Boolean(loadStorage(PRO_MODE_KEY, false)),
    marketMode: savedMarket.mode === "home" ? "home" : "all",
    homeMarket: normalizeLegacyMarket(savedMarket.home || "Europe"),
    travelPass: normalizeLegacyMarket(savedMarket.travelPass || ""),
    travelUntilMs: Number(savedMarket.travelUntilMs || 0),
    savedIds: new Set(Array.isArray(loadStorage(SAVED_KEY, [])) ? loadStorage(SAVED_KEY, []) : []),
    scanHistory: Array.isArray(loadStorage(SCAN_HISTORY_KEY, [])) ? loadStorage(SCAN_HISTORY_KEY, []) : [],
    spikeRegion: "ALL",
    spikeDir: "ALL",
    watchlist: loadInitialWatchlist(),
    mainTab: "recalls",
    moreFiltersOpen: false,
    viewMode: loadStorage(VIEW_KEY, "cards") === "table" ? "table" : "cards",
    sortField: "score",
    sortDir: "desc",
    query: "",
    visibleLimit: 150,
    filtered: [],
    selectedIndex: -1,
    selected: null,
    subRegions: new Set(),
    subCategories: new Set(),
    subSources: new Set(),
    subQuietDays: new Set(),
    subDelivery: "Telegram Bot",
    subBatching: "instant",
    subQuietStart: "22:00",
    subQuietEnd: "07:00",
    subMinScore: 70,
    subKeyword: "",
    subPreviewRule: null,
    bulkMatches: [],
    posterAlert: null,
    pendingRecordId: "",
  };

  const el = {
    navTabRecalls: document.getElementById("nav-tab-recalls"),
    navTabInsights: document.getElementById("nav-tab-insights"),
    panelRecalls: document.getElementById("panel-recalls"),
    panelInsights: document.getElementById("panel-insights"),
    navGetAlertsBtn: document.getElementById("nav-get-alerts-btn"),
    toggleMoreFiltersBtn: document.getElementById("toggle-more-filters-btn"),
    moreFiltersBadge: document.getElementById("more-filters-badge"),
    moreFiltersPanel: document.getElementById("more-filters-panel"),
    metaUpdated: document.getElementById("meta-updated"),
    metaCount: document.getElementById("meta-count"),
    visibleCount: document.getElementById("visible-count"),
    kpiFiltered: document.getElementById("kpi-filtered"),
    kpiTotalSub: document.getElementById("kpi-total-sub"),
    kpiWeekly: document.getElementById("kpi-weekly"),
    kpiJurisdictions: document.getElementById("kpi-jurisdictions"),
    kpiPhotos: document.getElementById("kpi-photos"),
    kpiGtin: document.getElementById("kpi-gtin"),
    kpiVelocityDelta: document.getElementById("kpi-velocity-delta"),
    velocitySparkline: document.getElementById("velocity-sparkline"),
    searchInput: document.getElementById("search-input"),
    openScannerBtn: document.getElementById("open-scanner-btn"),
    watchlistTypeSelect: document.getElementById("watchlist-type-select"),
    addWatchlistBtn: document.getElementById("add-watchlist-btn"),
    watchlistTierBadge: document.getElementById("watchlist-tier-badge"),
    toggleProModeBtn: document.getElementById("toggle-pro-mode-btn"),
    watchlistPills: document.getElementById("watchlist-pills"),
    watchlistMatchCount: document.getElementById("watchlist-match-count"),
    savedCount: document.getElementById("saved-count"),
    clearSearch: document.getElementById("clear-search"),
    activeStreamsCount: document.getElementById("active-streams-count"),
    sourceTabs: document.getElementById("source-tabs"),
    spikeRegionFilter: document.getElementById("spike-region-filter"),
    spikeDirTabs: document.getElementById("spike-dir-tabs"),
    spikeList: document.getElementById("spike-list"),
    channelBars: document.getElementById("channel-bars"),
    clusterBars: document.getElementById("cluster-bars"),
    earlyLagList: document.getElementById("early-lag-list"),
    marketModeAll: document.getElementById("market-mode-all"),
    marketModeHome: document.getElementById("market-mode-home"),
    homeMarketSelect: document.getElementById("home-market-select"),
    travelPassSelect: document.getElementById("travel-pass-select"),
    travelPassStatus: document.getElementById("travel-pass-status"),
    viewTableBtn: document.getElementById("view-table-btn"),
    viewCardsBtn: document.getElementById("view-cards-btn"),
    regionFilter: document.getElementById("region-filter"),
    channelFilter: document.getElementById("channel-filter"),
    manufacturerFilter: document.getElementById("manufacturer-filter"),
    originFilter: document.getElementById("origin-filter"),
    triggerFilter: document.getElementById("trigger-filter"),
    scoreFilter: document.getElementById("score-filter"),
    photoOnlyFilter: document.getElementById("photo-only-filter"),
    barcodeOnlyFilter: document.getElementById("barcode-only-filter"),
    watchlistOnlyFilter: document.getElementById("watchlist-only-filter"),
    savedOnlyFilter: document.getElementById("saved-only-filter"),
    shareViewBtn: document.getElementById("share-view-btn"),
    feedSection: document.getElementById("feed-section"),
    activeFiltersBar: document.getElementById("active-filters-bar"),
    tableFrame: document.getElementById("table-frame"),
    feedTbody: document.getElementById("feed-tbody"),
    cardsGrid: document.getElementById("cards-grid"),
    emptyState: document.getElementById("empty-state"),
    loadMoreWrap: document.getElementById("load-more-wrap"),
    loadMoreBtn: document.getElementById("load-more-btn"),
    exportCsvBtn: document.getElementById("export-csv-btn"),
    drawerBackdrop: document.getElementById("drawer-backdrop"),
    drawerPrev: document.getElementById("drawer-prev"),
    drawerNext: document.getElementById("drawer-next"),
    drawerClose: document.getElementById("drawer-close"),
    drawerSource: document.getElementById("drawer-source"),
    drawerTitle: document.getElementById("drawer-title"),
    drawerGallery: document.getElementById("drawer-gallery"),
    drawerMeta: document.getElementById("drawer-meta"),
    drawerReason: document.getElementById("drawer-reason"),
    drawerIdentifiers: document.getElementById("drawer-identifiers"),
    drawerSoldAt: document.getElementById("drawer-sold-at"),
    drawerRemedy: document.getElementById("drawer-remedy"),
    drawerAction: document.getElementById("drawer-action"),
    drawerTriggers: document.getElementById("drawer-triggers"),
    drawerLink: document.getElementById("drawer-link"),
    drawerSaveBtn: document.getElementById("drawer-save-btn"),
    drawerPrintBtn: document.getElementById("drawer-print-btn"),
    drawerShareBtn: document.getElementById("drawer-share-btn"),
    drawerCopy: document.getElementById("drawer-copy"),
    scannerBackdrop: document.getElementById("scanner-backdrop"),
    scannerClose: document.getElementById("scanner-close"),
    scannerCodeInput: document.getElementById("scanner-code-input"),
    scannerLookupBtn: document.getElementById("scanner-lookup-btn"),
    scannerCamBtn: document.getElementById("scanner-cam-btn"),
    scannerStopBtn: document.getElementById("scanner-stop-btn"),
    scannerFileInput: document.getElementById("scanner-file-input"),
    scannerWatchBtn: document.getElementById("scanner-watch-btn"),
    scannerVideoWrap: document.getElementById("scanner-video-wrap"),
    scannerVideo: document.getElementById("scanner-video"),
    scannerStatus: document.getElementById("scanner-status"),
    scannerResult: document.getElementById("scanner-result"),
    scannerClearHistory: document.getElementById("scanner-clear-history"),
    scannerHistoryList: document.getElementById("scanner-history-list"),
    powerToolTabs: document.getElementById("power-tool-tabs"),
    bulkInput: document.getElementById("bulk-input"),
    bulkRunBtn: document.getElementById("bulk-run-btn"),
    bulkFileInput: document.getElementById("bulk-file-input"),
    bulkSampleBtn: document.getElementById("bulk-sample-btn"),
    bulkExportBtn: document.getElementById("bulk-export-btn"),
    bulkSummary: document.getElementById("bulk-summary"),
    bulkResults: document.getElementById("bulk-results"),
    riskOrigin: document.getElementById("risk-origin"),
    riskChannel: document.getElementById("risk-channel"),
    riskCategory: document.getElementById("risk-category"),
    riskCalcBtn: document.getElementById("risk-calc-btn"),
    riskFilterBtn: document.getElementById("risk-filter-btn"),
    riskOutput: document.getElementById("risk-output"),
    ingInput: document.getElementById("ing-input"),
    ingCheckBtn: document.getElementById("ing-check-btn"),
    ingSampleBtn: document.getElementById("ing-sample-btn"),
    ingOutput: document.getElementById("ing-output"),
    posterUseTopBtn: document.getElementById("poster-use-top-btn"),
    posterPrintBtn: document.getElementById("poster-print-btn"),
    posterStatus: document.getElementById("poster-status"),
    posterPreview: document.getElementById("poster-preview"),
    printSheetRoot: document.getElementById("print-sheet-root"),
    webhookFormat: document.getElementById("webhook-format"),
    webhookCopyUrlBtn: document.getElementById("webhook-copy-url-btn"),
    webhookRefreshBtn: document.getElementById("webhook-refresh-btn"),
    webhookCopyPayloadBtn: document.getElementById("webhook-copy-payload-btn"),
    webhookPreviewCode: document.getElementById("webhook-preview-code"),
    guidesGrid: document.getElementById("guides-grid"),
    subRegionPills: document.getElementById("sub-region-pills"),
    subCategoryPills: document.getElementById("sub-category-pills"),
    subSourcePills: document.getElementById("sub-source-pills"),
    subRegionsClear: document.getElementById("sub-regions-clear"),
    subCategoriesClear: document.getElementById("sub-categories-clear"),
    subSourcesClear: document.getElementById("sub-sources-clear"),
    subDelivery: document.getElementById("sub-delivery"),
    subBatching: document.getElementById("sub-batching"),
    subQuietStart: document.getElementById("sub-quiet-start"),
    subQuietEnd: document.getElementById("sub-quiet-end"),
    subQuietDays: document.getElementById("sub-quiet-days"),
    subMinScore: document.getElementById("sub-min-score"),
    subKeyword: document.getElementById("sub-keyword"),
    subMatchCount: document.getElementById("sub-match-count"),
    subMatchMeta: document.getElementById("sub-match-meta"),
    subPreviewBtn: document.getElementById("sub-preview-btn"),
    subPayBtn: document.getElementById("sub-pay-btn"),
    subEmailBtn: document.getElementById("sub-email-btn"),
    subCopyBtn: document.getElementById("sub-copy-btn"),
  };

  function esc(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function safeUrl(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    let resolved = "";
    if (/^https?:\/\//i.test(s)) resolved = s;
    else if (/^www\.[a-z0-9.-]+\.[a-z]{2,}/i.test(s)) resolved = `https://${s}`;
    if (!resolved) return "";
    resolved = resolved.replace(/ /g, "%20");
    if (/^https?:\/\/policiesapplications\.oecd\.org(?:\/|$)/i.test(resolved)) return "";
    return resolved;
  }

  function matchesTokenizedQuery(haystack, rawQuery) {
    const tokens = String(rawQuery || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return true;
    return tokens.every((t) => haystack.includes(t));
  }

  async function copyToClipboard(text) {
    const str = String(text ?? "");
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(str);
        return true;
      }
    } catch (_) {}
    try {
      const ta = document.createElement("textarea");
      ta.value = str;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  function scoreClass(score) {
    if (score >= 90) return "score-crit";
    if (score >= 70) return "score-high";
    return "score-mid";
  }

  function riskLabel(score) {
    if (score >= 90) return "High Risk";
    if (score >= 70) return "Important";
    return "Safety Notice";
  }

  function switchMainTab(tab, scrollTargetEl = null) {
    const nextTab = tab === "insights" ? "insights" : "recalls";
    state.mainTab = nextTab;
    const isRecalls = nextTab === "recalls";
    el.panelRecalls?.classList.toggle("hidden", !isRecalls);
    el.panelInsights?.classList.toggle("hidden", isRecalls);
    el.navTabRecalls?.classList.toggle("active", isRecalls);
    el.navTabRecalls?.setAttribute("aria-selected", String(isRecalls));
    el.navTabInsights?.classList.toggle("active", !isRecalls);
    el.navTabInsights?.setAttribute("aria-selected", String(!isRecalls));
    syncUrlState();
    if (scrollTargetEl) {
      requestAnimationFrame(() => scrollTargetEl.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }

  function updateMoreFiltersBadge() {
    let cnt = 0;
    if (state.channel !== "ALL") cnt += 1;
    if (state.manufacturer !== "ALL") cnt += 1;
    if (state.origin !== "ALL") cnt += 1;
    if (state.trigger !== "ALL") cnt += 1;
    if (state.minScore > 0) cnt += 1;
    if (state.barcodesOnly) cnt += 1;
    if (state.watchlistOnly) cnt += 1;
    if (el.moreFiltersBadge) {
      el.moreFiltersBadge.textContent = String(cnt);
      el.moreFiltersBadge.classList.toggle("hidden", cnt === 0);
    }
  }

  function parseDateMs(raw) {
    const s = String(raw || "").trim().slice(0, 10);
    let y, m, d;
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      [y, m, d] = s.split("-").map(Number);
    } else if (/^\d{2}[-./]\d{2}[-./]\d{4}$/.test(s)) {
      [d, m, y] = s.split(/[-./]/).map(Number);
    } else {
      return null;
    }
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
    return dt.getTime();
  }

  function extractCleanRetailers(a) {
    const out = [];
    const seen = new Set();
    const add = (name) => {
      let clean = String(name || "").trim();
      if (!clean) return;
      // Unwrap nested Other(...) wrappers
      clean = clean.replace(/^Other\s*\(/i, "").replace(/\)+$/, "").trim();
      // If a URL is embedded (e.g. "Irish Distributor: https://..." or "www.kaufland.de - https://..."), extract clean domain
      const urlMatch = clean.match(/https?:\/\/(?:www\.)?([a-z0-9.-]+\.[a-z]{2,})/i);
      if (urlMatch) {
        const beforeUrl = clean.slice(0, clean.indexOf(urlMatch[0])).replace(/[-:(,\s]+$/, "").trim();
        clean = beforeUrl && beforeUrl.length >= 2 && !/^(other|https?|irish distributor|website|url)$/i.test(beforeUrl)
          ? beforeUrl.replace(/^https?:\/\/(?:www\.)?/i, "").replace(/\/.*$/, "")
          : urlMatch[1];
      } else {
        clean = clean
          .replace(/\s*\([^)]*$/, "")
          .replace(/\s*\([^)]*\)/g, "")
          .replace(/^https?:\/\/(?:www\.)?/i, "")
          .replace(/^www\./i, "")
          .split("/")[0]
          .replace(/^[(\s,;-]+|[)\s,;-]+$/g, "")
          .trim();
      }
      if (
        !clean ||
        clean.length < 2 ||
        clean.length > 48 ||
        /^\d+$/.test(clean) ||
        /^https?:?$/i.test(clean) ||
        /^(other|none|unknown|not specified|n\/a|-)$/i.test(clean)
      ) {
        return;
      }
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push(clean);
      }
    };

    (a.channels || []).forEach(add);
    const rawSold = String(a.sold_at || "");
    if (rawSold) {
      rawSold.split(/\s+\/(?:\s|$)|[;|¤]+/).forEach((tok) => {
        const trimmed = tok.trim().replace(/\s*\/\s*$/, "");
        if (!trimmed) return;
        const mOther = trimmed.match(/^Other\s*\((.+?)\)?$/i);
        if (mOther) {
          add(mOther[1]);
          return;
        }
        const mNamed = trimmed.match(/^([A-Za-z0-9 &.'-]+?)\s*\(/);
        if (mNamed && mNamed[1].trim().toLowerCase() !== "other") {
          add(mNamed[1]);
          return;
        }
        if (trimmed.length <= 48) add(trimmed);
      });
    }
    return out.slice(0, 6);
  }

  function prepareAlerts(rawAlerts) {
    const nowCap = Date.now() + 86400000;
    let maxMs = 0;
    const prepared = rawAlerts.map((a) => {
      a.jurisdiction = normalizeJurisdiction(a.jurisdiction);
      a.origin_country = normalizeOriginCountry(a.origin_country);
      const ms = parseDateMs(a.published_date);
      if (ms && ms <= nowCap && ms > maxMs) maxMs = ms;
      a._ms = ms || 0;
      a._retailers = extractCleanRetailers(a);
      a._retailerStr = a._retailers.join(", ");
      a._hay = `${a.title} ${a.manufacturer} ${a.ban_reason} ${a.category} ${a.hazard_type} ${a.origin_country} ${a.jurisdiction} ${a.region || ""} ${a._retailerStr} ${a.sold_at || ""} ${a.batch_or_model || ""} ${(a.barcodes || []).join(" ")} ${(a.channels || []).join(" ")} ${a.action_taken} ${(a.triggers || []).join(" ")} ${a.record_id}`.toLowerCase();
      return a;
    });
    state.refMaxMs = maxMs || Date.now();
    return prepared;
  }

  const VIN_WMI_MAP = {
    "1HG": "Honda", "JHM": "Honda", "2HG": "Honda", "5FN": "Honda", "5J6": "Honda",
    "1FA": "Ford", "1FT": "Ford", "3FA": "Ford", "1FM": "Ford", "2FM": "Ford",
    "1G1": "Chevrolet", "1GC": "Chevrolet",
    "1C4": "Jeep", "1J4": "Jeep",
    "5YJ": "Tesla", "7SA": "Tesla", "LRW": "Tesla", "XP7": "Tesla",
    "WBA": "BMW", "WBS": "BMW", "WBY": "BMW", "5UX": "BMW",
    "WDB": "Mercedes-Benz", "WDD": "Mercedes-Benz", "W1K": "Mercedes-Benz",
    "WAU": "Audi", "WVW": "Volkswagen", "3VW": "Volkswagen",
    "JT2": "Toyota", "JTD": "Toyota", "JTM": "Toyota", "2T3": "Toyota", "4T1": "Toyota", "5TD": "Toyota", "5YF": "Toyota",
    "KMH": "Hyundai", "KM8": "Hyundai", "5NM": "Hyundai",
    "KNA": "Kia", "KNM": "Kia", "5XY": "Kia",
    "YV1": "Volvo", "VF1": "Renault", "VF3": "Peugeot",
  };
  const VEHICLE_HAY_RE = /\b(vehicle|car|suv|truck|motorcycle|tire|airbag|brake|motor|tc|nhtsa|dvsa)\b/i;

  function resolveVinQuery(vin) {
    const clean = String(vin || "").trim().toUpperCase();
    const prefix = clean.slice(0, 3);
    const make = VIN_WMI_MAP[prefix] || "";
    return { clean, make };
  }

  function matchesWatchlistItem(a, item) {
    const val = String(item?.value || "").trim().toLowerCase();
    if (!val) return false;
    if (item.type === "brand") {
      return matchesTokenizedQuery(String(a.manufacturer || "").toLowerCase(), val) || matchesTokenizedQuery(a._hay, val);
    }
    if (item.type === "vin") {
      const { clean, make } = resolveVinQuery(val);
      if (a._hay.includes(val)) return true;
      if (make && a._hay.includes(make.toLowerCase()) && VEHICLE_HAY_RE.test(a._hay)) {
        return true;
      }
      return clean.length >= 6 && a._hay.includes(clean.toLowerCase());
    }
    return matchesTokenizedQuery(a._hay, val);
  }

  function matchesWatchlist(a) {
    if (!state.watchlist.length) return false;
    return state.watchlist.some((item) => matchesWatchlistItem(a, item));
  }

  function getUsedWatchSlots() {
    return state.watchlist.length + state.savedIds.size;
  }

  function addWatchlistItem(type, rawValue) {
    const val = String(rawValue || "").trim();
    if (!val) return false;
    if (state.watchlist.some((w) => w.type === type && w.value.toLowerCase() === val.toLowerCase())) {
      return true;
    }
    if (!state.proPreview && getUsedWatchSlots() >= FREE_WATCHLIST_LIMIT) {
      alert(`Free Watchlist limit reached (${FREE_WATCHLIST_LIMIT} total across Brand / Keyword / VIN / Saved Recalls). Remove an item or click "Unlock Pro Preview" for Unlimited tracking.`);
      return false;
    }
    state.watchlist = [{ type, value: type === "vin" ? val.toUpperCase() : val }, ...state.watchlist];
    saveStorage(WATCHLIST_V2_KEY, state.watchlist);
    renderWatchlist();
    applyFilters();
    return true;
  }

  function toggleSavedRecall(recordId) {
    if (!recordId) return;
    if (state.savedIds.has(recordId)) {
      state.savedIds.delete(recordId);
    } else {
      if (!state.proPreview && getUsedWatchSlots() >= FREE_WATCHLIST_LIMIT) {
        alert(`Free Watchlist limit (${FREE_WATCHLIST_LIMIT} total slots shared with Saved Recalls) reached. Click "Unlock Pro Preview" for unlimited Saved Recalls.`);
        return;
      }
      state.savedIds.add(recordId);
    }
    saveStorage(SAVED_KEY, [...state.savedIds]);
    renderWatchlist();
    if (state.selected && state.selected.record_id === recordId && el.drawerSaveBtn) {
      el.drawerSaveBtn.textContent = state.savedIds.has(recordId) ? "★ Saved Recall" : "☆ Save Recall";
    }
    applyFilters();
    if (state.selected) {
      const newIdx = state.filtered.findIndex((a) => a.record_id === state.selected.record_id);
      state.selectedIndex = newIdx;
      el.drawerPrev.disabled = newIdx <= 0;
      el.drawerNext.disabled = newIdx < 0 || newIdx >= state.filtered.length - 1;
      if (newIdx >= 0) {
        el.drawerSource.textContent = `${state.selected.source} · ${state.selected.record_id} (${newIdx + 1}/${state.filtered.length})`;
      }
    }
  }

  function alertMatchesRegion(a, regionKey) {
    if (!regionKey || regionKey === "ALL") return true;
    const normKey = normalizeLegacyMarket(regionKey.replace(/^EU\s*\((.+)\)$/i, "$1").trim());
    const j = String(a.jurisdiction || "");
    if (normKey === "Europe") return a.region === "Europe" || j.startsWith("EU");
    if (a.region === normKey || j === normKey) return true;
    if (normKey === "United States") return j === "US" || j === "United States" || j.startsWith("US (");
    if (normKey === "United Kingdom") return j === "UK" || j === "United Kingdom" || j.startsWith("EU (United Kingdom");
    return j === `EU (${normKey})`;
  }

  function alertMatchesMarketScope(a) {
    if (state.marketMode === "all") return true;
    if (alertMatchesRegion(a, state.homeMarket)) return true;
    if (state.travelPass && state.travelUntilMs > Date.now() && alertMatchesRegion(a, state.travelPass)) {
      return true;
    }
    return false;
  }

  function renderMarketControls() {
    const isHome = state.marketMode === "home";
    const jCount = state.analytics?.jurisdiction_count || new Set(state.alerts.map((a) => a.jurisdiction).filter(Boolean)).size || 85;
    el.marketModeAll?.classList.toggle("active", !isHome);
    el.marketModeHome?.classList.toggle("active", isHome);
    if (el.homeMarketSelect) el.homeMarketSelect.value = state.homeMarket;
    if (el.travelPassSelect) el.travelPassSelect.value = state.travelPass;
    if (el.travelPassStatus) {
      if (!isHome) {
        el.travelPassStatus.textContent = `ALL ${jCount} JURISDICTIONS ACTIVE`;
      } else if (state.travelPass && state.travelUntilMs > Date.now()) {
        const daysLeft = Math.max(1, Math.ceil((state.travelUntilMs - Date.now()) / 86400000));
        el.travelPassStatus.textContent = `HOME: ${state.homeMarket.toUpperCase()} + ✈ ${state.travelPass.toUpperCase()} (${daysLeft}D LEFT)`;
      } else {
        el.travelPassStatus.textContent = `HOME MARKET ONLY: ${state.homeMarket.toUpperCase()}`;
      }
    }
  }

  function syncUrlState() {
    try {
      const params = new URLSearchParams();
      if (state.query.trim()) params.set("q", state.query.trim());
      if (state.source !== "ALL") params.set("source", state.source);
      if (state.region !== "ALL") params.set("region", state.region);
      if (state.channel !== "ALL") params.set("channel", state.channel);
      if (state.manufacturer !== "ALL") params.set("mfr", state.manufacturer);
      if (state.origin !== "ALL") params.set("origin", state.origin);
      if (state.trigger !== "ALL") params.set("trigger", state.trigger);
      if (state.minScore > 0) params.set("minScore", String(state.minScore));
      if (state.photosOnly) params.set("photos", "1");
      if (state.barcodesOnly) params.set("gtin", "1");
      if (state.watchlistOnly) params.set("wl", "1");
      if (state.savedOnly) params.set("saved", "1");
      if (state.viewMode !== "cards") params.set("view", state.viewMode);
      if (state.mainTab === "insights") params.set("tab", "insights");
      if (state.selected?.record_id) params.set("record", state.selected.record_id);
      const qs = params.toString();
      const target = qs ? `${location.pathname}?${qs}` : location.pathname;
      history.replaceState(null, "", target);
    } catch (_) {}
  }

  function hydrateStateFromUrl() {
    try {
      const params = new URLSearchParams(location.search);
      if (params.has("q")) {
        state.query = params.get("q") || "";
        el.searchInput.value = state.query;
      }
      if (params.has("source")) state.source = params.get("source") || "ALL";
      if (params.has("region")) state.region = normalizeLegacyMarket((params.get("region") || "ALL").replace(/^EU\s*\((.+)\)$/i, "$1").trim());
      if (params.has("channel")) state.channel = params.get("channel") || "ALL";
      if (params.has("mfr")) state.manufacturer = params.get("mfr") || "ALL";
      if (params.has("origin")) state.origin = params.get("origin") || "ALL";
      if (params.has("trigger")) state.trigger = params.get("trigger") || "ALL";
      if (params.has("minScore")) state.minScore = Number(params.get("minScore") || 0);
      if (params.get("photos") === "1") state.photosOnly = true;
      if (params.get("gtin") === "1") state.barcodesOnly = true;
      if (params.get("wl") === "1") state.watchlistOnly = true;
      if (params.get("saved") === "1") state.savedOnly = true;
      if (params.get("view") === "cards" || params.get("view") === "table") {
        state.viewMode = params.get("view");
      }
      if (params.get("tab") === "insights") state.mainTab = "insights";
      if (params.has("record")) state.pendingRecordId = params.get("record") || "";
    } catch (_) {}
  }

  function syncFilterControlsFromState() {
    if ([...el.regionFilter.options].some((o) => o.value === state.region)) el.regionFilter.value = state.region;
    if ([...el.channelFilter.options].some((o) => o.value === state.channel)) el.channelFilter.value = state.channel;
    if ([...el.manufacturerFilter.options].some((o) => o.value === state.manufacturer)) el.manufacturerFilter.value = state.manufacturer;
    if ([...el.originFilter.options].some((o) => o.value === state.origin)) el.originFilter.value = state.origin;
    if ([...el.triggerFilter.options].some((o) => o.value === state.trigger)) el.triggerFilter.value = state.trigger;
    el.scoreFilter.value = String(state.minScore);
    el.photoOnlyFilter.checked = state.photosOnly;
    el.barcodeOnlyFilter.checked = state.barcodesOnly;
    el.watchlistOnlyFilter.checked = state.watchlistOnly;
    if (el.savedOnlyFilter) el.savedOnlyFilter.checked = state.savedOnly;
    el.viewTableBtn.classList.toggle("active", state.viewMode === "table");
    el.viewCardsBtn.classList.toggle("active", state.viewMode === "cards");
    updateMoreFiltersBadge();
  }

  function renderWatchlist() {
    const matchCount = state.alerts.filter(matchesWatchlist).length;
    el.watchlistMatchCount.textContent = String(matchCount);
    if (el.savedCount) el.savedCount.textContent = String(state.savedIds.size);

    const used = getUsedWatchSlots();
    if (el.watchlistTierBadge) {
      el.watchlistTierBadge.textContent = state.proPreview
        ? `PRO UNLIMITED (${used})`
        : `FREE ${used}/${FREE_WATCHLIST_LIMIT}`;
      el.watchlistTierBadge.classList.toggle("pro", state.proPreview);
    }
    if (el.toggleProModeBtn) {
      el.toggleProModeBtn.textContent = state.proPreview ? "Pro Preview ON ✓" : "Unlock Pro Preview";
    }

    if (!state.watchlist.length) {
      el.watchlistPills.innerHTML = `<span class="record-sub">Empty — select Brand / Keyword / VIN above and click + Watchlist</span>`;
      return;
    }
    el.watchlistPills.innerHTML = state.watchlist
      .map((item, idx) => {
        const tag = (item.type || "keyword").toUpperCase();
        return `
        <span class="watch-pill" data-kw="${esc(item.value)}" data-wtype="${esc(item.type || "keyword")}" title="Track ${tag}: ${esc(item.value)}">
          <span><em>${esc(tag)}</em> · ${esc(item.value)}</span>
          <button type="button" data-del-idx="${idx}" aria-label="Remove ${esc(item.value)}">✕</button>
        </span>`;
      })
      .join("");
  }

  function hydrateFilters() {
    const regionCounts = new Map();
    const jurisCounts = new Map();
    const chCounts = new Map();
    const mfrCounts = new Map();
    const originsSet = new Set();
    const triggersSet = new Set();

    state.alerts.forEach((a) => {
      if (a.region) regionCounts.set(a.region, (regionCounts.get(a.region) || 0) + 1);
      if (a.jurisdiction) jurisCounts.set(a.jurisdiction, (jurisCounts.get(a.jurisdiction) || 0) + 1);
      (a._retailers || []).forEach((ch) => chCounts.set(ch, (chCounts.get(ch) || 0) + 1));
      const m = (a.manufacturer || "").trim();
      if (m && m !== "Not specified" && m !== "Unbranded / Not specified") {
        mfrCounts.set(m, (mfrCounts.get(m) || 0) + 1);
      }
      if (a.origin_country && a.origin_country.trim().toLowerCase() !== "unknown") originsSet.add(a.origin_country);
      (a.triggers || []).forEach((t) => triggersSet.add(t));
    });

    const populateRegionSelect = (selectEl) => {
      const macroGroup = document.createElement("optgroup");
      macroGroup.label = "Macro Regions";
      [...regionCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .forEach(([reg, cnt]) => {
          const opt = document.createElement("option");
          opt.value = reg;
          opt.textContent = `${reg} (${cnt})`;
          macroGroup.appendChild(opt);
        });
      selectEl.appendChild(macroGroup);

      const countryGroup = document.createElement("optgroup");
      countryGroup.label = "Countries";
      [...jurisCounts.entries()]
        .filter(([, cnt]) => cnt >= 1)
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .forEach(([jur, cnt]) => {
          const opt = document.createElement("option");
          opt.value = jur;
          opt.textContent = `${jur} (${cnt})`;
          countryGroup.appendChild(opt);
        });
      selectEl.appendChild(countryGroup);
    };

    populateRegionSelect(el.regionFilter);
    populateRegionSelect(el.spikeRegionFilter);

    [...chCounts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .forEach(([ch, count]) => {
        const opt = document.createElement("option");
        opt.value = ch;
        opt.textContent = `${ch} (${count})`;
        el.channelFilter.appendChild(opt);
        if (el.riskChannel) el.riskChannel.appendChild(opt.cloneNode(true));
      });

    [...mfrCounts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .forEach(([mfr, count]) => {
        const opt = document.createElement("option");
        opt.value = mfr;
        opt.textContent = `${mfr} (${count})`;
        el.manufacturerFilter.appendChild(opt);
      });

    [...originsSet].sort().forEach((origin) => {
      const opt = document.createElement("option");
      opt.value = origin;
      opt.textContent = origin;
      el.originFilter.appendChild(opt);
      if (el.riskOrigin) el.riskOrigin.appendChild(opt.cloneNode(true));
    });

    [...triggersSet].sort().forEach((trig) => {
      const opt = document.createElement("option");
      opt.value = trig;
      opt.textContent = trig;
      el.triggerFilter.appendChild(opt);
    });
  }

  function renderEarlyLag() {
    const prePub = state.alerts.filter((a) => a.source === "US_FEDERAL_REGISTER_PI").slice(0, 4);
    if (!prePub.length) {
      el.earlyLagList.innerHTML = `<li class="lag-item">No high-signal pre-publication notices in current slice.</li>`;
      return;
    }
    el.earlyLagList.innerHTML = prePub
      .map((item) => {
        const href = safeUrl(item.url);
        return `
        <li class="lag-item">
          <div class="lag-meta">
            <span>${esc(item.category)}</span>
            <span>${esc(item.lag_or_effective_date || item.published_date)}</span>
          </div>
          ${href ? `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(item.title)}</a>` : `<span>${esc(item.title)}</span>`}
        </li>`;
      })
      .join("");
  }

  function renderKpiAndVelocity() {
    const rows = state.filtered;
    const total = state.alerts.length;
    el.kpiFiltered.textContent = rows.length.toLocaleString();
    el.kpiTotalSub.textContent = `of ${total.toLocaleString()} records`;

    const jurs = new Set();
    let photoCnt = 0;
    let gtinCnt = 0;
    const weekBuckets = [0, 0, 0, 0, 0, 0, 0, 0]; // index 7 = current 7d, 0 = 8 wks ago
    const dayMs = 86400000;

    rows.forEach((a) => {
      if (a.jurisdiction) jurs.add(a.jurisdiction);
      if (a.image_urls && a.image_urls.length) photoCnt += 1;
      if (a.barcodes && a.barcodes.length) gtinCnt += 1;
      if (a._ms) {
        const ageDays = (state.refMaxMs - a._ms) / dayMs;
        if (ageDays >= 0 && ageDays < 56) {
          const wkFromNow = Math.floor(ageDays / 7); // 0..7
          weekBuckets[7 - wkFromNow] += 1;
        }
      }
    });

    const curWeek = weekBuckets[7];
    const priorAvg = weekBuckets.slice(0, 7).reduce((s, n) => s + n, 0) / 7;
    const pctDelta = priorAvg > 0.5 ? Math.round(((curWeek - priorAvg) / priorAvg) * 100) : 0;

    el.kpiWeekly.textContent = curWeek.toLocaleString();
    el.kpiJurisdictions.textContent = jurs.size.toLocaleString();
    const pctPhotos = rows.length ? Math.round((photoCnt / rows.length) * 100) : 0;
    el.kpiPhotos.textContent = `${photoCnt.toLocaleString()} (${pctPhotos}%)`;
    el.kpiGtin.textContent = gtinCnt.toLocaleString();
    el.kpiVelocityDelta.textContent = priorAvg > 0.5 ? `${pctDelta >= 0 ? "+" : ""}${pctDelta}% vs 7-wk avg` : "7d window";
    el.kpiVelocityDelta.style.color = pctDelta > 5 ? "#c81e1e" : pctDelta < -5 ? "#15803d" : "#4b39ee";

    // Render pure SVG weekly trend bar + polyline (RecallScope indigo palette)
    const w = 220;
    const h = 46;
    const maxVal = Math.max(1, ...weekBuckets);
    const barW = 16;
    const gap = (w - weekBuckets.length * barW) / (weekBuckets.length - 1);

    const barsSvg = weekBuckets
      .map((v, i) => {
        const bh = Math.max(3, Math.round((v / maxVal) * (h - 10)));
        const x = i * (barW + gap);
        const y = h - bh;
        const fill = i === 7 ? "#4b39ee" : "#dcd8fe";
        return `<rect x="${x.toFixed(1)}" y="${y}" width="${barW}" height="${bh}" rx="3" fill="${fill}"><title>Wk -${7 - i}: ${v} alerts</title></rect>`;
      })
      .join("");

    const points = weekBuckets
      .map((v, i) => {
        const x = i * (barW + gap) + barW / 2;
        const y = h - Math.max(4, Math.round((v / maxVal) * (h - 10)));
        return `${x.toFixed(1)},${y}`;
      })
      .join(" ");

    el.velocitySparkline.innerHTML = `
      <svg class="sparkline-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
        ${barsSvg}
        <polyline fill="none" stroke="#221973" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${points}" />
      </svg>`;
  }

  function renderSpikeRadar() {
    const dayMs = 86400000;
    const recentMap = new Map();
    const baseMap = new Map();
    let totalRecent = 0;
    let totalBase = 0;

    state.alerts.forEach((a) => {
      if (!alertMatchesRegion(a, state.spikeRegion) || !a._ms) return;
      const age = (state.refMaxMs - a._ms) / dayMs;
      if (age >= 0 && age < 7) {
        totalRecent += 1;
        (a.triggers || []).forEach((t) => recentMap.set(t, (recentMap.get(t) || 0) + 1));
      } else if (age >= 7 && age < 63) {
        totalBase += 1;
        (a.triggers || []).forEach((t) => baseMap.set(t, (baseMap.get(t) || 0) + 1));
      }
    });

    const totalBaseAvg = totalBase / 8.0;
    const totalDenom = Math.max(0.5, totalBaseAvg);
    const totalPct = Math.round(((totalRecent - totalDenom) / totalDenom) * 100);
    const totalBadgeClass = totalPct > 5 ? "spike-up" : totalPct < -5 ? "spike-down" : "spike-flat";
    const totalSign = totalPct > 0 ? `+${totalPct}%` : `${totalPct}%`;

    const allTriggers = new Set([...recentMap.keys(), ...baseMap.keys()]);
    let rows = [];
    allTriggers.forEach((trig) => {
      const rCnt = recentMap.get(trig) || 0;
      const bCnt = baseMap.get(trig) || 0;
      if (rCnt < 1 && bCnt < 3) return;
      const bAvg = bCnt / 8.0;
      const denom = Math.max(0.5, bAvg);
      const ratio = Number((rCnt / denom).toFixed(2));
      const pct = Math.round(((rCnt - denom) / denom) * 100);
      const dir = pct > 5 ? "up" : pct < -5 ? "down" : "flat";
      rows.push({ trigger: trig, recent_7d: rCnt, baseline_7d_avg: Number(bAvg.toFixed(1)), ratio, pct, dir });
    });

    if (state.spikeDir === "up") {
      rows = rows.filter((r) => r.dir === "up").sort((a, b) => b.pct - a.pct || b.recent_7d - a.recent_7d);
    } else if (state.spikeDir === "down") {
      rows = rows.filter((r) => r.dir === "down").sort((a, b) => a.pct - b.pct || b.baseline_7d_avg - a.baseline_7d_avg);
    } else {
      rows.sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct) || b.recent_7d - a.recent_7d);
    }

    const summaryHtml = `
      <div class="spike-row" data-trigger="ALL" title="Region weekly (7d) pace vs prior 8-week average">
        <div>
          <div class="spike-name">Overall (${esc(state.spikeRegion === "ALL" ? "Global" : state.spikeRegion)})</div>
          <div class="spike-sub">${totalRecent} in 7d vs ${totalBaseAvg.toFixed(1)}/wk</div>
        </div>
        <span class="${totalBadgeClass}">${totalPct > 5 ? "↑ " : totalPct < -5 ? "↓ " : ""}${totalSign}</span>
      </div>`;

    const itemsHtml = rows.slice(0, 5).map((sp) => {
      const badgeCls = sp.dir === "up" ? "spike-up" : sp.dir === "down" ? "spike-down" : "spike-flat";
      const arrow = sp.dir === "up" ? "↑ " : sp.dir === "down" ? "↓ " : "";
      const pctText = sp.pct > 0 ? `+${sp.pct}%` : `${sp.pct}%`;
      return `
        <div class="spike-row" data-trigger="${esc(sp.trigger)}" title="Filter ${esc(sp.trigger)} in ${esc(state.spikeRegion)}">
          <div>
            <div class="spike-name">${esc(sp.trigger)}</div>
            <div class="spike-sub">${sp.recent_7d} in 7d vs ${sp.baseline_7d_avg}/wk</div>
          </div>
          <span class="${badgeCls}">${arrow}${pctText} (${sp.ratio}x)</span>
        </div>`;
    });

    el.spikeList.innerHTML = summaryHtml + (itemsHtml.length ? itemsHtml.join("") : `<div class="record-sub">No ${esc(state.spikeDir)} shifts detected in this window.</div>`);
  }

  function renderAnalytics() {
    const counts = { ALL: state.alerts.length };
    state.alerts.forEach((a) => {
      counts[a.source] = (counts[a.source] || 0) + 1;
    });

    const orderedSources = [
      "ALL",
      ...Object.keys(counts)
        .filter((k) => k !== "ALL" && counts[k] > 0)
        .sort((a, b) => counts[b] - counts[a] || a.localeCompare(b)),
    ];
    if (el.activeStreamsCount) {
      el.activeStreamsCount.textContent = `${orderedSources.length - 1} active portals`;
    }
    el.sourceTabs.innerHTML = orderedSources
      .map(
        (key) => `
        <button class="source-btn ${state.source === key ? "active" : ""}" data-source="${esc(key)}" type="button">
          <span>${esc(SOURCE_LABELS[key] || key)}</span>
          <strong>${counts[key] || 0}</strong>
        </button>`
      )
      .join("");

    renderSpikeRadar();

    const topChannels = (state.analytics.top_channels || []).slice(0, 6);
    const maxCh = topChannels[0]?.[1] || 1;
    el.channelBars.innerHTML = topChannels.length
      ? topChannels
          .map(
            ([name, count]) => `
            <div class="bar-row" data-channel="${esc(name)}" title="Click to filter ${esc(name)}">
              <div class="bar-label-row">
                <span>${esc(name)}</span>
                <strong>${count}</strong>
              </div>
              <div class="bar-track"><div class="bar-fill" style="width:${Math.round((count / maxCh) * 100)}%"></div></div>
            </div>`
          )
          .join("")
      : `<div class="record-sub">No marketplace tags extracted yet.</div>`;

    const clusters = (state.analytics.origin_hazard_clusters || []).slice(0, 6);
    const maxCluster = clusters[0]?.[1] || 1;
    el.clusterBars.innerHTML = clusters
      .map(([pair, count]) => {
        const origin = pair.split(" -> ")[0] || "";
        return `
        <div class="bar-row" data-origin="${esc(origin)}" title="Click to filter origin ${esc(origin)}">
          <div class="bar-label-row">
            <span>${esc(pair)}</span>
            <strong>${count}</strong>
          </div>
          <div class="bar-track"><div class="bar-fill teal" style="width:${Math.round((count / maxCluster) * 100)}%"></div></div>
        </div>`;
      })
      .join("");
  }

  function sortFiltered() {
    const mult = state.sortDir === "asc" ? 1 : -1;
    const field = state.sortField;
    state.filtered.sort((a, b) => {
      if (field === "score") {
        return ((a.severity_score - b.severity_score) * mult) || (b._ms - a._ms);
      }
      if (field === "date") {
        return ((a._ms - b._ms) * mult) || (b.severity_score - a.severity_score);
      }
      if (field === "manufacturer") {
        return String(a.manufacturer || "").localeCompare(String(b.manufacturer || "")) * mult;
      }
      if (field === "origin") {
        return String(a.origin_country || "").localeCompare(String(b.origin_country || "")) * mult;
      }
      if (field === "retailers") {
        return String(a._retailerStr || "").localeCompare(String(b._retailerStr || "")) * mult;
      }
      return 0;
    });
  }

  function matchesSubRule(a, rule) {
    if (!rule) return true;
    if (a.severity_score < (rule.minScore || 0)) return false;
    if (rule.sources?.length && !rule.sources.includes(a.source)) return false;
    if (rule.regions?.length && !rule.regions.some((r) => alertMatchesRegion(a, r))) return false;
    if (rule.categories?.length && !rule.categories.some((c) => matchesSubCategory(a, c))) return false;
    if (rule.keyword && !matchesTokenizedQuery(a._hay, rule.keyword)) return false;
    return true;
  }

  function renderActiveFiltersBar() {
    if (!el.activeFiltersBar) return;
    const chips = [];
    const addChip = (key, label) => chips.push({ key, label });
    if (state.query.trim()) addChip("query", `Search: "${state.query.trim()}"`);
    if (state.marketMode === "home") addChip("marketMode", `Home Market: ${state.homeMarket}`);
    if (state.source !== "ALL") addChip("source", `Portal: ${SOURCE_LABELS[state.source] || state.source}`);
    if (state.region !== "ALL") addChip("region", `Country/Region: ${state.region}`);
    if (state.channel !== "ALL") addChip("channel", `Store: ${state.channel}`);
    if (state.manufacturer !== "ALL") addChip("manufacturer", `Brand: ${state.manufacturer}`);
    if (state.origin !== "ALL") addChip("origin", `Made In: ${state.origin}`);
    if (state.trigger !== "ALL") addChip("trigger", `Hazard: ${state.trigger}`);
    if (state.minScore > 0) addChip("minScore", `Risk: ${state.minScore}+`);
    if (state.photosOnly) addChip("photosOnly", "With photo");
    if (state.barcodesOnly) addChip("barcodesOnly", "Has Barcode");
    if (state.watchlistOnly) addChip("watchlistOnly", "My Watchlist");
    if (state.savedOnly) addChip("savedOnly", "★ Saved");
    if (state.subPreviewRule) {
      const parts = [];
      if (state.subPreviewRule.regions?.length) parts.push(state.subPreviewRule.regions.join(", "));
      if (state.subPreviewRule.categories?.length) parts.push(state.subPreviewRule.categories.join(", "));
      if (state.subPreviewRule.sources?.length) parts.push(`${state.subPreviewRule.sources.length} portal(s)`);
      addChip("subPreviewRule", `Alert Preview${parts.length ? `: ${parts.join(" · ")}` : ""}`);
    }

    if (!chips.length) {
      el.activeFiltersBar.classList.add("hidden");
      el.activeFiltersBar.innerHTML = "";
      return;
    }

    el.activeFiltersBar.classList.remove("hidden");
    el.activeFiltersBar.innerHTML =
      chips
        .map((c) => `<span class="active-filter-chip">${esc(c.label)} <button type="button" data-clear-filter="${esc(c.key)}" aria-label="Remove filter ${esc(c.label)}">✕</button></span>`)
        .join("") +
      `<button type="button" class="sub-clear-btn" data-clear-filter="ALL">Reset all</button>`;
  }

  function applyFilters() {
    state.visibleLimit = 150;
    const rawQ = state.query.trim();
    const q = rawQ.toLowerCase();
    const isVin17 = /^[A-HJ-NPR-Z0-9]{17}$/i.test(rawQ);
    const vinInfo = isVin17 ? resolveVinQuery(rawQ) : null;

    state.filtered = state.alerts.filter((a) => {
      if (!alertMatchesMarketScope(a)) return false;
      if (state.subPreviewRule && !matchesSubRule(a, state.subPreviewRule)) return false;
      if (state.source !== "ALL" && a.source !== state.source) return false;
      if (!alertMatchesRegion(a, state.region)) return false;
      if (state.channel !== "ALL" && !(a._retailers || []).includes(state.channel) && !(a.channels || []).includes(state.channel)) return false;
      if (state.manufacturer !== "ALL" && a.manufacturer !== state.manufacturer) return false;
      if (state.origin !== "ALL" && a.origin_country !== state.origin) return false;
      if (state.trigger !== "ALL" && !(a.triggers || []).includes(state.trigger)) return false;
      if (a.severity_score < state.minScore) return false;
      if (state.photosOnly && !(a.image_urls && a.image_urls.length > 0)) return false;
      if (state.barcodesOnly && !(a.barcodes && a.barcodes.length > 0)) return false;
      if (state.watchlistOnly && !matchesWatchlist(a)) return false;
      if (state.savedOnly && !state.savedIds.has(a.record_id)) return false;
      if (q) {
        if (vinInfo && vinInfo.make) {
          const hitExact = a._hay.includes(q);
          const hitMake = a._hay.includes(vinInfo.make.toLowerCase()) && VEHICLE_HAY_RE.test(a._hay);
          if (!hitExact && !hitMake) return false;
        } else if (!matchesTokenizedQuery(a._hay, rawQ)) {
          return false;
        }
      }
      return true;
    });
    sortFiltered();
    syncUrlState();
    updateMoreFiltersBadge();
    renderActiveFiltersBar();
    renderKpiAndVelocity();
    renderLedger();
  }

  function renderLedger() {
    const shown = Math.min(state.visibleLimit, state.filtered.length);
    el.visibleCount.textContent = `Showing ${shown} of ${state.filtered.length} (${state.alerts.length} total)`;

    const isCards = state.viewMode === "cards";
    el.tableFrame.classList.toggle("hidden", isCards || !state.filtered.length);
    el.cardsGrid.classList.toggle("hidden", !isCards || !state.filtered.length);

    if (!state.filtered.length) {
      el.feedTbody.innerHTML = "";
      el.cardsGrid.innerHTML = "";
      el.emptyState.classList.remove("hidden");
      el.loadMoreWrap.classList.add("hidden");
      return;
    }

    el.emptyState.classList.add("hidden");
    if (state.filtered.length > state.visibleLimit) {
      el.loadMoreWrap.classList.remove("hidden");
      el.loadMoreBtn.textContent = `Load +150 more (${state.filtered.length - state.visibleLimit} remaining)`;
    } else {
      el.loadMoreWrap.classList.add("hidden");
    }

    const slice = state.filtered.slice(0, state.visibleLimit);
    const renderRetailersBadges = (item, maxItems = 3) => {
      const chSet = new Set((item.channels || []).map((c) => c.toLowerCase()));
      const list = (item._retailers || []).slice(0, maxItems);
      if (!list.length) return `<span class="record-sub">—</span>`;
      return list
        .map((r) =>
          chSet.has(r.toLowerCase())
            ? `<span class="channel-badge">${esc(r)}</span>`
            : `<span class="retailer-tag">${esc(r)}</span>`
        )
        .join("");
    };

    if (!isCards) {
      el.feedTbody.innerHTML = slice
        .map((item, idx) => {
          const firstPhoto = safeUrl((item.image_urls || [])[0]);
          const photoHtml = firstPhoto
            ? `<div class="thumb-box"><img class="thumb-img" src="${esc(firstPhoto)}" alt="${esc(item.title)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentElement.innerHTML='<span class=thumb-empty>N/A</span>'" /></div>`
            : `<div class="thumb-box"><span class="thumb-empty">NO IMG</span></div>`;
          const triggersHtml = (item.triggers || []).slice(0, 4).map((t) => `<span class="trig-tag">${esc(t)}</span>`).join("");
          const codeHtml = (item.barcodes || []).slice(0, 2).map((c) => `<span class="gtin-badge">${c.startsWith("B0") ? "ASIN" : "GTIN"} ${esc(c)}</span>`).join("");
          const retailersHtml = renderRetailersBadges(item, 3);
          const isSaved = state.savedIds.has(item.record_id);
          const saveBtn = `<button type="button" class="row-save-btn ${isSaved ? "saved" : ""}" data-save-id="${esc(item.record_id)}" title="Save recall to Watchlist">${isSaved ? "★" : "☆"}</button>`;
          const reasonShort = (item.ban_reason || item.hazard_type || "").slice(0, 145);
          const reasonSuffix = (item.ban_reason || "").length > 145 ? "…" : "";
          const sourceLabel = SOURCE_LABELS[item.source] || item.source;
          return `
            <tr data-idx="${idx}">
              <td>${photoHtml}</td>
              <td><span class="score-badge ${scoreClass(item.severity_score)}">${riskLabel(item.severity_score)} · ${item.severity_score}</span>${saveBtn}</td>
              <td>
                <span class="source-tag">${esc(sourceLabel)}</span>
                <div class="record-sub">${esc(item.jurisdiction)}</div>
                <div class="date-cell">${esc(item.published_date)}</div>
              </td>
              <td><span class="mfr-badge">${esc(item.manufacturer || "Not specified")}</span></td>
              <td>${esc(item.origin_country)}</td>
              <td><div class="retailer-cell">${retailersHtml}</div></td>
              <td>
                <div class="record-title">${esc(item.title)}</div>
                <div class="record-sub">${esc(item.category)} · ${esc(item.record_id)}</div>
                <div>${codeHtml}</div>
              </td>
              <td><div class="reason-cell">${esc(reasonShort)}${reasonSuffix}</div></td>
              <td><div class="trigger-row">${triggersHtml || '<span class="record-sub">—</span>'}</div></td>
            </tr>`;
        })
        .join("");
    } else {
      el.cardsGrid.innerHTML = slice
        .map((item, idx) => {
          const firstPhoto = safeUrl((item.image_urls || [])[0]);
          const mediaHtml = firstPhoto
            ? `<img src="${esc(firstPhoto)}" alt="${esc(item.title)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'thumb-empty',textContent:'IMAGE UNAVAILABLE'}))" />`
            : `<span class="thumb-empty">NO PRODUCT PHOTO</span>`;
          const reasonShort = (item.ban_reason || item.hazard_type || "").slice(0, 150);
          const triggersHtml = (item.triggers || []).slice(0, 3).map((t) => `<span class="trig-tag">${esc(t)}</span>`).join("");
          const retailersHtml = (item._retailers || []).length
            ? `<div class="card-retailers"><span>Retailers:</span>${renderRetailersBadges(item, 3)}</div>`
            : "";
          const isSaved = state.savedIds.has(item.record_id);
          const sourceLabel = SOURCE_LABELS[item.source] || item.source;
          return `
            <article class="recall-card" data-idx="${idx}">
              <div class="recall-card-media">
                ${mediaHtml}
                <div class="recall-card-badges">
                  <span class="jur-pill">${esc(item.jurisdiction)}</span>
                  <span>
                    <span class="score-badge ${scoreClass(item.severity_score)}">${riskLabel(item.severity_score)}</span>
                    <button type="button" class="row-save-btn ${isSaved ? "saved" : ""}" data-save-id="${esc(item.record_id)}" title="Save recall">${isSaved ? "★" : "☆"}</button>
                  </span>
                </div>
              </div>
              <div class="recall-card-body">
                <div class="recall-card-meta">
                  <span>${esc(sourceLabel)}</span>
                  <span>${esc(item.published_date)}</span>
                </div>
                <div class="recall-card-title">${esc(item.title)}</div>
                <div><span class="mfr-badge">${esc(item.manufacturer || "Not specified")}</span></div>
                ${retailersHtml}
                <div class="recall-card-reason">${esc(reasonShort)}</div>
                <div class="trigger-row">${triggersHtml}</div>
              </div>
            </article>`;
        })
        .join("");
    }
  }

  function openDrawerForAlert(item, idx = -1) {
    if (!item) return;
    state.selectedIndex = idx;
    state.selected = item;

    el.drawerPrev.disabled = idx <= 0;
    el.drawerNext.disabled = idx < 0 || idx >= state.filtered.length - 1;
    el.drawerSource.textContent = idx >= 0
      ? `${SOURCE_LABELS[item.source] || item.source} (${idx + 1}/${state.filtered.length})`
      : `${SOURCE_LABELS[item.source] || item.source}`;
    el.drawerTitle.textContent = item.title;

    const imgs = (item.image_urls || []).map(safeUrl).filter(Boolean);
    if (imgs.length) {
      el.drawerGallery.classList.remove("hidden");
      el.drawerGallery.innerHTML = imgs
        .map(
          (u) =>
            `<a href="${esc(u)}" target="_blank" rel="noopener"><img class="drawer-photo" src="${esc(u)}" alt="${esc(item.title)}" referrerpolicy="no-referrer" onerror="this.closest('a')?.remove()" /></a>`
        )
        .join("");
    } else {
      el.drawerGallery.classList.add("hidden");
      el.drawerGallery.innerHTML = "";
    }

    el.drawerMeta.innerHTML = `
      <div><strong>Date:</strong> ${esc(item.published_date)}</div>
      <div><strong>Risk Level:</strong> ${riskLabel(item.severity_score)} (${item.severity_score}/100)</div>
      <div><strong>Brand / Maker:</strong> ${esc(item.manufacturer || "Not specified")}</div>
      <div><strong>Made In:</strong> ${esc(item.origin_country)}</div>
      <div><strong>Country:</strong> ${esc(item.jurisdiction)}</div>
      <div><strong>Region:</strong> ${esc(item.region || "Global")}</div>
      <div><strong>Category:</strong> ${esc(item.category)}</div>
      <div><strong>Sold At:</strong> ${esc(item._retailerStr || "Not specified")}</div>
    `;
    el.drawerReason.textContent = item.ban_reason || item.hazard_type || "No detailed reason provided.";
    const idParts = [];
    if ((item.barcodes || []).length) idParts.push(`Barcodes / ASIN: ${item.barcodes.join(", ")}`);
    if (item.batch_or_model) idParts.push(item.batch_or_model);
    el.drawerIdentifiers.textContent = idParts.length ? idParts.join(" | ") : "No GTIN / batch / model code provided in source record.";
    const soldParts = [];
    if ((item._retailers || []).length) soldParts.push(`Retailers: ${item._retailers.join(", ")}`);
    else if (item.sold_at) soldParts.push(item.sold_at);
    el.drawerSoldAt.textContent = soldParts.length ? soldParts.join(" — ") : "Not specified in source notice.";
    el.drawerRemedy.textContent = item.remedy_contact || item.action_taken || "Check official recall notice for refund/return instructions.";
    el.drawerAction.textContent = item.action_taken || item.lag_or_effective_date || "Official notice published on agency portal.";
    el.drawerTriggers.innerHTML = (item.triggers || []).length
      ? item.triggers.map((t) => `<span class="trig-tag">${esc(t)}</span>`).join("")
      : `<span class="record-sub">No normalized chemical/hazard tag extracted</span>`;
    const officialUrl = safeUrl(item.url);
    if (officialUrl) {
      el.drawerLink.href = officialUrl;
      el.drawerLink.classList.remove("hidden");
    } else {
      el.drawerLink.removeAttribute("href");
      el.drawerLink.classList.add("hidden");
    }
    if (el.drawerSaveBtn) {
      el.drawerSaveBtn.textContent = state.savedIds.has(item.record_id) ? "★ Saved Recall" : "☆ Save Recall";
    }
    state.posterAlert = item;
    renderPoster(item);
    el.drawerBackdrop.classList.remove("hidden");
    el.drawerBackdrop.setAttribute("aria-hidden", "false");
    syncUrlState();
  }

  function openDrawerByIndex(idx) {
    if (idx < 0 || idx >= state.filtered.length) return;
    openDrawerForAlert(state.filtered[idx], idx);
  }

  function closeDrawer() {
    el.drawerBackdrop.classList.add("hidden");
    el.drawerBackdrop.setAttribute("aria-hidden", "true");
    state.selectedIndex = -1;
    state.selected = null;
    syncUrlState();
  }

  function escapeCsvCell(v) {
    let s = String(Array.isArray(v) ? v.join(" | ") : v ?? "");
    if (/^[=+@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  }

  function exportFilteredCsv() {
    if (!state.filtered.length) {
      alert("No records match current filters to export.");
      return;
    }
    const sample = state.filtered.slice(0, 25);
    const cols = [
      "severity_score", "source", "record_id", "published_date", "region", "jurisdiction",
      "manufacturer", "origin_country", "channels", "sold_at", "category", "barcodes",
      "batch_or_model", "ban_reason", "remedy_contact", "title", "image_urls", "url",
    ];
    const lines = [cols.join(",")];
    sample.forEach((row) => lines.push(cols.map((c) => escapeCsvCell(row[c])).join(",")));
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "banwatch-sample-25.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function bindEvents() {
    el.navTabRecalls?.addEventListener("click", () => switchMainTab("recalls"));
    el.navTabInsights?.addEventListener("click", () => switchMainTab("insights"));
    el.navGetAlertsBtn?.addEventListener("click", () => {
      const target = document.getElementById("pro-access");
      switchMainTab("insights", target);
    });
    el.toggleMoreFiltersBtn?.addEventListener("click", () => {
      state.moreFiltersOpen = !state.moreFiltersOpen;
      el.moreFiltersPanel?.classList.toggle("hidden", !state.moreFiltersOpen);
      el.toggleMoreFiltersBtn?.setAttribute("aria-expanded", String(state.moreFiltersOpen));
    });

    let searchTimer = null;
    el.searchInput.addEventListener("input", (e) => {
      state.query = e.target.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(applyFilters, 80);
    });

    el.addWatchlistBtn.addEventListener("click", () => {
      const kw = el.searchInput.value.trim();
      if (!kw) {
        el.searchInput.focus();
        const dock = el.searchInput.closest(".search-dock");
        if (dock) {
          dock.classList.remove("pulse-attention");
          void dock.offsetWidth;
          dock.classList.add("pulse-attention");
        }
        return;
      }
      const wType = el.watchlistTypeSelect?.value || "keyword";
      addWatchlistItem(wType, kw);
    });

    el.toggleProModeBtn?.addEventListener("click", () => {
      state.proPreview = !state.proPreview;
      if (state.proPreview) {
        state.marketMode = "all";
        saveStorage(MARKET_KEY, {
          mode: state.marketMode,
          home: state.homeMarket,
          travelPass: state.travelPass,
          travelUntilMs: state.travelUntilMs,
        });
      }
      saveStorage(PRO_MODE_KEY, state.proPreview);
      renderMarketControls();
      renderWatchlist();
      applyFilters();
    });

    el.watchlistPills.addEventListener("click", (e) => {
      const delBtn = e.target.closest("button[data-del-idx]");
      if (delBtn) {
        state.watchlist.splice(Number(delBtn.dataset.delIdx), 1);
        saveStorage(WATCHLIST_V2_KEY, state.watchlist);
        renderWatchlist();
        applyFilters();
        return;
      }
      const pill = e.target.closest(".watch-pill");
      if (pill) {
        state.query = pill.dataset.kw || "";
        el.searchInput.value = state.query;
        applyFilters();
      }
    });

    const resetAllFilters = () => {
      state.query = "";
      state.source = "ALL";
      state.region = "ALL";
      state.channel = "ALL";
      state.manufacturer = "ALL";
      state.origin = "ALL";
      state.trigger = "ALL";
      state.minScore = 0;
      state.photosOnly = false;
      state.barcodesOnly = false;
      state.watchlistOnly = false;
      state.savedOnly = false;
      state.marketMode = "all";
      state.subPreviewRule = null;
      el.searchInput.value = "";
      saveStorage(MARKET_KEY, {
        mode: state.marketMode,
        home: state.homeMarket,
        travelPass: state.travelPass,
        travelUntilMs: state.travelUntilMs,
      });
      renderMarketControls();
      syncFilterControlsFromState();
      renderAnalytics();
      applyFilters();
    };

    el.clearSearch.addEventListener("click", resetAllFilters);

    el.activeFiltersBar?.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-clear-filter]");
      if (!btn) return;
      const key = btn.dataset.clearFilter;
      if (key === "ALL") {
        resetAllFilters();
        return;
      }
      if (key === "query") {
        state.query = "";
        el.searchInput.value = "";
      } else if (key === "marketMode") {
        state.marketMode = "all";
        saveStorage(MARKET_KEY, {
          mode: state.marketMode,
          home: state.homeMarket,
          travelPass: state.travelPass,
          travelUntilMs: state.travelUntilMs,
        });
        renderMarketControls();
      } else if (key === "minScore") {
        state.minScore = 0;
      } else if (["photosOnly", "barcodesOnly", "watchlistOnly", "savedOnly"].includes(key)) {
        state[key] = false;
      } else if (key === "subPreviewRule") {
        state.subPreviewRule = null;
      } else if (key in state) {
        state[key] = "ALL";
      }
      syncFilterControlsFromState();
      renderAnalytics();
      applyFilters();
    });

    document.querySelectorAll(".chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.query = btn.dataset.query || "";
        el.searchInput.value = state.query;
        applyFilters();
      });
    });

    el.sourceTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".source-btn");
      if (!btn) return;
      state.source = btn.dataset.source || "ALL";
      renderAnalytics();
      applyFilters();
      switchMainTab("recalls", el.feedSection);
    });

    el.spikeRegionFilter.addEventListener("change", (e) => {
      state.spikeRegion = e.target.value;
      renderSpikeRadar();
    });

    el.spikeDirTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".dir-btn");
      if (!btn) return;
      state.spikeDir = btn.dataset.dir || "ALL";
      el.spikeDirTabs.querySelectorAll(".dir-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderSpikeRadar();
    });

    el.spikeList.addEventListener("click", (e) => {
      const row = e.target.closest(".spike-row");
      if (!row) return;
      state.trigger = row.dataset.trigger || "ALL";
      el.triggerFilter.value = state.trigger;
      state.region = state.spikeRegion;
      el.regionFilter.value = state.region;
      applyFilters();
      switchMainTab("recalls", el.feedSection);
    });

    el.viewTableBtn.addEventListener("click", () => {
      state.viewMode = "table";
      saveStorage(VIEW_KEY, "table");
      syncFilterControlsFromState();
      syncUrlState();
      renderLedger();
    });

    el.viewCardsBtn.addEventListener("click", () => {
      state.viewMode = "cards";
      saveStorage(VIEW_KEY, "cards");
      syncFilterControlsFromState();
      syncUrlState();
      renderLedger();
    });

    document.querySelectorAll("th.sortable").forEach((th) => {
      th.addEventListener("click", () => {
        const f = th.dataset.sort;
        if (state.sortField === f) {
          state.sortDir = state.sortDir === "desc" ? "asc" : "desc";
        } else {
          state.sortField = f;
          state.sortDir = "desc";
        }
        document.querySelectorAll("th.sortable").forEach((elTh) => {
          const active = elTh.dataset.sort === state.sortField;
          elTh.classList.toggle("sort-active", active);
          elTh.querySelector(".sort-ind").textContent = active ? (state.sortDir === "asc" ? "↑" : "↓") : "";
        });
        sortFiltered();
        renderLedger();
      });
    });

    el.regionFilter.addEventListener("change", (e) => {
      state.region = e.target.value;
      applyFilters();
    });
    el.channelFilter.addEventListener("change", (e) => {
      state.channel = e.target.value;
      applyFilters();
    });
    el.manufacturerFilter.addEventListener("change", (e) => {
      state.manufacturer = e.target.value;
      applyFilters();
    });
    el.originFilter.addEventListener("change", (e) => {
      state.origin = e.target.value;
      applyFilters();
    });
    el.triggerFilter.addEventListener("change", (e) => {
      state.trigger = e.target.value;
      applyFilters();
    });
    el.scoreFilter.addEventListener("change", (e) => {
      state.minScore = Number(e.target.value || 0);
      applyFilters();
    });
    el.photoOnlyFilter.addEventListener("change", (e) => {
      state.photosOnly = e.target.checked;
      applyFilters();
    });
    el.barcodeOnlyFilter.addEventListener("change", (e) => {
      state.barcodesOnly = e.target.checked;
      applyFilters();
    });
    el.watchlistOnlyFilter.addEventListener("change", (e) => {
      state.watchlistOnly = e.target.checked;
      applyFilters();
    });
    el.savedOnlyFilter?.addEventListener("change", (e) => {
      state.savedOnly = e.target.checked;
      applyFilters();
    });

    const persistMarket = () => {
      saveStorage(MARKET_KEY, {
        mode: state.marketMode,
        home: state.homeMarket,
        travelPass: state.travelPass,
        travelUntilMs: state.travelUntilMs,
      });
      renderMarketControls();
      applyFilters();
    };
    el.marketModeAll?.addEventListener("click", () => {
      state.marketMode = "all";
      persistMarket();
    });
    el.marketModeHome?.addEventListener("click", () => {
      state.marketMode = "home";
      persistMarket();
    });
    el.homeMarketSelect?.addEventListener("change", (e) => {
      state.homeMarket = e.target.value;
      state.marketMode = "home";
      persistMarket();
    });
    el.travelPassSelect?.addEventListener("change", (e) => {
      state.travelPass = e.target.value;
      state.travelUntilMs = state.travelPass ? Date.now() + 14 * 86400000 : 0;
      if (state.travelPass) state.marketMode = "home";
      persistMarket();
    });

    el.shareViewBtn.addEventListener("click", async () => {
      const ok = await copyToClipboard(location.href);
      el.shareViewBtn.textContent = ok ? "URL Copied ✓" : "Copy Failed";
      setTimeout(() => {
        el.shareViewBtn.textContent = "Share URL 🔗";
      }, 1500);
    });

    el.channelBars.addEventListener("click", (e) => {
      const row = e.target.closest(".bar-row");
      if (!row) return;
      const ch = row.dataset.channel || "ALL";
      if ([...el.channelFilter.options].some((o) => o.value === ch)) {
        state.channel = ch;
        el.channelFilter.value = ch;
        applyFilters();
        switchMainTab("recalls", el.feedSection);
      }
    });

    el.clusterBars.addEventListener("click", (e) => {
      const row = e.target.closest(".bar-row");
      if (!row) return;
      const origin = row.dataset.origin || "ALL";
      if ([...el.originFilter.options].some((o) => o.value === origin)) {
        state.origin = origin;
        el.originFilter.value = origin;
        applyFilters();
        switchMainTab("recalls", el.feedSection);
      }
    });

    el.feedTbody.addEventListener("click", (e) => {
      const saveBtn = e.target.closest(".row-save-btn[data-save-id]");
      if (saveBtn) {
        e.stopPropagation();
        toggleSavedRecall(saveBtn.dataset.saveId);
        return;
      }
      const tr = e.target.closest("tr[data-idx]");
      if (tr) openDrawerByIndex(Number(tr.dataset.idx));
    });

    el.cardsGrid.addEventListener("click", (e) => {
      const saveBtn = e.target.closest(".row-save-btn[data-save-id]");
      if (saveBtn) {
        e.stopPropagation();
        toggleSavedRecall(saveBtn.dataset.saveId);
        return;
      }
      const card = e.target.closest(".recall-card[data-idx]");
      if (card) openDrawerByIndex(Number(card.dataset.idx));
    });

    el.exportCsvBtn.addEventListener("click", exportFilteredCsv);
    el.loadMoreBtn.addEventListener("click", () => {
      state.visibleLimit += 150;
      renderLedger();
    });

    el.drawerPrev.addEventListener("click", () => openDrawerByIndex(state.selectedIndex - 1));
    el.drawerNext.addEventListener("click", () => openDrawerByIndex(state.selectedIndex + 1));
    el.drawerClose.addEventListener("click", closeDrawer);
    el.drawerBackdrop.addEventListener("click", (e) => {
      if (e.target === el.drawerBackdrop) closeDrawer();
    });
    el.drawerSaveBtn?.addEventListener("click", () => {
      if (state.selected) toggleSavedRecall(state.selected.record_id);
    });
    el.drawerPrintBtn?.addEventListener("click", () => {
      if (!state.selected) return;
      renderPoster(state.selected);
      window.print();
    });
    el.drawerShareBtn?.addEventListener("click", async () => {
      if (!state.selected) return;
      syncUrlState();
      const ok = await copyToClipboard(location.href);
      el.drawerShareBtn.textContent = ok ? "Link Copied ✓" : "Copy Failed";
      setTimeout(() => {
        el.drawerShareBtn.textContent = "Copy Direct Link";
      }, 1400);
    });
    el.drawerCopy.addEventListener("click", async () => {
      if (!state.selected) return;
      const ok = await copyToClipboard(JSON.stringify(state.selected, null, 2));
      el.drawerCopy.textContent = ok ? "Copied JSON ✓" : "Copy Failed";
      setTimeout(() => {
        el.drawerCopy.textContent = "Copy JSON Record";
      }, 1400);
    });

    document.addEventListener("keydown", (e) => {
      const inDrawer = !el.drawerBackdrop.classList.contains("hidden");
      const inScanner = el.scannerBackdrop && !el.scannerBackdrop.classList.contains("hidden");
      if (e.key === "Escape") {
        if (inScanner) closeScannerModal();
        else if (inDrawer) closeDrawer();
        else if (document.activeElement === el.searchInput) el.searchInput.blur();
      } else if (e.key === "/" && !inDrawer && !inScanner && !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        el.searchInput.focus();
      } else if (inDrawer && e.key === "ArrowLeft") {
        openDrawerByIndex(state.selectedIndex - 1);
      } else if (inDrawer && e.key === "ArrowRight") {
        openDrawerByIndex(state.selectedIndex + 1);
      }
    });

    el.subRegionPills?.addEventListener("click", (e) => {
      const btn = e.target.closest(".sub-pill[data-sub-region]");
      if (!btn) return;
      const val = btn.dataset.subRegion;
      if (state.subRegions.has(val)) state.subRegions.delete(val);
      else state.subRegions.add(val);
      renderSubBuilder();
    });

    el.subCategoryPills?.addEventListener("click", (e) => {
      const btn = e.target.closest(".sub-pill[data-sub-cat]");
      if (!btn) return;
      const val = btn.dataset.subCat;
      if (state.subCategories.has(val)) state.subCategories.delete(val);
      else state.subCategories.add(val);
      renderSubBuilder();
    });

    el.subSourcePills?.addEventListener("click", (e) => {
      const btn = e.target.closest(".sub-pill[data-sub-source]");
      if (!btn) return;
      const val = btn.dataset.subSource;
      if (state.subSources.has(val)) state.subSources.delete(val);
      else state.subSources.add(val);
      renderSubBuilder();
    });

    el.subQuietDays?.addEventListener("click", (e) => {
      const btn = e.target.closest(".sub-pill[data-qday]");
      if (!btn) return;
      const day = btn.dataset.qday;
      if (state.subQuietDays.has(day)) state.subQuietDays.delete(day);
      else state.subQuietDays.add(day);
      btn.classList.toggle("active", state.subQuietDays.has(day));
      renderSubBuilder();
    });

    el.subRegionsClear?.addEventListener("click", () => {
      state.subRegions.clear();
      renderSubBuilder();
    });

    el.subCategoriesClear?.addEventListener("click", () => {
      state.subCategories.clear();
      renderSubBuilder();
    });

    el.subSourcesClear?.addEventListener("click", () => {
      state.subSources.clear();
      renderSubBuilder();
    });

    el.subDelivery?.addEventListener("change", (e) => {
      state.subDelivery = e.target.value;
      renderSubBuilder();
    });

    el.subBatching?.addEventListener("change", (e) => {
      state.subBatching = e.target.value;
      renderSubBuilder();
    });

    el.subQuietStart?.addEventListener("change", (e) => {
      state.subQuietStart = e.target.value;
      renderSubBuilder();
    });

    el.subQuietEnd?.addEventListener("change", (e) => {
      state.subQuietEnd = e.target.value;
      renderSubBuilder();
    });

    el.subMinScore?.addEventListener("change", (e) => {
      state.subMinScore = Number(e.target.value || 0);
      renderSubBuilder();
    });

    el.subKeyword?.addEventListener("input", (e) => {
      state.subKeyword = e.target.value;
      renderSubBuilder();
    });

    el.subPreviewBtn?.addEventListener("click", () => {
      state.marketMode = "all";
      state.source = "ALL";
      state.region = "ALL";
      state.channel = "ALL";
      state.manufacturer = "ALL";
      state.origin = "ALL";
      state.trigger = "ALL";
      state.photosOnly = false;
      state.barcodesOnly = false;
      state.watchlistOnly = false;
      state.savedOnly = false;
      state.minScore = state.subMinScore;
      state.query = state.subKeyword.trim();
      el.searchInput.value = state.query;

      const needRule =
        state.subRegions.size > 0 ||
        state.subCategories.size > 0 ||
        state.subSources.size > 0;
      if (needRule) {
        state.subPreviewRule = {
          regions: [...state.subRegions],
          categories: [...state.subCategories],
          sources: [...state.subSources],
          minScore: state.subMinScore,
          keyword: state.subKeyword.trim(),
        };
      } else {
        state.subPreviewRule = null;
      }
      if (state.subRegions.size === 1 && [...el.regionFilter.options].some((o) => o.value === [...state.subRegions][0])) {
        state.region = [...state.subRegions][0];
      }
      if (state.subSources.size === 1) {
        state.source = [...state.subSources][0];
      }

      renderMarketControls();
      syncFilterControlsFromState();
      renderAnalytics();
      applyFilters();
      switchMainTab("recalls", el.feedSection || el.tableFrame);
    });

    el.subCopyBtn?.addEventListener("click", async () => {
      const cfg = buildSubConfig();
      const ok = await copyToClipboard(JSON.stringify(cfg, null, 2));
      el.subCopyBtn.textContent = ok ? "Copied Config JSON ✓" : "Copy Failed";
      setTimeout(() => {
        el.subCopyBtn.textContent = "Copy Alert Routing JSON Config";
      }, 1500);
    });

    // Scanner Modal Events
    el.openScannerBtn?.addEventListener("click", openScannerModal);
    el.scannerClose?.addEventListener("click", closeScannerModal);
    el.scannerBackdrop?.addEventListener("click", (e) => {
      if (e.target === el.scannerBackdrop) closeScannerModal();
    });
    el.scannerLookupBtn?.addEventListener("click", () => runBarcodeLookup(el.scannerCodeInput.value));
    el.scannerCodeInput?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") runBarcodeLookup(el.scannerCodeInput.value);
    });
    el.scannerCamBtn?.addEventListener("click", startCameraScan);
    el.scannerStopBtn?.addEventListener("click", stopCameraScan);
    el.scannerFileInput?.addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (f) scanBarcodeFromFile(f);
    });
    el.scannerWatchBtn?.addEventListener("click", () => {
      const val = el.scannerCodeInput?.value.trim();
      if (!val) return;
      const isVin = /^[A-HJ-NPR-Z0-9]{17}$/i.test(val);
      addWatchlistItem(isVin ? "vin" : "keyword", val);
    });
    el.scannerClearHistory?.addEventListener("click", () => {
      state.scanHistory = [];
      saveStorage(SCAN_HISTORY_KEY, []);
      renderScanHistory();
    });
    el.scannerHistoryList?.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-rescan]");
      if (!btn) return;
      el.scannerCodeInput.value = btn.dataset.rescan;
      runBarcodeLookup(btn.dataset.rescan);
    });

    // Power Tools Tabs & Actions
    el.powerToolTabs?.addEventListener("click", (e) => {
      const tab = e.target.closest(".tool-tab[data-tool]");
      if (!tab) return;
      const key = tab.dataset.tool;
      el.powerToolTabs.querySelectorAll(".tool-tab").forEach((t) => {
        const isActive = t === tab;
        t.classList.toggle("active", isActive);
        t.setAttribute("aria-selected", String(isActive));
      });
      document.querySelectorAll(".tool-panel").forEach((p) => p.classList.toggle("active", p.dataset.toolPanel === key));
    });

    el.bulkRunBtn?.addEventListener("click", runBulkScreener);
    el.bulkSampleBtn?.addEventListener("click", () => {
      el.bulkInput.value = "Amazon\ncadmium\nB0\n1HGCM82633A004352\nAnker\nTemu\nlithium";
      runBulkScreener();
    });
    el.bulkFileInput?.addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        el.bulkInput.value = String(reader.result || "");
        runBulkScreener();
      };
      reader.readAsText(f);
    });
    el.bulkExportBtn?.addEventListener("click", exportBulkCsv);
    el.bulkResults?.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-bulk-q]");
      if (!btn) return;
      state.marketMode = "all";
      state.source = "ALL";
      state.region = "ALL";
      state.channel = "ALL";
      state.manufacturer = "ALL";
      state.origin = "ALL";
      state.trigger = "ALL";
      state.minScore = 0;
      state.photosOnly = false;
      state.barcodesOnly = false;
      state.watchlistOnly = false;
      state.savedOnly = false;
      state.query = btn.dataset.bulkQ || "";
      el.searchInput.value = state.query;
      renderMarketControls();
      syncFilterControlsFromState();
      renderAnalytics();
      applyFilters();
      switchMainTab("recalls", el.feedSection || el.tableFrame);
    });

    el.riskCalcBtn?.addEventListener("click", runSupplierRiskCalc);
    el.riskFilterBtn?.addEventListener("click", () => {
      state.marketMode = "all";
      state.source = "ALL";
      state.region = "ALL";
      state.manufacturer = "ALL";
      state.trigger = "ALL";
      state.minScore = 0;
      state.photosOnly = false;
      state.barcodesOnly = false;
      state.watchlistOnly = false;
      state.savedOnly = false;
      state.origin = el.riskOrigin?.value || "ALL";
      state.channel = el.riskChannel?.value || "ALL";
      state.query = el.riskCategory?.value.trim() || "";
      el.searchInput.value = state.query;
      renderMarketControls();
      syncFilterControlsFromState();
      renderAnalytics();
      applyFilters();
      switchMainTab("recalls", el.feedSection || el.tableFrame);
    });

    el.ingCheckBtn?.addEventListener("click", runIngredientChecker);
    el.ingSampleBtn?.addEventListener("click", () => {
      el.ingInput.value = "Soft PVC children toy figure with phthalate DEHP plasticizer, 18650 lithium coin cell battery, lead paint finish, undisclosed peanut & sesame milk allergen.";
      runIngredientChecker();
    });

    el.posterUseTopBtn?.addEventListener("click", () => {
      const target = state.selected || state.filtered[0] || state.alerts[0];
      if (target) renderPoster(target);
    });
    el.posterPrintBtn?.addEventListener("click", () => {
      const target = state.posterAlert || state.selected || state.filtered[0] || state.alerts[0];
      if (target) renderPoster(target);
      window.print();
    });

    el.webhookFormat?.addEventListener("change", renderWebhookPreview);
    el.webhookRefreshBtn?.addEventListener("click", renderWebhookPreview);
    el.webhookCopyPayloadBtn?.addEventListener("click", async () => {
      const ok = await copyToClipboard(el.webhookPreviewCode?.textContent || "");
      el.webhookCopyPayloadBtn.textContent = ok ? "Copied Payload ✓" : "Copy Failed";
      setTimeout(() => {
        el.webhookCopyPayloadBtn.textContent = "Copy Sample Payload";
      }, 1400);
    });
    el.webhookCopyUrlBtn?.addEventListener("click", async () => {
      syncUrlState();
      const ok = await copyToClipboard(location.href);
      el.webhookCopyUrlBtn.textContent = ok ? "Copied Live URL ✓" : "Copy Failed";
      setTimeout(() => {
        el.webhookCopyUrlBtn.textContent = "Copy Live Feed Share URL";
      }, 1400);
    });

    el.guidesGrid?.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-guide-q]");
      if (!btn) return;
      state.marketMode = "all";
      state.source = "ALL";
      state.region = "ALL";
      state.channel = "ALL";
      state.manufacturer = "ALL";
      state.origin = "ALL";
      state.trigger = "ALL";
      state.minScore = 0;
      state.photosOnly = false;
      state.barcodesOnly = false;
      state.watchlistOnly = false;
      state.savedOnly = false;
      state.query = btn.dataset.guideQ || "";
      el.searchInput.value = state.query;
      renderMarketControls();
      syncFilterControlsFromState();
      renderAnalytics();
      applyFilters();
      switchMainTab("recalls", el.feedSection || el.tableFrame);
    });
  }

  const SUB_REGION_OPTIONS = [
    "Europe",
    "North America",
    "Latin America",
    "Asia-Pacific",
    "United States",
    "Canada",
    "Mexico",
    "Brazil",
    "Switzerland",
    "United Kingdom",
    "France",
    "Germany",
    "Italy",
    "Spain",
    "Indonesia",
    "Japan",
    "China",
    "Serbia",
  ];

  const SUB_CATEGORY_OPTIONS = [
    { key: "toys", label: "Toys" },
    { key: "cosmetics", label: "Cosmetics" },
    { key: "electrical", label: "Electrical & Battery" },
    { key: "food", label: "Food & Allergens" },
    { key: "motor vehicles", label: "Vehicles & Auto" },
    { key: "clothing", label: "Clothing & Textiles" },
    { key: "pharma", label: "Health & Pharma" },
    { key: "cadmium", label: "Cadmium / Lead / PFAS" },
    { key: "export", label: "Export / Sanctions" },
  ];

  const SUB_SOURCE_OPTIONS = [
    "EU_SAFETY_GATE",
    "US_CPSC",
    "US_FDA",
    "US_NHTSA",
    "US_USDA_FSIS",
    "FR_RAPPELCONSO",
    "UK_OPSS",
    "UK_FSA",
    "ES_AESAN",
    "CA_HEALTH",
    "CH_RECALLSWISS",
    "AU_FSANZ",
    "AU_TGA",
    "NZ_PSNZ",
    "NZ_MEDSAFE",
    "SG_SFA",
    "OECD_SEARCH_BACKFILL",
    "JP_CAA",
    "KR_CONSUMER24",
    "ID_BPOM",
  ];

  function matchesSubCategory(a, catKey) {
    const catLow = `${a.category || ""} ${a.hazard_type || ""} ${(a.triggers || []).join(" ")} ${a.title || ""}`.toLowerCase();
    if (catKey === "food") return /\b(food|alimen|lait|milk|salmonella|listeria|meat|poultry|allergen)\b/i.test(catLow);
    if (catKey === "electrical") return /\b(electrical|appliance|lithium|battery|charger|overheat)\b/i.test(catLow);
    if (catKey === "pharma") return /\b(pharma|drug|medic|sanitar|device|cecm|anmat|agemed|drap)\b/i.test(catLow);
    if (catKey === "cadmium") return /\b(cadmium|lead|phthalate|pfas|chemical)\b/i.test(catLow);
    return catLow.includes(catKey);
  }

  function getSubMatches() {
    const kw = state.subKeyword.trim().toLowerCase();
    return state.alerts.filter((a) => {
      if (a.severity_score < state.subMinScore) return false;
      if (state.subSources.size > 0 && !state.subSources.has(a.source)) return false;
      if (state.subRegions.size > 0) {
        const regOk = [...state.subRegions].some((r) => alertMatchesRegion(a, r));
        if (!regOk) return false;
      }
      if (state.subCategories.size > 0) {
        const catOk = [...state.subCategories].some((c) => matchesSubCategory(a, c));
        if (!catOk) return false;
      }
      if (kw && !a._hay.includes(kw)) return false;
      return true;
    });
  }

  function buildSubConfig() {
    const matches = getSubMatches();
    return {
      plan: "BANWATCH Pro Custom Alert Stream ($49/mo USDC)",
      delivery_channel: state.subDelivery,
      batching: state.subBatching,
      quiet_hours_utc: `${state.subQuietStart}-${state.subQuietEnd}`,
      no_alert_days: [...state.subQuietDays],
      min_severity_score: state.subMinScore,
      sources: state.subSources.size ? [...state.subSources] : ["ALL"],
      regions: state.subRegions.size ? [...state.subRegions] : ["ALL"],
      categories: state.subCategories.size ? [...state.subCategories] : ["ALL"],
      keyword_filter: state.subKeyword.trim() || null,
      matched_snapshot_count: matches.length,
    };
  }

  function renderSubBuilder() {
    if (!el.subRegionPills || !el.subCategoryPills) return;
    el.subRegionPills.innerHTML = SUB_REGION_OPTIONS.map((reg) => {
      const active = state.subRegions.has(reg);
      return `<button class="sub-pill ${active ? "active" : ""}" data-sub-region="${esc(reg)}" type="button" aria-pressed="${active}">${esc(reg)}</button>`;
    }).join("");

    el.subCategoryPills.innerHTML = SUB_CATEGORY_OPTIONS.map((cat) => {
      const active = state.subCategories.has(cat.key);
      return `<button class="sub-pill ${active ? "active" : ""}" data-sub-cat="${esc(cat.key)}" type="button" aria-pressed="${active}">${esc(cat.label)}</button>`;
    }).join("");

    if (el.subSourcePills) {
      el.subSourcePills.innerHTML = SUB_SOURCE_OPTIONS.map((src) => {
        const active = state.subSources.has(src);
        return `<button class="sub-pill ${active ? "active" : ""}" data-sub-source="${esc(src)}" type="button" aria-pressed="${active}">${esc(src)}</button>`;
      }).join("");
    }

    const matches = getSubMatches();
    const dayMs = 86400000;
    const recent30 = matches.filter((a) => a._ms && (state.refMaxMs - a._ms) / dayMs <= 30).length;
    const wkEst = Math.max(recent30 ? 1 : 0, Math.round(recent30 / 4.3));
    el.subMatchCount.textContent = `${matches.length.toLocaleString()} matching alerts`;
    const quietText = state.subQuietDays.size ? ` · Pause: ${[...state.subQuietDays].join(",")}` : "";
    el.subMatchMeta.textContent = `~${wkEst}/wk · ${state.subDelivery} (${state.subBatching}) · Quiet ${state.subQuietStart}-${state.subQuietEnd}${quietText}`;

    const cfg = buildSubConfig();
    const shortMsg = encodeURIComponent(
      `BanWatch Pro (${cfg.delivery_channel}/${cfg.batching}): Regions=${cfg.regions.join(",")} | Cats=${cfg.categories.join(",")}`
    );
    if (el.subPayBtn) {
      el.subPayBtn.href = `solana:525hN1VmyjSgffaMMFtYTwcCvHLNYxYvRHiWdFwvMUf5?amount=49&spl-token=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v&label=BANWATCH&message=${shortMsg}`;
    }
    if (el.subEmailBtn) {
      const body = encodeURIComponent(
        `Hello Kirill,\n\nPlease activate my BANWATCH Pro Alert Subscription:\n\n${JSON.stringify(cfg, null, 2)}\n\nUSDC TXID (Solana/Base): `
      );
      el.subEmailBtn.href = `mailto:srbrkirill@gmail.com?subject=${encodeURIComponent("BANWATCH Pro Alert Subscription Setup")}&body=${body}`;
    }
    renderWebhookPreview();
  }

  // --- Barcode / VIN Scanner Modal + Local Scan History ---
  let activeCameraStream = null;
  let cameraTimer = null;

  function openScannerModal() {
    el.scannerBackdrop?.classList.remove("hidden");
    el.scannerBackdrop?.setAttribute("aria-hidden", "false");
    renderScanHistory();
    el.scannerCodeInput?.focus();
  }

  function closeScannerModal() {
    stopCameraScan();
    el.scannerBackdrop?.classList.add("hidden");
    el.scannerBackdrop?.setAttribute("aria-hidden", "true");
  }

  function stopCameraScan() {
    if (cameraTimer) {
      clearInterval(cameraTimer);
      cameraTimer = null;
    }
    if (activeCameraStream) {
      activeCameraStream.getTracks().forEach((t) => t.stop());
      activeCameraStream = null;
    }
    el.scannerVideoWrap?.classList.add("hidden");
    el.scannerStopBtn?.classList.add("hidden");
  }

  async function startCameraScan() {
    if (!navigator.mediaDevices?.getUserMedia) {
      el.scannerStatus.textContent = "Camera API is unavailable in this browser context. Upload a photo or type the barcode/VIN above.";
      return;
    }
    try {
      activeCameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      el.scannerVideo.srcObject = activeCameraStream;
      el.scannerVideoWrap.classList.remove("hidden");
      el.scannerStopBtn.classList.remove("hidden");
      if ("BarcodeDetector" in window) {
        const detector = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "qr_code"] });
        el.scannerStatus.textContent = "Camera active — point at EAN/UPC/QR barcode…";
        cameraTimer = setInterval(async () => {
          try {
            const codes = await detector.detect(el.scannerVideo);
            if (codes && codes.length && codes[0].rawValue) {
              const code = codes[0].rawValue;
              el.scannerCodeInput.value = code;
              stopCameraScan();
              runBarcodeLookup(code);
            }
          } catch (_) {}
        }, 450);
      } else {
        el.scannerStatus.textContent = "Camera preview live, but native BarcodeDetector is not supported here — type digits or upload a barcode image.";
      }
    } catch (err) {
      el.scannerStatus.textContent = `Camera access denied or unavailable (${err.message}). Use manual code or image upload.`;
    }
  }

  async function scanBarcodeFromFile(file) {
    if (!("BarcodeDetector" in window)) {
      el.scannerStatus.textContent = "Native BarcodeDetector API not available for image decoding in this browser — enter barcode digits above.";
      return;
    }
    try {
      const bmp = await createImageBitmap(file);
      const detector = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "qr_code"] });
      const codes = await detector.detect(bmp);
      if (codes && codes.length && codes[0].rawValue) {
        el.scannerCodeInput.value = codes[0].rawValue;
        runBarcodeLookup(codes[0].rawValue);
      } else {
        el.scannerStatus.textContent = "No readable barcode detected in that image. Try cropping tighter or typing digits manually.";
      }
    } catch (err) {
      el.scannerStatus.textContent = `Image decode failed: ${err.message}`;
    }
  }

  function findMatchesForCode(rawCode) {
    const clean = String(rawCode || "").trim();
    const low = clean.toLowerCase();
    const isVin = /^[A-HJ-NPR-Z0-9]{17}$/i.test(clean);
    const vinInfo = isVin ? resolveVinQuery(clean) : null;
    const hits = state.alerts.filter((a) => {
      if (low.length >= 2 && (a.barcodes || []).some((b) => {
        const bl = b.toLowerCase();
        return bl === low || bl.includes(low) || (low.length >= 6 && low.includes(bl));
      })) return true;
      if (vinInfo && vinInfo.make && a._hay.includes(vinInfo.make.toLowerCase()) && VEHICLE_HAY_RE.test(a._hay)) {
        return true;
      }
      return low.length >= 3 && matchesTokenizedQuery(a._hay, clean);
    });
    return { clean, isVin, vinInfo, hits };
  }

  function runBarcodeLookup(rawCode) {
    const { clean, isVin, vinInfo, hits } = findMatchesForCode(rawCode);
    if (!clean) return;
    state.scanHistory = [
      { code: clean, at: new Date().toISOString().slice(0, 16).replace("T", " "), matches: hits.length },
      ...state.scanHistory.filter((h) => h.code.toLowerCase() !== clean.toLowerCase()),
    ].slice(0, 15);
    saveStorage(SCAN_HISTORY_KEY, state.scanHistory);
    renderScanHistory();

    const vinNote = isVin ? ` (VIN decoded make: ${vinInfo.make || "Unknown WMI"})` : "";
    el.scannerStatus.textContent = hits.length
      ? `ALERT: ${hits.length} matching recall(s) found for "${clean}"${vinNote}!`
      : `CLEAR in current feed: 0 recall hits for "${clean}"${vinNote}. Add brand/VIN to Watchlist for future alerts.`;

    el.scannerResult.innerHTML = hits.slice(0, 5).map((item) => {
      const href = safeUrl(item.url);
      return `
      <div class="bulk-row hit">
        <div>
          <strong>[${item.severity_score}] ${esc(item.title)}</strong>
          <div class="record-sub">${esc(item.jurisdiction)} · ${esc(item.published_date)} · ${esc(item.ban_reason || item.hazard_type)}</div>
        </div>
        ${href ? `<a class="ghost-btn" href="${esc(href)}" target="_blank" rel="noopener">Official ↗</a>` : ""}
      </div>`;
    }).join("");
  }

  function renderScanHistory() {
    if (!el.scannerHistoryList) return;
    if (!state.scanHistory.length) {
      el.scannerHistoryList.innerHTML = `<div class="record-sub">No local scans recorded yet.</div>`;
      return;
    }
    el.scannerHistoryList.innerHTML = state.scanHistory.map((h) => `
      <div class="bulk-row ${h.matches ? "hit" : ""}">
        <span><code>${esc(h.code)}</code> · ${h.matches} hit(s) · <span class="record-sub">${esc(h.at)}</span></span>
        <button class="ghost-btn" data-rescan="${esc(h.code)}" type="button">Re-check</button>
      </div>
    `).join("");
  }

  // --- 5 Extra Popular Compliance Power Tools ---
  function runBulkScreener() {
    const lines = String(el.bulkInput?.value || "")
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 500);
    if (!lines.length) {
      el.bulkSummary.textContent = "Paste at least 1 SKU, barcode, ASIN, VIN, or brand.";
      return;
    }
    let hitTotal = 0;
    const rows = [];
    const matchedExports = [];
    lines.forEach((token) => {
      const { hits } = findMatchesForCode(token);
      if (hits.length) {
        hitTotal += 1;
        const top = hits[0];
        matchedExports.push({ query: token, matches: hits.length, top_score: top.severity_score, record_id: top.record_id, title: top.title, url: top.url });
      }
      rows.push({ token, count: hits.length, top: hits[0] || null });
    });
    state.bulkMatches = matchedExports;
    el.bulkSummary.textContent = `Screened ${lines.length} items → ${hitTotal} risky items matched (${lines.length - hitTotal} clear).`;
    el.bulkResults.innerHTML = rows.map((r) => `
      <div class="bulk-row ${r.count ? "hit" : ""}">
        <div>
          <strong>${esc(r.token)}</strong> — ${r.count ? `${r.count} recall match(es) (top score ${r.top.severity_score})` : "0 matches"}
          ${r.top ? `<div class="record-sub">${esc(r.top.jurisdiction)}: ${esc(r.top.title.slice(0, 90))}</div>` : ""}
        </div>
        ${r.count ? `<button class="ghost-btn" data-bulk-q="${esc(r.token)}" type="button">Inspect</button>` : `<span class="mono-pill">CLEAR</span>`}
      </div>
    `).join("");
  }

  function exportBulkCsv() {
    if (!state.bulkMatches.length) {
      alert("Run batch screening first to generate matched rows.");
      return;
    }
    const cols = ["query", "matches", "top_score", "record_id", "title", "url"];
    const csv = [cols.join(","), ...state.bulkMatches.map((r) => cols.map((c) => escapeCsvCell(r[c])).join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "banwatch-bulk-audit.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function runSupplierRiskCalc() {
    const origin = el.riskOrigin?.value || "ALL";
    const channel = el.riskChannel?.value || "ALL";
    const catQ = (el.riskCategory?.value || "").trim().toLowerCase();
    const lane = state.alerts.filter((a) => {
      if (origin !== "ALL" && a.origin_country !== origin) return false;
      if (channel !== "ALL" && !(a._retailers || []).includes(channel) && !(a.channels || []).includes(channel)) return false;
      if (catQ && !matchesTokenizedQuery(a._hay, catQ)) return false;
      return true;
    });
    if (!lane.length) {
      el.riskOutput.innerHTML = `<div class="tool-summary">0 historical recalls matched this exact combination (${esc(origin)} / ${esc(channel)} / "${esc(catQ)}"). Try broadening one filter.</div>`;
      return;
    }
    const avgScore = Math.round(lane.reduce((s, a) => s + a.severity_score, 0) / lane.length);
    const trigMap = new Map();
    lane.forEach((a) => (a.triggers || []).forEach((t) => trigMap.set(t, (trigMap.get(t) || 0) + 1)));
    const topTrigs = [...trigMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const volBonus = Math.min(25, Math.round(Math.log10(lane.length + 1) * 12));
    const laneRisk = Math.min(100, Math.round(avgScore * 0.78 + volBonus));
    el.riskOutput.innerHTML = `
      <div class="tool-summary"><strong>Lane Risk Index: ${laneRisk}/100</strong> (${lane.length} historical recalls, avg severity ${avgScore}/100)</div>
      <div class="trigger-row" style="margin-bottom:10px">${topTrigs.map(([t, c]) => `<span class="trig-tag">${esc(t)} (${c})</span>`).join("") || '<span class="record-sub">No dominant chemical tag</span>'}</div>
      ${lane.slice(0, 3).map((a) => `<div class="bulk-row hit"><span>[${a.severity_score}] ${esc(a.title.slice(0, 85))}</span><span class="record-sub">${esc(a.jurisdiction)}</span></div>`).join("")}
    `;
  }

  const ING_RULES = [
    { key: "cadmium", label: "Cadmium (Heavy Metal)", re: /\b(cadmium|cd|cadmio)\b/i },
    { key: "lead", label: "Lead / Pb (Neurotoxin)", re: /\b(lead|plomo|plomb)\b/i },
    { key: "phthalates", label: "Phthalates (DEHP/DBP)", re: /\b(phthalate|dehp|dbp|bbp|dinp|pvc)\b/i },
    { key: "pfas", label: "PFAS / Forever Chemicals", re: /\b(pfas|ptfe|pfoa|pfos|perfluoro)\b/i },
    { key: "lithium_battery", label: "Lithium / Coin Cell Thermal Risk", re: /\b(lithium|li-ion|18650|coin\s*cell|button\s*battery)\b/i },
    { key: "magnets", label: "High-Powered Magnets (Ingestion)", re: /\b(magnet(?:ic|s)?|neodymium)\b/i },
    { key: "choking", label: "Small Parts / Choking Hazard", re: /\b(chok(?:ing|e)|small\s+parts|detachable|suffocat)\b/i },
    { key: "fire_burn", label: "Fire / Burn / Electric Shock", re: /\b(fire|burn|overheat|electric\s+shock|short\s+circuit)\b/i },
    { key: "undeclared_allergen", label: "Major Allergens (Peanut/Milk/Sesame/Gluten)", re: /\b(peanut|milk|lactose|sesame|almond|soy|wheat|gluten|egg)\b/i },
    { key: "salmonella_listeria", label: "Microbiological Risk (Salmonella/Listeria)", re: /\b(salmonella|listeria|e\.?\s*coli)\b/i },
  ];

  function runIngredientChecker() {
    const txt = String(el.ingInput?.value || "").trim();
    if (!txt) {
      el.ingOutput.innerHTML = `<div class="tool-summary">Enter a product spec, BOM, or ingredient string to scan.</div>`;
      return;
    }
    const matchedRules = ING_RULES.filter((r) => r.re.test(txt));
    const keys = new Set(matchedRules.map((r) => r.key));
    const similar = state.alerts.filter((a) => (a.triggers || []).some((t) => keys.has(t))).slice(0, 4);
    el.ingOutput.innerHTML = `
      <div class="tool-summary"><strong>${matchedRules.length} regulatory trigger group(s) detected</strong> across product specification.</div>
      <div class="trigger-row" style="margin-bottom:10px">${matchedRules.map((r) => `<span class="trig-tag">${esc(r.label)}</span>`).join("") || '<span class="mono-pill">No high-priority trigger matched</span>'}</div>
      ${similar.map((a) => {
        const href = safeUrl(a.url);
        return `<div class="bulk-row hit"><span>[${a.severity_score}] ${esc(a.title.slice(0, 82))}</span>${href ? `<a class="ghost-btn" href="${esc(href)}" target="_blank" rel="noopener">Source ↗</a>` : ""}</div>`;
      }).join("")}
    `;
  }

  function renderPoster(item) {
    if (!el.posterPreview || !item) return;
    state.posterAlert = item;
    if (el.posterStatus) {
      el.posterStatus.textContent = `Loaded poster for ${item.record_id} (${item.jurisdiction}, Score ${item.severity_score}/100)`;
    }
    const imgSrc = safeUrl((item.image_urls || [])[0]);
    const img = imgSrc
      ? `<img src="${esc(imgSrc)}" alt="${esc(item.title)}" referrerpolicy="no-referrer" onerror="this.outerHTML='<div style=\\'border:1px dashed #94a3b8;height:160px;display:flex;align-items:center;justify-content:center;font-size:12px;\\'>Image Unavailable</div>'" />`
      : `<div style="border:1px dashed #94a3b8;height:160px;display:flex;align-items:center;justify-content:center;font-size:12px;">No Image</div>`;
    const sheetHtml = `
      <div class="poster-sheet-head">
        <div>
          <div style="font-size:12px;font-weight:700;color:#475569;">BANWATCH OFFICIAL COMPLIANCE &amp; RECALL NOTICE</div>
          <h3 style="margin:4px 0 0;font-size:18px;color:#0f172a;">${esc(item.title)}</h3>
        </div>
        <span class="poster-badge">RISK ${item.severity_score}/100 · ${esc(item.jurisdiction)}</span>
      </div>
      <div class="poster-grid">
        <div>${img}</div>
        <table class="poster-meta-table">
          <tr><td><strong>Record ID / Source</strong></td><td>${esc(item.record_id)} (${esc(item.source)})</td></tr>
          <tr><td><strong>Published Date</strong></td><td>${esc(item.published_date)}</td></tr>
          <tr><td><strong>Manufacturer / Brand</strong></td><td>${esc(item.manufacturer || "Not specified")}</td></tr>
          <tr><td><strong>Retailers / Channels</strong></td><td>${esc(item._retailerStr || "Not specified")}</td></tr>
          <tr><td><strong>Barcodes / Batch</strong></td><td>${esc([...(item.barcodes || []), item.batch_or_model].filter(Boolean).join(" | ") || "N/A")}</td></tr>
          <tr><td><strong>Ban Reason / Hazard</strong></td><td>${esc(item.ban_reason || item.hazard_type)}</td></tr>
          <tr><td><strong>Required Remedy</strong></td><td>${esc(item.remedy_contact || item.action_taken || "Stop use and contact official portal")}</td></tr>
          <tr><td><strong>Official Portal</strong></td><td>${esc(item.url)}</td></tr>
        </table>
      </div>
    `;
    el.posterPreview.innerHTML = sheetHtml;
    if (el.printSheetRoot) el.printSheetRoot.innerHTML = `<div class="poster-preview">${sheetHtml}</div>`;
  }

  function renderWebhookPreview() {
    if (!el.webhookPreviewCode) return;
    const sample = getSubMatches()[0] || state.filtered[0] || state.alerts[0];
    if (!sample) return;
    const cfg = buildSubConfig();
    const fmt = el.webhookFormat?.value || "json";
    if (fmt === "telegram") {
      el.webhookPreviewCode.textContent = [
        `🚨 *BANWATCH ALERT* [${sample.severity_score}/100]`,
        `*Product:* ${sample.title}`,
        `*Jurisdiction:* ${sample.jurisdiction} (${sample.source})`,
        `*Retailers:* ${sample._retailerStr || "Official Portal"}`,
        `*Hazard:* ${sample.ban_reason || sample.hazard_type}`,
        `*Routing:* ${cfg.delivery_channel} · Batch=${cfg.batching} · Quiet=${cfg.quiet_hours_utc}`,
        `🔗 ${sample.url}`,
      ].join("\n");
      return;
    }
    if (fmt === "slack") {
      el.webhookPreviewCode.textContent = JSON.stringify({
        text: `BANWATCH Recall Alert (${sample.severity_score}/100): ${sample.title}`,
        blocks: [
          { type: "header", text: { type: "plain_text", text: `⚠️ ${sample.jurisdiction}: ${sample.title.slice(0, 75)}` } },
          { type: "section", text: { type: "mrkdwn", text: `*Score:* ${sample.severity_score}/100 | *Retailers:* ${sample._retailerStr || "N/A"}\n*Reason:* ${sample.ban_reason || sample.hazard_type}` } },
        ],
      }, null, 2);
      return;
    }
    el.webhookPreviewCode.textContent = JSON.stringify({
      event: "recall.alert.matched",
      subscription: cfg,
      alert: {
        record_id: sample.record_id,
        severity_score: sample.severity_score,
        jurisdiction: sample.jurisdiction,
        title: sample.title,
        manufacturer: sample.manufacturer,
        retailers: sample._retailers,
        barcodes: sample.barcodes,
        ban_reason: sample.ban_reason,
        url: sample.url,
      },
    }, null, 2);
  }

  const BUYING_GUIDES = [
    {
      title: "Kids, Toys & Button Batteries",
      query: "toys",
      bullets: [
        "Verify CE / UKCA / CPSC age grading and small-parts choking warnings.",
        "Avoid accessible coin-cell compartments without screw-locked battery doors.",
        "Check soft PVC dolls & slime kits for phthalate or boron warnings.",
      ],
    },
    {
      title: "Lithium Chargers & E-Mobility",
      query: "lithium",
      bullets: [
        "Check USB-C GaN bricks, power banks, and e-bike packs against UL / EN overheat notices.",
        "Confirm genuine brand model codes — counterfeit adapters dominate marketplace bans.",
        "Store damaged or swollen cells outdoors away from sleeping areas.",
      ],
    },
    {
      title: "Beauty, Jewelry & Heavy Metals",
      query: "cadmium",
      bullets: [
        "Screen fast-fashion jewelry & children's accessories for cadmium, lead, and nickel limits.",
        "Inspect whitening creams for banned mercury or hydroquinone notices.",
        "Cross-check seller brand names before bulk dropship orders.",
      ],
    },
    {
      title: "Food, Formula & Allergens",
      query: "allergen",
      bullets: [
        "Verify undeclared milk, peanut, sesame, egg, and sulfite notices via lot/expiry date.",
        "Cross-check RappelConso, UK FSA, CFIA & USDA FSIS for cold-chain listeria recalls.",
        "Never ignore Class I contamination notices even for unopened pantry items.",
      ],
    },
    {
      title: "Used Vehicles & VIN Safety",
      query: "vehicle",
      bullets: [
        "Run the 17-character VIN prefix in Search or Scanner before buying used cars or EVs.",
        "Inspect Takata airbag inflator, brake hose, and HV battery thermal update campaigns.",
        "Track Transport Canada / Safety Gate motor notices via Watchlist VIN slots.",
      ],
    },
  ];

  function renderBuyingGuides() {
    if (!el.guidesGrid) return;
    el.guidesGrid.innerHTML = BUYING_GUIDES.map((g) => `
      <article class="guide-card">
        <div>
          <h3>${esc(g.title)}</h3>
          <ul>${g.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
        </div>
        <button class="ghost-btn accent-ghost" data-guide-q="${esc(g.query)}" type="button">Inspect "${esc(g.query)}" Recalls →</button>
      </article>
    `).join("");
  }

  function loadFallbackFeedJs() {
    return new Promise((resolve) => {
      if (window.__BANWATCH_DATA__) {
        resolve(window.__BANWATCH_DATA__);
        return;
      }
      const script = document.createElement("script");
      script.src = `data/feed.js?v=${APP_BUILD}`;
      script.onload = () => resolve(window.__BANWATCH_DATA__ || { generated_at: "unavailable", analytics: {}, alerts: [] });
      script.onerror = () => resolve({ generated_at: "unavailable", analytics: {}, alerts: [] });
      document.body.appendChild(script);
    });
  }

  async function loadFeedData() {
    if (window.__BANWATCH_DATA__) return window.__BANWATCH_DATA__;
    if (location.protocol !== "file:") {
      try {
        const res = await fetch(`data/feed.json?v=${APP_BUILD}`, { cache: "no-store" });
        if (res.ok) return await res.json();
      } catch (err) {
        console.warn("Async feed.json fetch fell back to feed.js:", err);
      }
    }
    return await loadFallbackFeedJs();
  }

  async function init() {
    const data = await loadFeedData();
    state.alerts = prepareAlerts(data.alerts || []);
    state.analytics = data.analytics || {};
    state.generatedAt = data.generated_at || "live";

    el.metaUpdated.textContent = `SYNC: ${state.generatedAt}`;
    const jCount = state.analytics?.jurisdiction_count;
    const imgCount = state.analytics?.with_images_count;
    const gtinCount = state.analytics?.with_barcodes_count;
    el.metaCount.textContent = jCount
      ? `${state.alerts.length} RECORDS · ${jCount} JURISDICTIONS${imgCount ? ` · ${imgCount} PHOTOS` : ""}${gtinCount ? ` · ${gtinCount} GTIN/ASIN` : ""}`
      : `${state.alerts.length} RECORDS`;

    hydrateFilters();
    hydrateStateFromUrl();
    syncFilterControlsFromState();
    switchMainTab(state.mainTab);
    renderMarketControls();
    renderWatchlist();
    renderEarlyLag();
    renderAnalytics();
    renderBuyingGuides();
    renderSubBuilder();
    bindEvents();
    applyFilters();
    if (!state.alerts.length && state.generatedAt === "unavailable" && el.emptyState) {
      el.emptyState.textContent = "Unable to load the recall feed right now. Please refresh the page or check your connection.";
      el.emptyState.classList.remove("hidden");
    }
    if (state.alerts[0]) renderPoster(state.filtered[0] || state.alerts[0]);
    if (state.pendingRecordId) {
      const targetIdx = state.filtered.findIndex((a) => a.record_id === state.pendingRecordId);
      if (targetIdx >= 0) {
        openDrawerByIndex(targetIdx);
      } else {
        const directMatch = state.alerts.find((a) => a.record_id === state.pendingRecordId);
        if (directMatch) openDrawerForAlert(directMatch, -1);
      }
      state.pendingRecordId = "";
    }
  }

  init();
})();
