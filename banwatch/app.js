(() => {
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
    US_USDA_FSIS: "US USDA FSIS",
    US_FEDERAL_REGISTER_PI: "US Federal Register",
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
  const VIEW_KEY = "banwatch_view_mode_v1";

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
    spikeRegion: "ALL",
    spikeDir: "ALL",
    watchlist: Array.isArray(loadStorage(WATCHLIST_KEY, null))
      ? loadStorage(WATCHLIST_KEY, []).filter(Boolean).slice(0, 12)
      : ["Amazon", "lithium", "cadmium"],
    viewMode: loadStorage(VIEW_KEY, "table") === "cards" ? "cards" : "table",
    sortField: "score",
    sortDir: "desc",
    query: "",
    visibleLimit: 150,
    filtered: [],
    selectedIndex: -1,
    selected: null,
    subRegions: new Set(),
    subCategories: new Set(),
    subDelivery: "Telegram Bot",
    subMinScore: 70,
    subKeyword: "",
  };

  const el = {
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
    addWatchlistBtn: document.getElementById("add-watchlist-btn"),
    watchlistPills: document.getElementById("watchlist-pills"),
    watchlistMatchCount: document.getElementById("watchlist-match-count"),
    clearSearch: document.getElementById("clear-search"),
    sourceTabs: document.getElementById("source-tabs"),
    spikeRegionFilter: document.getElementById("spike-region-filter"),
    spikeDirTabs: document.getElementById("spike-dir-tabs"),
    spikeList: document.getElementById("spike-list"),
    channelBars: document.getElementById("channel-bars"),
    clusterBars: document.getElementById("cluster-bars"),
    earlyLagList: document.getElementById("early-lag-list"),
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
    shareViewBtn: document.getElementById("share-view-btn"),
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
    drawerCopy: document.getElementById("drawer-copy"),
    subRegionPills: document.getElementById("sub-region-pills"),
    subCategoryPills: document.getElementById("sub-category-pills"),
    subRegionsClear: document.getElementById("sub-regions-clear"),
    subCategoriesClear: document.getElementById("sub-categories-clear"),
    subDelivery: document.getElementById("sub-delivery"),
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

  function scoreClass(score) {
    if (score >= 90) return "score-crit";
    if (score >= 70) return "score-high";
    return "score-mid";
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
    const ms = Date.UTC(y, m - 1, d);
    return Number.isNaN(ms) ? null : ms;
  }

  function extractCleanRetailers(a) {
    const out = [];
    const seen = new Set();
    const add = (name) => {
      const clean = String(name || "")
        .replace(/^Other\(([^)]+)\)$/i, "$1")
        .replace(/\(\s*\)$/g, "")
        .replace(/\(https?:\/\/[^)]+\)$/i, "")
        .replace(/https?:\/\/(?:www\.)?/i, "")
        .split("/")[0]
        .trim();
      if (!clean || clean.length < 2 || /^(other|none|unknown|not specified|n\/a|-)$/i.test(clean)) return;
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push(clean);
      }
    };

    (a.channels || []).forEach(add);
    const rawSold = String(a.sold_at || "");
    if (rawSold) {
      rawSold.split(/[\/;|¤]+/).forEach((tok) => {
        const trimmed = tok.trim();
        if (!trimmed) return;
        const mOther = trimmed.match(/^Other\(([^)]+)\)/i);
        if (mOther) {
          add(mOther[1]);
          return;
        }
        const mNamed = trimmed.match(/^([A-Za-z0-9 &.'-]+)\(/);
        if (mNamed && mNamed[1].trim().toLowerCase() !== "other") {
          add(mNamed[1]);
          return;
        }
        if (trimmed.length <= 42) add(trimmed);
      });
    }
    return out.slice(0, 6);
  }

  function prepareAlerts(rawAlerts) {
    let maxMs = 0;
    const prepared = rawAlerts.map((a) => {
      const ms = parseDateMs(a.published_date);
      if (ms && ms > maxMs) maxMs = ms;
      a._ms = ms || 0;
      a._retailers = extractCleanRetailers(a);
      a._retailerStr = a._retailers.join(", ");
      a._hay = `${a.title} ${a.manufacturer} ${a.ban_reason} ${a.category} ${a.hazard_type} ${a.origin_country} ${a.jurisdiction} ${a.region || ""} ${a._retailerStr} ${a.sold_at || ""} ${a.batch_or_model || ""} ${(a.barcodes || []).join(" ")} ${(a.channels || []).join(" ")} ${a.action_taken} ${(a.triggers || []).join(" ")} ${a.record_id}`.toLowerCase();
      return a;
    });
    state.refMaxMs = maxMs || Date.now();
    return prepared;
  }

  function matchesWatchlist(a) {
    if (!state.watchlist.length) return false;
    return state.watchlist.some((kw) => a._hay.includes(kw.toLowerCase()));
  }

  function alertMatchesRegion(a, regionKey) {
    if (!regionKey || regionKey === "ALL") return true;
    return a.region === regionKey || a.jurisdiction === regionKey;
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
      if (state.viewMode !== "table") params.set("view", state.viewMode);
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
      if (params.has("region")) state.region = params.get("region") || "ALL";
      if (params.has("channel")) state.channel = params.get("channel") || "ALL";
      if (params.has("mfr")) state.manufacturer = params.get("mfr") || "ALL";
      if (params.has("origin")) state.origin = params.get("origin") || "ALL";
      if (params.has("trigger")) state.trigger = params.get("trigger") || "ALL";
      if (params.has("minScore")) state.minScore = Number(params.get("minScore") || 0);
      if (params.get("photos") === "1") state.photosOnly = true;
      if (params.get("gtin") === "1") state.barcodesOnly = true;
      if (params.get("wl") === "1") state.watchlistOnly = true;
      if (params.get("view") === "cards" || params.get("view") === "table") {
        state.viewMode = params.get("view");
      }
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
    el.viewTableBtn.classList.toggle("active", state.viewMode === "table");
    el.viewCardsBtn.classList.toggle("active", state.viewMode === "cards");
  }

  function renderWatchlist() {
    const matchCount = state.alerts.filter(matchesWatchlist).length;
    el.watchlistMatchCount.textContent = String(matchCount);
    if (!state.watchlist.length) {
      el.watchlistPills.innerHTML = `<span class="record-sub">Empty — type keyword above and click + Watchlist</span>`;
      return;
    }
    el.watchlistPills.innerHTML = state.watchlist
      .map(
        (kw, idx) => `
        <span class="watch-pill" data-kw="${esc(kw)}" title="Click to search ${esc(kw)}">
          <span>${esc(kw)}</span>
          <button type="button" data-del-idx="${idx}" aria-label="Remove ${esc(kw)}">✕</button>
        </span>`
      )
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
      if (a.origin_country && a.origin_country !== "unknown") originsSet.add(a.origin_country);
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
      countryGroup.label = "Specific Countries / Jurisdictions";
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
      .map(
        (item) => `
        <li class="lag-item">
          <div class="lag-meta">
            <span>${esc(item.category)}</span>
            <span>${esc(item.lag_or_effective_date || item.published_date)}</span>
          </div>
          <a href="${esc(item.url)}" target="_blank" rel="noopener">${esc(item.title)}</a>
        </li>`
      )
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
    el.kpiVelocityDelta.style.color = pctDelta > 5 ? "var(--rose)" : pctDelta < -5 ? "var(--emerald)" : "var(--cyan)";

    // Render pure SVG weekly trend bar + polyline (0 external dependencies)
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
        const fill = i === 7 ? "#38bdf8" : "rgba(99, 102, 241, 0.45)";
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
        <polyline fill="none" stroke="#5cc0b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${points}" />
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

  function applyFilters() {
    state.visibleLimit = 150;
    const q = state.query.trim().toLowerCase();
    state.filtered = state.alerts.filter((a) => {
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
      if (q && !a._hay.includes(q)) return false;
      return true;
    });
    sortFiltered();
    syncUrlState();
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
          const firstPhoto = (item.image_urls || [])[0];
          const photoHtml = firstPhoto
            ? `<div class="thumb-box"><img class="thumb-img" src="${esc(firstPhoto)}" alt="${esc(item.title)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentElement.innerHTML='<span class=thumb-empty>N/A</span>'" /></div>`
            : `<div class="thumb-box"><span class="thumb-empty">NO IMG</span></div>`;
          const triggersHtml = (item.triggers || []).slice(0, 4).map((t) => `<span class="trig-tag">${esc(t)}</span>`).join("");
          const codeHtml = (item.barcodes || []).slice(0, 2).map((c) => `<span class="gtin-badge">${c.startsWith("B0") ? "ASIN" : "GTIN"} ${esc(c)}</span>`).join("");
          const retailersHtml = renderRetailersBadges(item, 3);
          const reasonShort = (item.ban_reason || item.hazard_type || "").slice(0, 145);
          const reasonSuffix = (item.ban_reason || "").length > 145 ? "…" : "";
          return `
            <tr data-idx="${idx}">
              <td>${photoHtml}</td>
              <td><span class="score-badge ${scoreClass(item.severity_score)}">${item.severity_score}</span></td>
              <td>
                <span class="source-tag">${esc(item.source)}</span>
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
          const firstPhoto = (item.image_urls || [])[0];
          const mediaHtml = firstPhoto
            ? `<img src="${esc(firstPhoto)}" alt="${esc(item.title)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()" />`
            : `<span class="thumb-empty">NO PRODUCT PHOTO</span>`;
          const reasonShort = (item.ban_reason || item.hazard_type || "").slice(0, 150);
          const triggersHtml = (item.triggers || []).slice(0, 3).map((t) => `<span class="trig-tag">${esc(t)}</span>`).join("");
          const retailersHtml = (item._retailers || []).length
            ? `<div class="card-retailers"><span>Retailers:</span>${renderRetailersBadges(item, 3)}</div>`
            : "";
          return `
            <article class="recall-card" data-idx="${idx}">
              <div class="recall-card-media">
                ${mediaHtml}
                <div class="recall-card-badges">
                  <span class="jur-pill">${esc(item.jurisdiction)}</span>
                  <span class="score-badge ${scoreClass(item.severity_score)}">${item.severity_score}</span>
                </div>
              </div>
              <div class="recall-card-body">
                <div class="recall-card-meta">
                  <span>${esc(item.source)}</span>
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

  function openDrawerByIndex(idx) {
    if (idx < 0 || idx >= state.filtered.length) return;
    state.selectedIndex = idx;
    const item = state.filtered[idx];
    state.selected = item;

    el.drawerPrev.disabled = idx <= 0;
    el.drawerNext.disabled = idx >= state.filtered.length - 1;
    el.drawerSource.textContent = `${item.source} · ${item.record_id} (${idx + 1}/${state.filtered.length})`;
    el.drawerTitle.textContent = item.title;

    const imgs = item.image_urls || [];
    if (imgs.length) {
      el.drawerGallery.classList.remove("hidden");
      el.drawerGallery.innerHTML = imgs
        .map(
          (u) =>
            `<a href="${esc(u)}" target="_blank" rel="noopener"><img class="drawer-photo" src="${esc(u)}" alt="${esc(item.title)}" referrerpolicy="no-referrer" /></a>`
        )
        .join("");
    } else {
      el.drawerGallery.classList.add("hidden");
      el.drawerGallery.innerHTML = "";
    }

    el.drawerMeta.innerHTML = `
      <div><strong>Date:</strong> ${esc(item.published_date)}</div>
      <div><strong>Score:</strong> ${item.severity_score}/100</div>
      <div><strong>Manufacturer:</strong> ${esc(item.manufacturer || "Not specified")}</div>
      <div><strong>Origin:</strong> ${esc(item.origin_country)}</div>
      <div><strong>Jurisdiction:</strong> ${esc(item.jurisdiction)}</div>
      <div><strong>Region:</strong> ${esc(item.region || "Global")}</div>
      <div><strong>Category:</strong> ${esc(item.category)}</div>
      <div><strong>Retailers:</strong> ${esc(item._retailerStr || "Not specified")}</div>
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
    el.drawerLink.href = item.url || "#";
    el.drawerBackdrop.classList.remove("hidden");
    el.drawerBackdrop.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    el.drawerBackdrop.classList.add("hidden");
    el.drawerBackdrop.setAttribute("aria-hidden", "true");
    state.selectedIndex = -1;
  }

  function exportFilteredCsv() {
    const sample = state.filtered.slice(0, 25);
    const cols = [
      "severity_score", "source", "record_id", "published_date", "region", "jurisdiction",
      "manufacturer", "origin_country", "channels", "sold_at", "category", "barcodes",
      "batch_or_model", "ban_reason", "remedy_contact", "title", "image_urls", "url",
    ];
    const escapeCsv = (v) => `"${String(Array.isArray(v) ? v.join(" | ") : v ?? "").replace(/"/g, '""')}"`;
    const lines = [cols.join(",")];
    sample.forEach((row) => lines.push(cols.map((c) => escapeCsv(row[c])).join(",")));
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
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
    let searchTimer = null;
    el.searchInput.addEventListener("input", (e) => {
      state.query = e.target.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(applyFilters, 80);
    });

    el.addWatchlistBtn.addEventListener("click", () => {
      const kw = state.query.trim();
      if (!kw) return;
      if (!state.watchlist.some((w) => w.toLowerCase() === kw.toLowerCase())) {
        state.watchlist = [kw, ...state.watchlist].slice(0, 12);
        saveStorage(WATCHLIST_KEY, state.watchlist);
        renderWatchlist();
        applyFilters();
      }
    });

    el.watchlistPills.addEventListener("click", (e) => {
      const delBtn = e.target.closest("button[data-del-idx]");
      if (delBtn) {
        state.watchlist.splice(Number(delBtn.dataset.delIdx), 1);
        saveStorage(WATCHLIST_KEY, state.watchlist);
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

    el.clearSearch.addEventListener("click", () => {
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
      el.searchInput.value = "";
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

    el.shareViewBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText(location.href);
      el.shareViewBtn.textContent = "URL Copied ✓";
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
      }
    });

    el.feedTbody.addEventListener("click", (e) => {
      const tr = e.target.closest("tr[data-idx]");
      if (tr) openDrawerByIndex(Number(tr.dataset.idx));
    });

    el.cardsGrid.addEventListener("click", (e) => {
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
    el.drawerCopy.addEventListener("click", () => {
      if (!state.selected) return;
      navigator.clipboard?.writeText(JSON.stringify(state.selected, null, 2));
      el.drawerCopy.textContent = "Copied JSON ✓";
      setTimeout(() => {
        el.drawerCopy.textContent = "Copy JSON Record";
      }, 1400);
    });

    document.addEventListener("keydown", (e) => {
      const inDrawer = !el.drawerBackdrop.classList.contains("hidden");
      if (e.key === "Escape") {
        if (inDrawer) closeDrawer();
        else if (document.activeElement === el.searchInput) el.searchInput.blur();
      } else if (e.key === "/" && !inDrawer && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "SELECT") {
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

    el.subRegionsClear?.addEventListener("click", () => {
      state.subRegions.clear();
      renderSubBuilder();
    });

    el.subCategoriesClear?.addEventListener("click", () => {
      state.subCategories.clear();
      renderSubBuilder();
    });

    el.subDelivery?.addEventListener("change", (e) => {
      state.subDelivery = e.target.value;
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
      state.region = state.subRegions.size === 1 ? [...state.subRegions][0] : "ALL";
      state.minScore = state.subMinScore;
      if (state.subKeyword.trim()) {
        state.query = state.subKeyword.trim();
      } else if (state.subCategories.size === 1) {
        state.query = [...state.subCategories][0];
      } else {
        state.query = "";
      }
      el.searchInput.value = state.query;
      syncFilterControlsFromState();
      applyFilters();
      el.tableFrame?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    el.subCopyBtn?.addEventListener("click", () => {
      const cfg = buildSubConfig();
      navigator.clipboard?.writeText(JSON.stringify(cfg, null, 2));
      el.subCopyBtn.textContent = "Copied Config JSON ✓";
      setTimeout(() => {
        el.subCopyBtn.textContent = "Copy Alert Routing JSON Config";
      }, 1500);
    });
  }

  const SUB_REGION_OPTIONS = [
    "Europe",
    "North America",
    "Latin America",
    "Asia-Pacific",
    "US",
    "Canada",
    "Mexico",
    "Brazil",
    "Switzerland",
    "UK",
    "France",
    "EU (Germany)",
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
      min_severity_score: state.subMinScore,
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

    const matches = getSubMatches();
    const dayMs = 86400000;
    const recent30 = matches.filter((a) => a._ms && (state.refMaxMs - a._ms) / dayMs <= 30).length;
    const wkEst = Math.max(recent30 ? 1 : 0, Math.round(recent30 / 4.3));
    el.subMatchCount.textContent = `${matches.length.toLocaleString()} matching alerts`;
    el.subMatchMeta.textContent = `Est. ~${wkEst}/week · Delivery: ${state.subDelivery} · Score ≥ ${state.subMinScore}`;

    const cfg = buildSubConfig();
    const shortMsg = encodeURIComponent(
      `BanWatch Alert Stream (${cfg.delivery_channel}): Regions=${cfg.regions.join(",")} | Cats=${cfg.categories.join(",")}`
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
  }

  function loadFallbackFeedJs() {
    return new Promise((resolve) => {
      if (window.__BANWATCH_DATA__) {
        resolve(window.__BANWATCH_DATA__);
        return;
      }
      const script = document.createElement("script");
      script.src = "data/feed.js";
      script.onload = () => resolve(window.__BANWATCH_DATA__ || { generated_at: "unavailable", analytics: {}, alerts: [] });
      script.onerror = () => resolve({ generated_at: "unavailable", analytics: {}, alerts: [] });
      document.body.appendChild(script);
    });
  }

  async function loadFeedData() {
    if (window.__BANWATCH_DATA__) return window.__BANWATCH_DATA__;
    if (location.protocol !== "file:") {
      try {
        const res = await fetch("data/feed.json");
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
    renderWatchlist();
    renderEarlyLag();
    renderAnalytics();
    renderSubBuilder();
    bindEvents();
    applyFilters();
  }

  init();
})();
