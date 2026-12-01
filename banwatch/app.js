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

  function loadWatchlist() {
    try {
      const raw = localStorage.getItem(WATCHLIST_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter(Boolean).slice(0, 12);
      }
    } catch (_) {}
    return ["Amazon", "lithium", "cadmium"];
  }

  function saveWatchlist(list) {
    try {
      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  const state = {
    alerts: [],
    analytics: {},
    generatedAt: "",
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
    watchlist: loadWatchlist(),
    query: "",
    visibleLimit: 150,
    filtered: [],
    selected: null,
  };

  const el = {
    metaUpdated: document.getElementById("meta-updated"),
    metaCount: document.getElementById("meta-count"),
    visibleCount: document.getElementById("visible-count"),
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
    regionFilter: document.getElementById("region-filter"),
    channelFilter: document.getElementById("channel-filter"),
    manufacturerFilter: document.getElementById("manufacturer-filter"),
    originFilter: document.getElementById("origin-filter"),
    triggerFilter: document.getElementById("trigger-filter"),
    scoreFilter: document.getElementById("score-filter"),
    photoOnlyFilter: document.getElementById("photo-only-filter"),
    barcodeOnlyFilter: document.getElementById("barcode-only-filter"),
    watchlistOnlyFilter: document.getElementById("watchlist-only-filter"),
    feedTbody: document.getElementById("feed-tbody"),
    emptyState: document.getElementById("empty-state"),
    loadMoreWrap: document.getElementById("load-more-wrap"),
    loadMoreBtn: document.getElementById("load-more-btn"),
    exportCsvBtn: document.getElementById("export-csv-btn"),
    drawerBackdrop: document.getElementById("drawer-backdrop"),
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

  function itemHaystack(a) {
    return `${a.title} ${a.manufacturer} ${a.ban_reason} ${a.category} ${a.hazard_type} ${a.origin_country} ${a.jurisdiction} ${a.sold_at || ""} ${a.batch_or_model || ""} ${(a.barcodes || []).join(" ")} ${(a.channels || []).join(" ")} ${a.action_taken} ${(a.triggers || []).join(" ")} ${a.record_id}`.toLowerCase();
  }

  function matchesWatchlist(a) {
    if (!state.watchlist.length) return false;
    const hay = itemHaystack(a);
    return state.watchlist.some((kw) => hay.includes(kw.toLowerCase()));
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

  function parseDateMs(raw) {
    const s = String(raw || "").trim().slice(0, 10);
    let y, m, d;
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      [y, m, d] = s.split("-").map(Number);
    } else if (/^\d{2}[-/]\d{2}[-/]\d{4}$/.test(s)) {
      [d, m, y] = s.split(/[-/]/).map(Number);
    } else {
      return null;
    }
    const ms = Date.UTC(y, m - 1, d);
    return Number.isNaN(ms) ? null : ms;
  }

  function alertMatchesRegion(a, regionKey) {
    if (!regionKey || regionKey === "ALL") return true;
    return a.region === regionKey || a.jurisdiction === regionKey;
  }

  function hydrateFilters() {
    const regionCounts = new Map();
    const jurisCounts = new Map();
    state.alerts.forEach((a) => {
      if (a.region) regionCounts.set(a.region, (regionCounts.get(a.region) || 0) + 1);
      if (a.jurisdiction) jurisCounts.set(a.jurisdiction, (jurisCounts.get(a.jurisdiction) || 0) + 1);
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

    const chCounts = new Map();
    state.alerts.forEach((a) => {
      (a.channels || []).forEach((ch) => chCounts.set(ch, (chCounts.get(ch) || 0) + 1));
    });
    [...chCounts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .forEach(([ch, count]) => {
        const opt = document.createElement("option");
        opt.value = ch;
        opt.textContent = `${ch} (${count})`;
        el.channelFilter.appendChild(opt);
      });

    const mfrCounts = new Map();
    state.alerts.forEach((a) => {
      const m = (a.manufacturer || "").trim();
      if (m && m !== "Not specified" && m !== "Unbranded / Not specified") {
        mfrCounts.set(m, (mfrCounts.get(m) || 0) + 1);
      }
    });
    [...mfrCounts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .forEach(([mfr, count]) => {
        const opt = document.createElement("option");
        opt.value = mfr;
        opt.textContent = `${mfr} (${count})`;
        el.manufacturerFilter.appendChild(opt);
      });

    const origins = [...new Set(state.alerts.map((a) => a.origin_country).filter((x) => x && x !== "unknown"))].sort();
    origins.forEach((origin) => {
      const opt = document.createElement("option");
      opt.value = origin;
      opt.textContent = origin;
      el.originFilter.appendChild(opt);
    });

    const triggers = [...new Set(state.alerts.flatMap((a) => a.triggers || []))].sort();
    triggers.forEach((trig) => {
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

  function renderSpikeRadar() {
    const allMs = state.alerts.map((a) => parseDateMs(a.published_date)).filter((x) => x !== null);
    const refMs = allMs.length ? Math.max(...allMs) : Date.now();
    const dayMs = 86400000;

    const recentMap = new Map();
    const baseMap = new Map();
    let totalRecent = 0;
    let totalBase = 0;

    state.alerts.forEach((a) => {
      if (!alertMatchesRegion(a, state.spikeRegion)) return;
      const ms = parseDateMs(a.published_date);
      if (ms === null) return;
      const age = (refMs - ms) / dayMs;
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

  function applyFilters() {
    state.visibleLimit = 150;
    const q = state.query.trim().toLowerCase();
    state.filtered = state.alerts.filter((a) => {
      if (state.source !== "ALL" && a.source !== state.source) return false;
      if (!alertMatchesRegion(a, state.region)) return false;
      if (state.channel !== "ALL" && !(a.channels || []).includes(state.channel)) return false;
      if (state.manufacturer !== "ALL" && a.manufacturer !== state.manufacturer) return false;
      if (state.origin !== "ALL" && a.origin_country !== state.origin) return false;
      if (state.trigger !== "ALL" && !(a.triggers || []).includes(state.trigger)) return false;
      if (a.severity_score < state.minScore) return false;
      if (state.photosOnly && !(a.image_urls && a.image_urls.length > 0)) return false;
      if (state.barcodesOnly && !(a.barcodes && a.barcodes.length > 0)) return false;
      if (state.watchlistOnly && !matchesWatchlist(a)) return false;
      if (q && !itemHaystack(a).includes(q)) return false;
      return true;
    });
    renderTable();
  }

  function renderTable() {
    const shown = Math.min(state.visibleLimit, state.filtered.length);
    el.visibleCount.textContent = `Showing ${shown} of ${state.filtered.length} (${state.alerts.length} total)`;
    if (!state.filtered.length) {
      el.feedTbody.innerHTML = "";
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

    const rows = state.filtered.slice(0, state.visibleLimit).map((item, idx) => {
      const firstPhoto = (item.image_urls || [])[0];
      const photoHtml = firstPhoto
        ? `<div class="thumb-box"><img class="thumb-img" src="${esc(firstPhoto)}" alt="${esc(item.title)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentElement.innerHTML='<span class=thumb-empty>N/A</span>'" /></div>`
        : `<div class="thumb-box"><span class="thumb-empty">NO IMG</span></div>`;

      const triggersHtml = (item.triggers || [])
        .slice(0, 4)
        .map((t) => `<span class="trig-tag">${esc(t)}</span>`)
        .join("");

      const codeHtml = (item.barcodes || [])
        .slice(0, 2)
        .map((c) => `<span class="gtin-badge">${c.startsWith("B0") ? "ASIN" : "GTIN"} ${esc(c)}</span>`)
        .join("");
      const chanHtml = (item.channels || [])
        .slice(0, 2)
        .map((ch) => `<span class="channel-badge">${esc(ch)}</span>`)
        .join("");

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
          <td>
            <div class="record-title">${esc(item.title)}</div>
            <div class="record-sub">${esc(item.category)} · ${esc(item.record_id)}</div>
            <div>${codeHtml}${chanHtml}</div>
          </td>
          <td><div class="reason-cell">${esc(reasonShort)}${reasonSuffix}</div></td>
          <td><div class="trigger-row">${triggersHtml || '<span class="record-sub">—</span>'}</div></td>
        </tr>`;
    });
    el.feedTbody.innerHTML = rows.join("");
  }

  function openDrawer(item) {
    state.selected = item;
    el.drawerSource.textContent = `${item.source} · ${item.record_id}`;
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
      <div><strong>Category:</strong> ${esc(item.category)}</div>
    `;
    el.drawerReason.textContent = item.ban_reason || item.hazard_type || "No detailed reason provided.";
    const idParts = [];
    if ((item.barcodes || []).length) idParts.push(`Barcodes / ASIN: ${item.barcodes.join(", ")}`);
    if (item.batch_or_model) idParts.push(item.batch_or_model);
    el.drawerIdentifiers.textContent = idParts.length ? idParts.join(" | ") : "No GTIN / batch / model code provided in source record.";
    const soldParts = [];
    if ((item.channels || []).length) soldParts.push(`Channels: ${item.channels.join(", ")}`);
    if (item.sold_at) soldParts.push(item.sold_at);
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
  }

  function exportFilteredCsv() {
    const sample = state.filtered.slice(0, 25);
    const cols = [
      "severity_score",
      "source",
      "record_id",
      "published_date",
      "jurisdiction",
      "manufacturer",
      "origin_country",
      "category",
      "barcodes",
      "batch_or_model",
      "channels",
      "ban_reason",
      "remedy_contact",
      "title",
      "image_urls",
      "url",
    ];
    const escapeCsv = (v) => `"${String(Array.isArray(v) ? v.join(" | ") : v ?? "").replace(/"/g, '""')}"`;
    const lines = [cols.join(",")];
    sample.forEach((row) => {
      lines.push(cols.map((c) => escapeCsv(row[c])).join(","));
    });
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
    el.searchInput.addEventListener("input", (e) => {
      state.query = e.target.value;
      applyFilters();
    });

    el.addWatchlistBtn.addEventListener("click", () => {
      const kw = state.query.trim();
      if (!kw) return;
      if (!state.watchlist.some((w) => w.toLowerCase() === kw.toLowerCase())) {
        state.watchlist = [kw, ...state.watchlist].slice(0, 12);
        saveWatchlist(state.watchlist);
        renderWatchlist();
        applyFilters();
      }
    });

    el.watchlistPills.addEventListener("click", (e) => {
      const delBtn = e.target.closest("button[data-del-idx]");
      if (delBtn) {
        const idx = Number(delBtn.dataset.delIdx);
        state.watchlist.splice(idx, 1);
        saveWatchlist(state.watchlist);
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
      el.regionFilter.value = "ALL";
      el.channelFilter.value = "ALL";
      el.manufacturerFilter.value = "ALL";
      el.originFilter.value = "ALL";
      el.triggerFilter.value = "ALL";
      el.scoreFilter.value = "0";
      el.photoOnlyFilter.checked = false;
      el.barcodeOnlyFilter.checked = false;
      el.watchlistOnlyFilter.checked = false;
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

    el.regionFilter.addEventListener("change", (e) => {
      state.region = e.target.value;
      applyFilters();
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

    el.feedTbody.addEventListener("click", (e) => {
      const tr = e.target.closest("tr");
      if (!tr) return;
      const item = state.filtered[Number(tr.dataset.idx)];
      if (item) openDrawer(item);
    });

    el.exportCsvBtn.addEventListener("click", exportFilteredCsv);
    el.loadMoreBtn.addEventListener("click", () => {
      state.visibleLimit += 150;
      renderTable();
    });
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
  }

  async function init() {
    let data = window.__BANWATCH_DATA__ || null;
    if (!data) {
      try {
        const res = await fetch("data/feed.json");
        data = await res.json();
      } catch (err) {
        console.error("Failed to load BANWATCH feed:", err);
        data = { generated_at: "unavailable", analytics: {}, alerts: [] };
      }
    }

    state.alerts = data.alerts || [];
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
    renderWatchlist();
    renderEarlyLag();
    renderAnalytics();
    bindEvents();
    applyFilters();
  }

  init();
})();
