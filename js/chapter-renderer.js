/* ==========================================================================
   Chapter Page Renderer — 3-Column Living Book Reader
   ========================================================================== */
(function () {
  function getParam(name, fallback) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name) || fallback;
  }

  function renderSidebar(activeId) {
    const sb = document.getElementById("book-sidebar");
    if (!sb || !window.EI_MANIFEST) return;

    const groups = [];
    const seen = new Map();
    window.EI_MANIFEST.chapters.forEach((ch) => {
      const key = `${ch.part}: ${ch.partTitle}`;
      if (!seen.has(key)) {
        const g = { key, part: ch.part, partTitle: ch.partTitle, items: [] };
        seen.set(key, g);
        groups.push(g);
      }
      seen.get(key).items.push(ch);
    });

    sb.innerHTML =
      `<div style="margin-bottom:16px;padding:0 10px 12px;border-bottom:1px solid var(--border);">
         <a href="index.html" style="font-family:var(--font-mono);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--cobalt);">← Book Overview</a>
       </div>` +
      groups
        .map(
          (g) => `
        <div class="sidebar-part">
          <div class="sidebar-part-title">${g.part} · ${g.partTitle}</div>
          ${g.items
            .map((ch) => {
              const live = ch.status === "live";
              const isActive = ch.id === activeId;
              if (!live) {
                return `<div class="sidebar-link disabled" title="Upcoming in full release">
                  <span><span class="sb-num">${ch.num}</span> ${ch.shortTitle}</span>
                </div>`;
              }
              return `<a href="chapter.html?ch=${ch.id}" class="sidebar-link ${isActive ? "active" : ""}">
                <span><span class="sb-num">${ch.num}</span> ${ch.shortTitle}</span>
                <span class="sb-dot" aria-label="Live"></span>
              </a>`;
            })
            .join("")}
        </div>`
        )
        .join("");
  }

  function renderMandateDossier(ch) {
    const m = ch.executiveMandate;
    return `
      <section class="mandate-dossier" id="executive-mandate" aria-labelledby="mandate-heading">
        <div class="mandate-dossier-top">
          <div class="mandate-eyebrow">
            <span>★ Executive Mandate · What Leaders Must Implement</span>
          </div>
          <div class="mandate-roles">
            ${m.roles.map((r) => `<span class="role-chip">${r}</span>`).join("")}
          </div>
        </div>
        <h2 id="mandate-heading">${m.headline}</h2>
        <p class="mandate-imperative">${m.coreImperative}</p>
        <div class="mandate-actions-grid">
          ${m.actions
            .map(
              (a) => `
            <div class="mandate-action-item">
              <div class="mandate-action-head">
                <span class="mandate-action-owner">${a.owner}</span>
                <span class="mandate-action-time">${a.timeframe}</span>
              </div>
              <h4>${a.title}</h4>
              <p>${a.detail}</p>
              <div class="mandate-signal">Target Signal: ${a.signal}</div>
            </div>`
            )
            .join("")}
        </div>
        <div class="stop-start-grid">
          <div class="stop-box">
            <strong>Stop Doing</strong>
            ${m.stopDoing}
          </div>
          <div class="start-box">
            <strong>Start Implementing</strong>
            ${m.startDoing}
          </div>
        </div>
        <div class="mandate-board-anchor">
          <strong>Board Anchor</strong>
          <span>${m.boardAnchor}</span>
        </div>
      </section>`;
  }

  function renderCasesTab(ch) {
    const cards = ch.tabs.cases.cards || [];
    const selector = cards.length
      ? `
      <div style="margin-bottom:14px;">
        <div class="section-kicker">Enterprise Evidence · ${cards.length} Verified Case Studies</div>
        <h2 style="font-family:var(--font-serif);font-size:26px;margin-bottom:6px;">Real-World Company Transformations</h2>
        <p style="font-size:14.5px;color:var(--ink-muted);margin:0 0 18px;">Select any organization below to inspect its strategic context, technical intervention, verified metrics, and leadership lessons.</p>
      </div>
      <div class="case-selector-grid" id="case-selector">
        ${cards
          .map(
            (c, idx) => `
          <button type="button" class="case-card-btn ${idx === 0 ? "active" : ""}" data-cs-idx="${idx}">
            <div class="cs-num">${c.number}</div>
            <h4>${c.company}</h4>
            <p>${c.subtitle || c.summary}</p>
          </button>`
          )
          .join("")}
      </div>
      <div class="case-detail-panel prose" id="case-detail-panel"></div>
      <details style="margin-top:24px;background:var(--bg-surface);border:1px solid var(--border);border-radius:var(--radius-md);padding:16px 20px;">
        <summary style="font-weight:700;cursor:pointer;color:var(--ink);">Read Full Cross-Case Synthesis &amp; Complete Case Study Dossier</summary>
        <div class="prose" style="margin-top:18px;">${ch.tabs.cases.fullHtml}</div>
      </details>`
      : `<div class="prose">${ch.tabs.cases.fullHtml}</div>`;

    return selector;
  }

  function renderVisualsTab(ch) {
    return `
      <div style="margin-bottom:24px;">
        <div class="section-kicker">Visual Architecture &amp; Source Artifacts</div>
        <h2 style="font-family:var(--font-serif);font-size:26px;margin-bottom:8px;">High-Resolution Diagrams &amp; Folder Artifacts</h2>
        <p style="font-size:14.5px;color:var(--ink-muted);margin:0 0 22px;">Click any figure to open full-screen zoom mode. All diagrams are publication-ready 16:9 visuals synced with the chapter's Google Drive research folder.</p>
      </div>
      ${ch.figures
        .map(
          (fig) => `
        <figure class="inline-figure" data-lightbox-src="${fig.src}" data-lightbox-title="${fig.number}: ${fig.title}" data-lightbox-caption="${fig.caption}">
          <div class="figure-frame">
            <img src="${fig.src}" alt="${fig.alt}" />
            <button type="button" class="figure-zoom-btn">Expand Full-Screen ⤢</button>
          </div>
          <figcaption>
            <span class="fig-label">${fig.number}</span> <strong>${fig.title}</strong> — ${fig.caption}
            <div style="margin-top:6px;font-family:var(--font-mono);font-size:11.5px;color:var(--teal);">Placement Cue: ${fig.placement}</div>
          </figcaption>
        </figure>`
        )
        .join("")}
      <div class="tool-container" style="margin-top:28px;">
        <div class="tool-badge">Source Google Drive Folder</div>
        <h3 style="font-family:var(--font-serif);font-size:22px;margin-bottom:8px;">Original Manuscript &amp; Research Dossiers</h3>
        <p style="font-size:14px;color:var(--ink-muted);margin:0 0 16px;">Every chapter page is compiled directly from the 4 research Google Docs, 2 custom PNGs, and original chapter draft inside Google Drive.</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <a href="${ch.driveFolderUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Open Chapter Drive Folder ↗</a>
          <a href="${ch.driveDocUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Open Original Chapter Google Doc ↗</a>
        </div>
      </div>
      <div class="prose" style="margin-top:28px;">${ch.tabs.visuals.html}</div>`;
  }

  function renderPager(activeId) {
    const live = window.EI_MANIFEST.chapters.filter((c) => c.status === "live");
    const idx = live.findIndex((c) => c.id === activeId);
    const prev = idx > 0 ? live[idx - 1] : null;
    const next = idx >= 0 && idx < live.length - 1 ? live[idx + 1] : null;

    return `
      <nav class="chapter-pager" aria-label="Chapter navigation">
        ${
          prev
            ? `<a href="chapter.html?ch=${prev.id}" class="pager-card prev">
                <div class="pager-dir">← Previous Chapter</div>
                <div class="pager-title">${prev.num}: ${prev.shortTitle}</div>
              </a>`
            : `<a href="index.html" class="pager-card prev">
                <div class="pager-dir">← Back to Overview</div>
                <div class="pager-title">Engineering Intelligence Home</div>
              </a>`
        }
        ${
          next
            ? `<a href="chapter.html?ch=${next.id}" class="pager-card next">
                <div class="pager-dir">Next Chapter →</div>
                <div class="pager-title">${next.num}: ${next.shortTitle}</div>
              </a>`
            : `<a href="mandates.html" class="pager-card next" style="border-color:var(--mandate-border);background:var(--mandate-bg);">
                <div class="pager-dir" style="color:var(--mandate-accent);">Review All 18 Leadership Actions →</div>
                <div class="pager-title">Executive Mandate Hub (All 18 Chapters)</div>
              </a>`
        }
      </nav>`;
  }

  function updateToc(ch, activeTab) {
    const tocList = document.getElementById("toc-list");
    if (!tocList) return;
    const baseItems = [{ id: "executive-mandate", title: "★ Executive Mandate" }];
    let tabItems = [];
    if (activeTab === "narrative") tabItems = ch.tabs.narrative.toc || [];
    else if (activeTab === "research") tabItems = ch.tabs.research.toc || [];
    else if (activeTab === "cases") tabItems = ch.tabs.cases.toc || [];
    else if (activeTab === "frameworks") tabItems = ch.tabs.frameworks.toc || [];
    else if (activeTab === "visuals") tabItems = ch.tabs.visuals.toc || [];

    const all = [...baseItems, ...tabItems.slice(0, 14)];
    tocList.innerHTML = all
      .map((item, i) => `<li><a href="#${item.id}" class="${i === 0 ? "active" : ""}">${item.title}</a></li>`)
      .join("");
  }

  function renderChapter(ch) {
    document.title = `${ch.chapterLabel}: ${ch.shortTitle} — Engineering Intelligence`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", ch.subtitle);

    renderSidebar(ch.id);

    const main = document.getElementById("chapter-root");
    main.innerHTML = `
      <header class="chapter-hero">
        <div class="chapter-breadcrumb">
          <span>${ch.part} · ${ch.partTitle}</span>
          <span>•</span>
          <span>${ch.chapterLabel}</span>
          <span class="pill-live">COMPLETE DOSSIER</span>
        </div>
        <h1>${ch.title}</h1>
        <p class="chapter-subtitle">${ch.subtitle}</p>
        <div class="chapter-meta-strip">
          <span>⏱ ${ch.readTime}</span>
          <span>•</span>
          <span>📚 ${ch.researchWords.toLocaleString()} words of verified research</span>
          <span>•</span>
          <span>📊 ${ch.figures.length} custom figures</span>
          <span>•</span>
          <span>🏢 ${(ch.tabs.cases.cards || []).length} case studies</span>
        </div>
        <div class="chapter-stats-grid">
          ${ch.keyStats
            .map(
              (s) => `
            <div class="stat-tile">
              <div class="stat-tile-val">${s.value}</div>
              <div class="stat-tile-lbl">${s.label}</div>
              <div class="stat-tile-src">${s.source}</div>
            </div>`
            )
            .join("")}
        </div>
      </header>

      ${renderMandateDossier(ch)}

      <div class="chapter-tabs-wrap" id="chapter-tabs-bar">
        <div class="chapter-tabs" role="tablist" aria-label="Chapter content layers">
          <button type="button" class="ch-tab-btn active" role="tab" data-tab="narrative" aria-selected="true">
            1. Narrative
          </button>
          <button type="button" class="ch-tab-btn" role="tab" data-tab="research" aria-selected="false">
            2. Research &amp; Data
          </button>
          <button type="button" class="ch-tab-btn" role="tab" data-tab="cases" aria-selected="false">
            3. Case Studies <span class="tab-count">${(ch.tabs.cases.cards || []).length}</span>
          </button>
          <button type="button" class="ch-tab-btn" role="tab" data-tab="frameworks" aria-selected="false">
            4. Frameworks &amp; Tools
          </button>
          <button type="button" class="ch-tab-btn" role="tab" data-tab="visuals" aria-selected="false">
            5. Figures &amp; Drive <span class="tab-count">${ch.figures.length}</span>
          </button>
        </div>
      </div>

      <section id="tab-narrative" class="tab-panel prose">${ch.tabs.narrative.html}</section>
      <section id="tab-research" class="tab-panel prose" hidden>${ch.tabs.research.html}</section>
      <section id="tab-cases" class="tab-panel" hidden>${renderCasesTab(ch)}</section>
      <section id="tab-frameworks" class="tab-panel" hidden>
        <div id="interactive-tool-mount"></div>
        <div class="prose">${ch.tabs.frameworks.html}</div>
      </section>
      <section id="tab-visuals" class="tab-panel" hidden>${renderVisualsTab(ch)}</section>

      ${renderPager(ch.id)}
    `;

    // Populate right rail artifact links
    const railArt = document.getElementById("rail-artifacts");
    if (railArt) {
      railArt.innerHTML = `
        <h5>Chapter Artifacts</h5>
        <a href="#executive-mandate">★ Executive Mandate</a>
        <a href="#" data-jump-tab="frameworks">⚙ Launch Interactive Tool</a>
        <a href="#" data-jump-tab="visuals">🖼 View All Figures (${ch.figures.length})</a>
        <a href="${ch.driveFolderUrl}" target="_blank" rel="noopener noreferrer">📁 Google Drive Folder ↗</a>`;
    }

    // Wire Case Studies selector
    const csCards = ch.tabs.cases.cards || [];
    const csDetail = document.getElementById("case-detail-panel");
    const showCase = (idx) => {
      if (!csDetail || !csCards[idx]) return;
      const c = csCards[idx];
      csDetail.innerHTML = `
        <div class="section-kicker" style="color:var(--teal);">${c.number}</div>
        <h2 style="margin-top:0;margin-bottom:6px;">${c.company}</h2>
        ${c.subtitle ? `<p style="font-family:var(--font-serif);font-size:18px;color:var(--ink-muted);margin-bottom:18px;">${c.subtitle}</p>` : ""}
        ${c.html}`;
      document.querySelectorAll("#case-selector .case-card-btn").forEach((b, i) => {
        b.classList.toggle("active", i === idx);
      });
    };
    if (csCards.length) {
      showCase(0);
      document.querySelectorAll("#case-selector .case-card-btn").forEach((btn) => {
        btn.addEventListener("click", () => showCase(Number(btn.dataset.csIdx)));
      });
    }

    // Mount Interactive Tool
    if (window.EI_TOOLS && ch.interactiveTool) {
      window.EI_TOOLS.render(ch.interactiveTool, document.getElementById("interactive-tool-mount"));
    }

    // Tab switching
    const activateTab = (tabName, scrollToBar = false) => {
      const valid = ["narrative", "research", "cases", "frameworks", "visuals"];
      const target = valid.includes(tabName) ? tabName : "narrative";
      document.querySelectorAll(".ch-tab-btn").forEach((b) => {
        const isAct = b.dataset.tab === target;
        b.classList.toggle("active", isAct);
        b.setAttribute("aria-selected", String(isAct));
      });
      document.querySelectorAll(".tab-panel").forEach((p) => {
        p.hidden = p.id !== "tab-" + target;
      });
      updateToc(ch, target);
      if (history.replaceState) {
        const url = new URL(window.location.href);
        url.hash = target;
        history.replaceState(null, "", url.toString());
      }
      if (scrollToBar) {
        const bar = document.getElementById("chapter-tabs-bar");
        if (bar) window.scrollTo({ top: bar.offsetTop - 72, behavior: "smooth" });
      }
    };

    document.querySelectorAll(".ch-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => activateTab(btn.dataset.tab, true));
    });
    document.querySelectorAll("[data-jump-tab]").forEach((lnk) => {
      lnk.addEventListener("click", (e) => {
        e.preventDefault();
        activateTab(lnk.dataset.jumpTab, true);
      });
    });

    const initialTab = window.location.hash ? window.location.hash.replace("#", "") : "narrative";
    activateTab(initialTab, false);
  }

  function loadChapter(chId) {
    const validLive = (window.EI_MANIFEST && window.EI_MANIFEST.liveChapterIds) || ["00", "01", "02"];
    const id = validLive.includes(chId) ? chId : "00";
    if (window.EI_CHAPTERS && window.EI_CHAPTERS[id]) {
      renderChapter(window.EI_CHAPTERS[id]);
      return;
    }
    const script = document.createElement("script");
    script.src = `data/chapters/ch${id}.js`;
    script.onload = () => {
      if (window.EI_CHAPTERS && window.EI_CHAPTERS[id]) {
        renderChapter(window.EI_CHAPTERS[id]);
      }
    };
    document.body.appendChild(script);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const chId = getParam("ch", "00");
    loadChapter(chId);
  });
})();
