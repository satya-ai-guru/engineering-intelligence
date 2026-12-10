/* ==========================================================================
   Shared UI: Reading Progress, Chapter Switcher (Cmd+K), Lightbox & Header
   ========================================================================== */
(function () {
  function initProgressBar() {
    const bar = document.getElementById("reading-progress");
    if (!bar) return;
    const update = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      bar.style.width = pct + "%";
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  function initLightbox() {
    let modal = document.getElementById("ei-lightbox");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "ei-lightbox";
      modal.className = "modal-backdrop";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.innerHTML = `
        <div class="lightbox-dialog">
          <div class="lightbox-head">
            <h3 id="lb-title">Figure</h3>
            <button type="button" class="modal-close" id="lb-close">Close (Esc)</button>
          </div>
          <img id="lb-img" class="lightbox-img" alt="" />
          <p id="lb-caption" class="lightbox-caption"></p>
        </div>`;
      document.body.appendChild(modal);
    }

    const close = () => modal.classList.remove("open");
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    document.getElementById("lb-close").addEventListener("click", close);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });

    document.addEventListener("click", (e) => {
      const fig = e.target.closest("[data-lightbox-src]");
      if (!fig) return;
      document.getElementById("lb-img").src = fig.getAttribute("data-lightbox-src");
      document.getElementById("lb-img").alt = fig.getAttribute("data-lightbox-title") || "";
      document.getElementById("lb-title").textContent = fig.getAttribute("data-lightbox-title") || "Figure";
      document.getElementById("lb-caption").textContent = fig.getAttribute("data-lightbox-caption") || "";
      modal.classList.add("open");
    });
  }

  function initSwitcher() {
    if (!window.EI_MANIFEST) return;
    let modal = document.getElementById("ei-switcher");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "ei-switcher";
      modal.className = "modal-backdrop";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.innerHTML = `
        <div class="switcher-dialog">
          <div class="switcher-search-wrap">
            <input type="search" id="switcher-input" class="switcher-input" placeholder="Jump to any chapter (e.g., Paradox, Evolution, Intro)..." aria-label="Search chapters" />
            <button type="button" class="modal-close" id="switcher-close">Esc</button>
          </div>
          <div class="switcher-list" id="switcher-list"></div>
        </div>`;
      document.body.appendChild(modal);
    }

    const input = document.getElementById("switcher-input");
    const list = document.getElementById("switcher-list");

    const renderList = (query = "") => {
      const q = query.trim().toLowerCase();
      const items = window.EI_MANIFEST.chapters.filter((ch) => {
        if (!q) return true;
        return (
          ch.title.toLowerCase().includes(q) ||
          ch.num.toLowerCase().includes(q) ||
          ch.partTitle.toLowerCase().includes(q)
        );
      });
      list.innerHTML = items
        .map((ch) => {
          const isLive = ch.status === "live";
          const href = isLive ? `chapter.html?ch=${ch.id}` : "#";
          return `
            <a href="${href}" class="switcher-item ${isLive ? "" : "disabled"}">
              <div>
                <div style="font-family:var(--font-mono);font-size:11px;color:var(--ink-subtle);">${ch.num} · ${ch.part}</div>
                <div style="font-weight:650;font-size:14px;">${ch.title}</div>
              </div>
              <span class="${isLive ? "pill-live" : "pill-upcoming"}">${isLive ? "LIVE" : "UP NEXT"}</span>
            </a>`;
        })
        .join("");
    };

    const open = () => {
      renderList("");
      modal.classList.add("open");
      setTimeout(() => input.focus(), 40);
    };
    const close = () => modal.classList.remove("open");

    input.addEventListener("input", () => renderList(input.value));
    document.getElementById("switcher-close").addEventListener("click", close);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    document.querySelectorAll("[data-open-switcher]").forEach((btn) => btn.addEventListener("click", open));
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open();
      } else if (e.key === "Escape") {
        close();
      }
    });
  }

  function initMobileSidebar() {
    const btn = document.getElementById("mobile-sidebar-toggle");
    const sb = document.getElementById("book-sidebar");
    if (!btn || !sb) return;
    btn.addEventListener("click", () => sb.classList.toggle("mobile-open"));
    document.addEventListener("click", (e) => {
      if (sb.classList.contains("mobile-open") && !sb.contains(e.target) && !btn.contains(e.target)) {
        sb.classList.remove("mobile-open");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initProgressBar();
    initLightbox();
    initSwitcher();
    initMobileSidebar();
  });
})();
