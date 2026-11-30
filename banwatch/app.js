(() => {
  const SOURCE_LABELS = {
    ALL: "All Sources",
    EU_SAFETY_GATE: "EU Safety Gate (27+ EEA)",
    OECD_GLOBAL: "OECD Global (LatAm/APAC/NA)",
    FR_RAPPELCONSO: "France RappelConso",
    UK_OPSS: "UK OPSS (Non-Food)",
    UK_FSA: "UK FSA (Food)",
    US_CPSC: "US CPSC (Consumer)",
    US_USDA_FSIS: "US USDA FSIS (Food)",
    US_FEDERAL_REGISTER_PI: "US Federal Register (Pre-Pub)",
    OONI_CONFIRMED_BLOCK: "OONI Digital Blocks",
  };

  const state = {
    alerts: [],
    analytics: {},
    generatedAt: "",
    source: "ALL",
    origin: "ALL",
    trigger: "ALL",
    minScore: 0,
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
    clearSearch: document.getElementById("clear-search"),
    sourceTabs: document.getElementById("source-tabs"),
    triggerBars: document.getElementById("trigger-bars"),
    clusterBars: document.getElementById("cluster-bars"),
    earlyLagList: document.getElementById("early-lag-list"),
    originFilter: document.getElementById("origin-filter"),
    triggerFilter: document.getElementById("trigger-filter"),
    scoreFilter: document.getElementById("score-filter"),
    feedTbody: document.getElementById("feed-tbody"),
    emptyState: document.getElementById("empty-state"),
    loadMoreWrap: document.getElementById("load-more-wrap"),
    loadMoreBtn: document.getElementById("load-more-btn"),
    exportCsvBtn: document.getElementById("export-csv-btn"),
    drawerBackdrop: document.getElementById("drawer-backdrop"),
    drawerClose: document.getElementById("drawer-close"),
    drawerSource: document.getElementById("drawer-source"),
    drawerTitle: document.getElementById("drawer-title"),
    drawerMeta: document.getElementById("drawer-meta"),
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

  function hydrateFilters() {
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

  function renderAnalytics() {
    const counts = { ALL: state.alerts.length };
    state.alerts.forEach((a) => {
      counts[a.source] = (counts[a.source] || 0) + 1;
    });

    const orderedSources = [
      "ALL",
      "EU_SAFETY_GATE",
      "OECD_GLOBAL",
      "FR_RAPPELCONSO",
      "US_CPSC",
      "US_USDA_FSIS",
      "UK_OPSS",
      "UK_FSA",
      "US_FEDERAL_REGISTER_PI",
      "OONI_CONFIRMED_BLOCK",
    ];
    el.sourceTabs.innerHTML = orderedSources
      .filter((key) => key === "ALL" || counts[key])
      .map(
        (key) => `
        <button class="source-btn ${state.source === key ? "active" : ""}" data-source="${esc(key)}" type="button">
          <span>${esc(SOURCE_LABELS[key] || key)}</span>
          <strong>${counts[key] || 0}</strong>
        </button>`
      )
      .join("");

    const topTriggers = (state.analytics.top_triggers || []).slice(0, 6);
    const maxTrig = topTriggers[0]?.[1] || 1;
    el.triggerBars.innerHTML = topTriggers
      .map(
        ([name, count]) => `
        <div class="bar-row" data-trigger="${esc(name)}" title="Click to filter by ${esc(name)}">
          <div class="bar-label-row">
            <span>${esc(name)}</span>
            <strong>${count}</strong>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.round((count / maxTrig) * 100)}%"></div></div>
        </div>`
      )
      .join("");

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
      if (state.origin !== "ALL" && a.origin_country !== state.origin) return false;
      if (state.trigger !== "ALL" && !(a.triggers || []).includes(state.trigger)) return false;
      if (a.severity_score < state.minScore) return false;
      if (q) {
        const hay = `${a.title} ${a.category} ${a.hazard_type} ${a.origin_country} ${a.jurisdiction} ${a.action_taken} ${(a.triggers || []).join(" ")} ${a.record_id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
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
      const triggersHtml = (item.triggers || [])
        .slice(0, 4)
        .map((t) => `<span class="trig-tag">${esc(t)}</span>`)
        .join("");

      return `
        <tr data-idx="${idx}">
          <td><span class="score-badge ${scoreClass(item.severity_score)}">${item.severity_score}</span></td>
          <td><span class="source-tag">${esc(item.source)}</span><div class="record-sub">${esc(item.jurisdiction)}</div></td>
          <td class="date-cell">${esc(item.published_date)}</td>
          <td>${esc(item.origin_country)}</td>
          <td><strong>${esc(item.category)}</strong><div class="record-sub">${esc(item.hazard_type)}</div></td>
          <td><div class="record-title">${esc(item.title)}</div><div class="record-sub">${esc(item.record_id)}</div></td>
          <td><div class="trigger-row">${triggersHtml || '<span class="record-sub">—</span>'}</div></td>
        </tr>`;
    });
    el.feedTbody.innerHTML = rows.join("");
  }

  function openDrawer(item) {
    state.selected = item;
    el.drawerSource.textContent = `${item.source} · ${item.record_id}`;
    el.drawerTitle.textContent = item.title;
    el.drawerMeta.innerHTML = `
      <div><strong>Date:</strong> ${esc(item.published_date)}</div>
      <div><strong>Score:</strong> ${item.severity_score}/100</div>
      <div><strong>Jurisdiction:</strong> ${esc(item.jurisdiction)}</div>
      <div><strong>Origin:</strong> ${esc(item.origin_country)}</div>
      <div><strong>Category:</strong> ${esc(item.category)}</div>
      <div><strong>Hazard:</strong> ${esc(item.hazard_type)}</div>
    `;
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
    const cols = ["severity_score", "source", "record_id", "published_date", "jurisdiction", "origin_country", "category", "hazard_type", "title", "url"];
    const escapeCsv = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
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

    el.clearSearch.addEventListener("click", () => {
      state.query = "";
      state.source = "ALL";
      state.origin = "ALL";
      state.trigger = "ALL";
      state.minScore = 0;
      el.searchInput.value = "";
      el.originFilter.value = "ALL";
      el.triggerFilter.value = "ALL";
      el.scoreFilter.value = "0";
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

    el.triggerBars.addEventListener("click", (e) => {
      const row = e.target.closest(".bar-row");
      if (!row) return;
      state.trigger = row.dataset.trigger || "ALL";
      el.triggerFilter.value = state.trigger;
      applyFilters();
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
    el.metaCount.textContent = jCount ? `${state.alerts.length} RECORDS · ${jCount} JURISDICTIONS` : `${state.alerts.length} RECORDS`;

    hydrateFilters();
    renderEarlyLag();
    renderAnalytics();
    bindEvents();
    applyFilters();
  }

  init();
})();
