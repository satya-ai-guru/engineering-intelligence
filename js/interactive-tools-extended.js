/* ==========================================================================
   Interactive Executive Diagnostics & Simulators — Chapters 3 through 17
   ========================================================================== */
(function () {
  if (!window.EI_TOOLS) return;

  function renderSliderScorer(el, cfg) {
    el.innerHTML = `
      <div class="tool-container" id="${cfg.id}">
        <div class="tool-header">
          <div>
            <div class="tool-badge">${cfg.badge}</div>
            <h3>${cfg.title}</h3>
            <div class="tool-sub">${cfg.sub}</div>
          </div>
        </div>
        <div>
          ${cfg.dims.map((d) => `
            <div class="slider-row">
              <div class="slider-label">
                <strong>${d.name}</strong>
                <span>${d.hint}</span>
              </div>
              <input type="range" min="${cfg.min || 1}" max="${cfg.max || 5}" value="${d.val}" class="slider-input sc-in" data-k="${d.id}" aria-label="${d.name}" />
              <div class="slider-val" id="v-${cfg.id}-${d.id}">${d.val} / ${cfg.max || 5}</div>
            </div>`).join("")}
        </div>
        <div class="tool-result-box" id="res-${cfg.id}"></div>
      </div>`;

    const maxTotal = cfg.dims.length * (cfg.max || 5);
    const update = () => {
      let sum = 0;
      el.querySelectorAll(".sc-in").forEach((inp) => {
        const v = Number(inp.value);
        sum += v;
        document.getElementById(`v-${cfg.id}-${inp.dataset.k}`).textContent = `${v} / ${cfg.max || 5}`;
      });
      const out = cfg.evaluate(sum, maxTotal);
      document.getElementById(`res-${cfg.id}`).innerHTML = `
        <div>
          <div class="result-score-big">${sum} <span style="font-size:16px;color:#94A3B8;">/ ${maxTotal}</span></div>
          <div class="result-level-tag">${out.level}</div>
        </div>
        <div class="result-advice">
          <h4>${out.title}</h4>
          <p>${out.advice}</p>
        </div>`;
    };
    el.querySelectorAll(".sc-in").forEach((i) => i.addEventListener("input", update));
    update();
  }

  const origRender = window.EI_TOOLS.render.bind(window.EI_TOOLS);

  window.EI_TOOLS.render = function (toolId, el) {
    if (!el) return;
    if (["intro-readiness", "ch1-paradox-audit", "ch2-era-matrix"].includes(toolId)) {
      return origRender(toolId, el);
    }

    /* CHAPTER 3: Balanced Measurement Scorecard + Goodhart Detector */
    if (toolId === "ch3-scorecard") {
      const antiPatterns = [
        { metric: "Lines of Code (LOC)", gaming: "Engineers avoid refactoring and let AI emit verbose boilerplate (recall Bill Atkinson's −2,000 LOC).", fix: "Measure Lead Time for Changes + Code Survival / 30-Day Churn Rate." },
        { metric: "Raw Pull Request Count", gaming: "Trivial micro-commits split artificially; reviewers flooded (+91% PR review wait per Faros AI).", fix: "Track Median PR Cycle Time paired with Change Failure Rate (CFR)." },
        { metric: "AI Token Consumption", gaming: "'Tokenmaxxing' — engineers burn tokens on trivial loops (JetBrains 2026: 39×–240× variance per commit).", fix: "Track DX AI Measurement (Utilization + Impact on Lead Time + Cost per Merged Change)." },
        { metric: "Cross-Team Story Points", gaming: "Point inflation across squads; estimation theater replaces customer outcomes.", fix: "Use DORA Throughput + Quarterly DevEx Effectiveness (DXI) + Business Value." },
      ];
      el.innerHTML = `<div id="ch3-scorer"></div>
        <div class="tool-container">
          <div class="tool-header"><div>
            <div class="tool-badge">Goodhart's Law Defense · Chapter 3</div>
            <h3>Vanity Metric Anti-Pattern Explorer</h3>
            <div class="tool-sub">Click any commonly abused metric to inspect how engineers game it under AI—and the balanced Engineering Intelligence replacement.</div>
          </div></div>
          <div class="role-tabs" id="gh-tabs">${antiPatterns.map((a, i) => `<button type="button" class="role-tab ${i === 0 ? "active" : ""}" data-gi="${i}">${a.metric}</button>`).join("")}</div>
          <div id="gh-panel" class="stop-start-grid" style="margin-bottom:0;"></div>
        </div>`;
      renderSliderScorer(document.getElementById("ch3-scorer"), {
        id: "ch3-gsm",
        badge: "Interactive Diagnostic · Chapter 3",
        title: "Measurement Hygiene & Trust Audit (Score 5–25)",
        sub: "Score your organization's measurement system across Google GSM, DORA, SPACE, and LinkedIn DPH psychological safety principles.",
        dims: [
          { id: "m1", name: "1. Anti-Surveillance Psychological Safety", hint: "1: Individual telemetry in perf reviews · 5: Strict team-level aggregation charter", val: 3 },
          { id: "m2", name: "2. DORA Throughput + Instability Balance", hint: "1: Speed-only targets · 5: All 5 DORA metrics (Lead Time, Deploy, Recovery, CFR, Rework)", val: 3 },
          { id: "m3", name: "3. Quarterly Perceptual DevEx Surveys", hint: "1: No developer survey · 5: Validated quarterly Flow, Feedback & Cognitive Load survey", val: 2 },
          { id: "m4", name: "4. Goals-Signals-Metrics (GSM) Discipline", hint: "1: Dashboard sprawl · 5: Every KPI maps to an explicit goal and decision owner", val: 2 },
          { id: "m5", name: "5. AI Impact & Quality Guardrails", hint: "1: Seat/token vanity counts · 5: AI telemetry tied to PR latency, churn, and business impact", val: 2 },
        ],
        evaluate: (s) => s <= 10
          ? { level: "HIGH GOODHART RISK", title: "Surveillance & Vanity Trap", advice: "Retire individual output KPIs immediately and publish LinkedIn's Anti-Surveillance Charter before adding AI telemetry." }
          : s <= 18
          ? { level: "TRANSITIONAL MEASUREMENT", title: "Telemetry Present, Lacks Triangulation", advice: "Pair existing Git/CI metrics with a 12-question quarterly DevEx survey and add Deployment Rework Rate to guard against AI defects." }
          : { level: "HIGH-TRUST INTELLIGENCE", title: "Balanced Goals-Signals-Metrics System", advice: "Strong measurement maturity. Connect team scorecards directly to platform investment priorities and executive QBRs." },
      });
      const showGh = (idx) => {
        const a = antiPatterns[idx];
        el.querySelectorAll("#gh-tabs .role-tab").forEach((b, i) => b.classList.toggle("active", i === idx));
        document.getElementById("gh-panel").innerHTML = `
          <div class="stop-box"><strong>Gaming / Goodhart Failure Mode</strong>${a.gaming}</div>
          <div class="start-box"><strong>Healthy Engineering Intelligence Replacement</strong>${a.fix}</div>`;
      };
      el.querySelectorAll("#gh-tabs .role-tab").forEach((b) => b.addEventListener("click", () => showGh(Number(b.dataset.gi))));
      showGh(0);
      return;
    }

    /* CHAPTER 4: Developer Friction Audit & Annualized Dollar ROI Calculator */
    if (toolId === "ch4-friction-roi") {
      el.innerHTML = `
        <div class="tool-container" id="tool-ch4-roi">
          <div class="tool-header"><div>
            <div class="tool-badge">CFO-Ready Economics · Chapter 4</div>
            <h3>Developer Friction Cost &amp; Recovery ROI Calculator</h3>
            <div class="tool-sub">Model the true annual P&amp;L cost of flaky builds, slow PR waits, stale docs, and meeting interruptions (Atlassian/DX benchmark: 69% of devs lose ≥8 hrs/week).</div>
          </div></div>
          <div class="slider-row">
            <div class="slider-label"><strong>Engineering Organization Size</strong><span>Full-time software engineers</span></div>
            <input type="range" min="20" max="2000" step="10" value="250" class="slider-input" id="f-devs" />
            <div class="slider-val" id="fv-devs">250</div>
          </div>
          <div class="slider-row">
            <div class="slider-label"><strong>Fully Loaded Annual Cost per Engineer ($K)</strong><span>Salary + benefits + infra overhead</span></div>
            <input type="range" min="100" max="350" step="10" value="220" class="slider-input" id="f-cost" />
            <div class="slider-val" id="fv-cost">$220K</div>
          </div>
          <div class="slider-row">
            <div class="slider-label"><strong>Weekly Hours Lost to Friction per Engineer</strong><span>Industry median: 8–10 hrs/week (Atlassian 2025)</span></div>
            <input type="range" min="2" max="16" step="1" value="8" class="slider-input" id="f-hrs" />
            <div class="slider-val" id="fv-hrs">8 hrs</div>
          </div>
          <div class="slider-row">
            <div class="slider-label"><strong>Target Friction Reduction via DevEx &amp; Maker Blocks</strong><span>Achievable via CI stability, TechDocs &amp; Calendar Purge</span></div>
            <input type="range" min="15" max="70" step="5" value="40" class="slider-input" id="f-rec" />
            <div class="slider-val" id="fv-rec">40%</div>
          </div>
          <div class="calc-kpi-grid" id="ch4-kpis"></div>
        </div>`;
      const upd = () => {
        const devs = Number(document.getElementById("f-devs").value);
        const costK = Number(document.getElementById("f-cost").value);
        const hrs = Number(document.getElementById("f-hrs").value);
        const rec = Number(document.getElementById("f-rec").value) / 100;
        document.getElementById("fv-devs").textContent = devs;
        document.getElementById("fv-cost").textContent = `$${costK}K`;
        document.getElementById("fv-hrs").textContent = `${hrs} hrs`;
        document.getElementById("fv-rec").textContent = `${Math.round(rec * 100)}%`;
        const pctLost = hrs / 40;
        const annualLeakM = (devs * costK * pctLost) / 1000;
        const recoveredM = annualLeakM * rec;
        const recoveredFte = devs * pctLost * rec;
        const hrsSavedYr = devs * hrs * rec * 48;
        document.getElementById("ch4-kpis").innerHTML = `
          <div class="calc-kpi"><strong style="color:var(--stop-ink);">$${annualLeakM.toFixed(1)}M</strong><span>Annualized Friction Leak</span></div>
          <div class="calc-kpi"><strong style="color:var(--teal);">$${recoveredM.toFixed(1)}M</strong><span>Recoverable Annual Value</span></div>
          <div class="calc-kpi"><strong>+${recoveredFte.toFixed(0)} FTE</strong><span>Equivalent Capacity Unlocked</span></div>
          <div class="calc-kpi"><strong>${Math.round(hrsSavedYr / 1000).toLocaleString()}K hrs</strong><span>Engineering Hours Reclaimed / Yr</span></div>`;
      };
      ["f-devs", "f-cost", "f-hrs", "f-rec"].forEach((id) => document.getElementById(id).addEventListener("input", upd));
      upd();
      return;
    }

    /* CHAPTER 5: CNCF 4-Level IDP Maturity Scorer */
    if (toolId === "ch5-idp-maturity") {
      return renderSliderScorer(el, {
        id: "ch5-cncf",
        badge: "CNCF TAG App Delivery Model · Chapter 5",
        title: "Internal Developer Platform Maturity Scorer (Levels 1–4)",
        sub: "Score your platform across all 5 CNCF aspects (1 = Provisional, 2 = Operationalized, 3 = Scalable, 4 = Optimizing).",
        min: 1, max: 4,
        dims: [
          { id: "i1", name: "1. Investment & Staffing", hint: "1: Ad-hoc side project · 4: Dedicated funded Platform team + Product Manager", val: 2 },
          { id: "i2", name: "2. Adoption Model", hint: "1: Mandatory tickets (DORA rigidity risk) · 4: >80% voluntary Golden Path pull", val: 2 },
          { id: "i3", name: "3. Developer Interfaces & Escape Hatches", hint: "1: Raw YAML & tribal wiki · 4: Self-service Portal/CLI/IDE + clean escape hatches", val: 2 },
          { id: "i4", name: "4. Operations & Security Guardrails", hint: "1: Manual CAB/Sec approvals · 4: Automated Policy-as-Code & ephemeral environments", val: 2 },
          { id: "i5", name: "5. Platform Measurement", hint: "1: Uptime only · 4: Time-to-First-PR, Golden Path adoption %, Platform NPS, DORA", val: 2 },
        ],
        evaluate: (s) => s <= 8
          ? { level: "LEVEL 1 · PROVISIONAL", title: "Ticket Ops & Shadow Infrastructure", advice: "Start with a Thinnest Viable Platform (TVP) solving your #1 daily pain point and appoint a Platform PM before buying a heavy portal." }
          : s <= 13
          ? { level: "LEVEL 2 · OPERATIONALIZED", title: "Early Self-Service — Watch the Rigidity Trap", advice: "Avoid DORA's −8% throughput penalty by adding Netflix-style escape hatches and replacing manual mandates with superior developer UX." }
          : s <= 17
          ? { level: "LEVEL 3 · SCALABLE", title: "Product-Managed Golden Paths Active", advice: "Strong foundation. Expand ephemeral cloud devboxes and AI-accessible TechDocs to prepare for agentic engineering (Chapter 12)." }
          : { level: "LEVEL 4 · OPTIMIZING", title: "Industry-Leading IDP (Spotify / Expedia Tier)", advice: "Your platform earns voluntary adoption and serves as the decisive catalyst for AI agent ROI." },
      });
    }

    /* CHAPTER 6: Value Stream Flow Efficiency + Kingman Utilization Simulator */
    if (toolId === "ch6-flow-calc") {
      el.innerHTML = `
        <div class="tool-container">
          <div class="tool-header"><div>
            <div class="tool-badge">Value Stream &amp; Queuing Physics · Chapter 6</div>
            <h3>Flow Efficiency &amp; Utilization Queuing Simulator</h3>
            <div class="tool-sub">Model how wait queues crush Flow Efficiency—and how pushing team utilization above 80% triggers Reinertsen &amp; Kingman's exponential wait-time cliff.</div>
          </div></div>
          <div class="slider-row">
            <div class="slider-label"><strong>Total Active Touch Time per Feature (Hours)</strong><span>Actual hands-on design, coding, review &amp; deploy work</span></div>
            <input type="range" min="4" max="40" value="12" class="slider-input" id="fl-act" />
            <div class="slider-val" id="flv-act">12h</div>
          </div>
          <div class="slider-row">
            <div class="slider-label"><strong>Total Queue &amp; Wait Time per Feature (Hours)</strong><span>Waiting on PR pickup, flaky CI, QA, approvals &amp; handoffs</span></div>
            <input type="range" min="4" max="160" step="4" value="68" class="slider-input" id="fl-wait" />
            <div class="slider-val" id="flv-wait">68h</div>
          </div>
          <div class="slider-row">
            <div class="slider-label"><strong>Team Utilization Rate (%)</strong><span>Kingman Queue Multiplier = u / (1 − u); danger cliff above 80%</span></div>
            <input type="range" min="50" max="95" step="5" value="85" class="slider-input" id="fl-util" />
            <div class="slider-val" id="flv-util">85%</div>
          </div>
          <div class="calc-kpi-grid" id="ch6-kpis"></div>
        </div>`;
      const upd = () => {
        const act = Number(document.getElementById("fl-act").value);
        const wait = Number(document.getElementById("fl-wait").value);
        const util = Number(document.getElementById("fl-util").value);
        document.getElementById("flv-act").textContent = act + "h";
        document.getElementById("flv-wait").textContent = wait + "h";
        document.getElementById("flv-util").textContent = util + "%";
        const total = act + wait;
        const eff = (act / total) * 100;
        const u = util / 100;
        const qMult = u / (1 - u);
        document.getElementById("ch6-kpis").innerHTML = `
          <div class="calc-kpi"><strong style="color:${eff < 20 ? "var(--stop-ink)" : "var(--teal)"};">${eff.toFixed(1)}%</strong><span>Flow Efficiency (Active / Total)</span></div>
          <div class="calc-kpi"><strong>${total} hrs</strong><span>Total End-to-End Lead Time</span></div>
          <div class="calc-kpi"><strong style="color:${util >= 85 ? "var(--stop-ink)" : "var(--cobalt)"};">${qMult.toFixed(1)}×</strong><span>Kingman Queue Wait Multiplier</span></div>
          <div class="calc-kpi"><strong>${util > 80 ? "Overloaded" : "Optimal Flow"}</strong><span>${util > 80 ? "Cut WIP to 70–80% slack" : "Healthy buffer for fast PRs"}</span></div>`;
      };
      ["fl-act", "fl-wait", "fl-util"].forEach((id) => document.getElementById(id).addEventListener("input", upd));
      upd();
      return;
    }

    /* CHAPTER 7: SDLC AI Leverage vs Verification Risk Interactive Explorer */
    if (toolId === "ch7-sdlc-matrix") {
      const tasks = [
        { name: "Unit & Regression Tests", quad: "HIGH LEVERAGE · LOW RISK", roi: "30%–60% faster", risk: "Trivial assertions or flaky mocks", gate: "Assured LLMSE (Meta pattern): must compile, pass 5× reliably, and kill code mutants." },
        { name: "Legacy Codebase Q&A & Docs", quad: "HIGH LEVERAGE · LOW RISK", roi: "40%–70% faster ramp-up", risk: "Subtle hallucination on undocumented side effects", gate: "Cite exact file paths & line ranges; keep TechDocs versioned in Git." },
        { name: "Boilerplate & Framework Migrations", quad: "HIGH LEVERAGE · MEDIUM RISK", roi: "50%–80% faster", risk: "Package hallucination ('slopsquatting') & copy-paste bloat", gate: "Private dependency allowlist + strict linter/typecheck + small-batch PR caps." },
        { name: "Auth, Crypto & Billing Logic", quad: "HIGH LEVERAGE · CRITICAL RISK", roi: "15%–25% drafting lift", risk: "Silent privilege escalation, insecure defaults, subtle race conditions", gate: "Mandatory senior security review, SAST/DAST gates, and property-based integration tests." },
        { name: "Distributed Concurrency & State", quad: "MEDIUM LEVERAGE · CRITICAL RISK", roi: "Useful for prototyping", risk: "Deadlocks, non-idempotent retries, brownfield invariant violations", gate: "Human-authored architectural spec + chaos/load testing + formal invariant checks." },
      ];
      el.innerHTML = `
        <div class="tool-container">
          <div class="tool-header"><div>
            <div class="tool-badge">Risk-Tiered AI Governance · Chapter 7</div>
            <h3>SDLC AI Leverage vs. Verification Risk Explorer</h3>
            <div class="tool-sub">Select any engineering workflow to inspect its verified ROI band, primary AI failure mode, and mandatory verification guardrail.</div>
          </div></div>
          <div class="role-tabs" id="c7-tabs">${tasks.map((t, i) => `<button type="button" class="role-tab ${i === 0 ? "active" : ""}" data-ti="${i}">${t.name}</button>`).join("")}</div>
          <div id="c7-panel" class="mandate-actions-grid" style="margin-bottom:0;"></div>
        </div>`;
      const show = (i) => {
        const t = tasks[i];
        el.querySelectorAll("#c7-tabs .role-tab").forEach((b, idx) => b.classList.toggle("active", idx === i));
        document.getElementById("c7-panel").innerHTML = `
          <div class="mandate-action-item"><div class="mandate-action-owner">Governance Quadrant &amp; ROI</div><h4>${t.quad}</h4><p>Empirical Acceleration: <strong>${t.roi}</strong></p></div>
          <div class="mandate-action-item"><div class="mandate-action-owner" style="color:var(--stop-ink);">Primary Failure Mode</div><h4>What Breaks Without Guardrails</h4><p>${t.risk}</p></div>
          <div class="mandate-action-item" style="grid-column:1 / -1;border-left:4px solid var(--teal);"><div class="mandate-action-owner" style="color:var(--teal);">Required Deterministic Verification Gate</div><h4>Executive Implementation Standard</h4><p>${t.gate}</p></div>`;
      };
      el.querySelectorAll("#c7-tabs .role-tab").forEach((b) => b.addEventListener("click", () => show(Number(b.dataset.ti))));
      show(0);
      return;
    }

    /* CHAPTER 8: 5-Level Agent Autonomy & Sandbox Governance Checklist */
    if (toolId === "ch8-agent-autonomy") {
      const checks = [
        "Ephemeral isolated container / microVM sandbox (zero laptop execution)",
        "Zero production network egress & zero hardcoded static secrets",
        "Deterministic local verification oracle (compiler + typecheck + fast tests)",
        "Hard retry & token budget cap (e.g., max 2–3 CI autofix loops)",
        "Least-privilege scoped MCP tool permissions + prompt-injection filters",
        "100% human-in-the-loop merge accountability & full audit trajectory log",
      ];
      el.innerHTML = `
        <div class="tool-container">
          <div class="tool-header"><div>
            <div class="tool-badge">Agent Governance Gate · Chapter 8</div>
            <h3>Autonomous Agent Readiness &amp; Sandbox Safety Gate</h3>
            <div class="tool-sub">Check each guardrail currently enforced in your platform to determine the highest safe Engineering Agent Autonomy Level (L1–L5) you can deploy today.</div>
          </div></div>
          <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:18px;">
            ${checks.map((c, i) => `<label style="display:flex;gap:10px;align-items:center;padding:10px 14px;background:var(--bg-paper);border:1px solid var(--border);border-radius:6px;cursor:pointer;font-size:14px;">
              <input type="checkbox" class="c8-chk" ${i < 2 ? "checked" : ""} style="width:17px;height:17px;accent-color:var(--teal);" /> <span>${c}</span>
            </label>`).join("")}
          </div>
          <div class="tool-result-box" id="c8-res"></div>
        </div>`;
      const upd = () => {
        const n = el.querySelectorAll(".c8-chk:checked").length;
        const map = [
          ["LEVEL 1 · INLINE COPILOT ONLY", "Not Ready for Autonomous Agents", "Restrict usage to synchronous IDE autocomplete until sandboxing and deterministic verification are in place."],
          ["LEVEL 2 · INTERACTIVE CHAT", "Human-Driven Local Assistance Only", "Allow interactive repo chat with manual human command approval; block unattended PR generation."],
          ["LEVEL 3 · SCOPED TASK AGENT", "Supervised Single-Repo Agents", "Safe for developer-supervised bug fixes, unit test generation, and scoped refactors with mandatory human review."],
          ["LEVEL 4 · ASYNC BACKGROUND PR AGENT", "Ready for Fleet Migrations (Stripe / Amazon Tier)", "Deploy unattended background agents for dependency upgrades, CVEs, and test migrations with bounded CI loops."],
          ["LEVEL 5 · MULTI-AGENT ORCHESTRATION", "Full Governed Agentic Lifecycle", "All 6 enterprise guardrails active—safe to orchestrate specialized Coding, Review, QA, Security, and SRE agents."],
        ];
        const idx = n <= 1 ? 0 : n === 2 ? 1 : n <= 4 ? 2 : n === 5 ? 3 : 4;
        document.getElementById("c8-res").innerHTML = `
          <div><div class="result-score-big">${n} <span style="font-size:16px;color:#94A3B8;">/ 6</span></div><div class="result-level-tag">${map[idx][0]}</div></div>
          <div class="result-advice"><h4>${map[idx][1]}</h4><p>${map[idx][2]}</p></div>`;
      };
      el.querySelectorAll(".c8-chk").forEach((c) => c.addEventListener("change", upd));
      upd();
      return;
    }

    /* CHAPTER 9: AI Power User Mastery Self-Assessment + Copyable AGENTS.md */
    if (toolId === "ch9-power-user") {
      el.innerHTML = `<div id="c9-scorer"></div>
        <div class="tool-container">
          <div class="tool-header">
            <div><div class="tool-badge">Context Engineering Starter · Chapter 9</div><h3>Copy-Ready Repository <code>AGENTS.md</code> Blueprint</h3></div>
            <button type="button" class="copy-memo-btn" id="copy-agents-md">Copy AGENTS.md Template</button>
          </div>
          <pre class="code-block" id="agents-md-pre"><code># AGENTS.md — Repository Context & Verification Contract
## Architecture Boundaries
- Core domain logic lives in /src/domain (zero external I/O imports).
- API handlers live in /src/api and must validate payloads via Zod/Pydantic schemas.

## Verification Commands (Mandatory Before Opening PR)
- Fast lint &amp; typecheck: npm run check   (&lt; 5 seconds)
- Unit &amp; contract tests: npm test        (&lt; 30 seconds)

## Non-Negotiable Invariants
- Never disable, skip, or weaken existing tests to make CI pass.
- Keep PRs scoped (&lt; 300 LOC); split refactors from feature changes.
- Any auth, billing, or migration change requires senior architect review.</code></pre>
        </div>`;
      renderSliderScorer(document.getElementById("c9-scorer"), {
        id: "ch9-pu",
        badge: "4-Tier Mastery Diagnostic · Chapter 9",
        title: "AI Power User Mastery Self-Assessment (Score 4–20)",
        sub: "Benchmark individual or team fluency across the four core habits separating 5× Power Users from passive autocomplete users.",
        dims: [
          { id: "u1", name: "1. Context Engineering (AGENTS.md / Architecture Specs)", hint: "1: Ad-hoc 1-line prompts · 5: Versioned repo rules, schemas & clean context packs", val: 3 },
          { id: "u2", name: "2. Spec-Driven Decomposition", hint: "1: 'Build feature X' mega-prompts · 5: Crisp specs, acceptance tests & small batches", val: 3 },
          { id: "u3", name: "3. Verification-First Discipline", hint: "1: Visual skim & merge · 5: Automated tests, types & critical edge-case auditing", val: 3 },
          { id: "u4", name: "4. Parallel Agent Orchestration", hint: "1: Single inline tab-complete · 5: Parallel worktrees/background agents across tasks", val: 2 },
        ],
        evaluate: (s) => s <= 7
          ? { level: "TIER 1 · PASSIVE AUTOCOMPLETE (1.1×)", title: "Untapped Leverage — Start Context Engineering", advice: "Introduce versioned AGENTS.md files and move from line completion to spec-driven problem decomposition." }
          : s <= 12
          ? { level: "TIER 2 · CONVERSATIONAL COLLABORATOR (1.5×)", title: "Active Chat User — Build Verification Harnesses", advice: "Adopt verification-first test contracts and pair with Tier-4 Champions during live-repo dojos." }
          : s <= 16
          ? { level: "TIER 3 · CONTEXT & SPEC ENGINEER (3×)", title: "High-Craft AI Power User", advice: "Strong spec and verification rigor. Expand into parallel worktree orchestration and internal recipe sharing." }
          : { level: "TIER 4 · MULTI-AGENT ORCHESTRATOR (5×–10×)", title: "Elite AI-Native Systems Engineer", advice: "Design team-wide agent skills, mentor juniors via Socratic reviews, and shape platform harnesses." },
      });
      document.getElementById("copy-agents-md").addEventListener("click", (e) => {
        navigator.clipboard.writeText(document.getElementById("agents-md-pre").textContent).then(() => {
          e.target.textContent = "Copied AGENTS.md ✓";
          setTimeout(() => (e.target.textContent = "Copy AGENTS.md Template"), 2000);
        });
      });
      return;
    }

    /* CHAPTER 10: Enterprise AI Adoption Funnel Simulator */
    if (toolId === "ch10-adoption-funnel") {
      el.innerHTML = `
        <div class="tool-container">
          <div class="tool-header"><div>
            <div class="tool-badge">Adoption Economics Simulator · Chapter 10</div>
            <h3>License-Drop vs. Structured Adoption Flywheel Simulator</h3>
            <div class="tool-sub">Compare how many engineers become true AI Power Users under a passive license rollout versus a structured program (Champions + InfoSec Gateway + Dojos).</div>
          </div></div>
          <div class="slider-row">
            <div class="slider-label"><strong>Total Licensed Engineers</strong><span>Enterprise seat base</span></div>
            <input type="range" min="50" max="2000" step="50" value="400" class="slider-input" id="ad-devs" />
            <div class="slider-val" id="adv-devs">400</div>
          </div>
          <div class="role-tabs" id="ad-mode" style="margin-top:12px;">
            <button type="button" class="role-tab" data-m="drop">Passive "License-Drop" Rollout</button>
            <button type="button" class="role-tab active" data-m="flywheel">Structured 5-Stage Adoption Flywheel</button>
          </div>
          <div class="calc-kpi-grid" id="ad-kpis"></div>
        </div>`;
      let mode = "flywheel";
      const upd = () => {
        const n = Number(document.getElementById("ad-devs").value);
        document.getElementById("adv-devs").textContent = n;
        const rates = mode === "drop" ? [0.55, 0.25, 0.08, "High Shadow AI"] : [0.92, 0.78, 0.58, "Governed Gateway"];
        document.getElementById("ad-kpis").innerHTML = `
          <div class="calc-kpi"><strong>${Math.round(n * rates[0])}</strong><span>Activated (${Math.round(rates[0] * 100)}%)</span></div>
          <div class="calc-kpi"><strong>${Math.round(n * rates[1])}</strong><span>Weekly Active Users (${Math.round(rates[1] * 100)}%)</span></div>
          <div class="calc-kpi"><strong style="color:${mode === "flywheel" ? "var(--teal)" : "var(--stop-ink)"};">${Math.round(n * rates[2])}</strong><span>True Power Users (${Math.round(rates[2] * 100)}%)</span></div>
          <div class="calc-kpi"><strong>${rates[3]}</strong><span>Security &amp; Governance Posture</span></div>`;
      };
      document.getElementById("ad-devs").addEventListener("input", upd);
      el.querySelectorAll("#ad-mode .role-tab").forEach((b) => b.addEventListener("click", () => {
        mode = b.dataset.m;
        el.querySelectorAll("#ad-mode .role-tab").forEach((x) => x.classList.toggle("active", x === b));
        upd();
      }));
      upd();
      return;
    }

    /* CHAPTER 11: Engineering Intelligence Build-vs-Buy Decision Scorer */
    if (toolId === "ch11-ei-build-buy") {
      return renderSliderScorer(el, {
        id: "ch11-bb",
        badge: "Architecture Decision Tool · Chapter 11",
        title: "Engineering Intelligence Platform: Buy vs. Hybrid vs. Build Scorer",
        sub: "Score your organization's scale and engineering-data capacity (1 = Low, 5 = High) to get a tailored SEI architecture recommendation.",
        dims: [
          { id: "b1", name: "1. Engineering Headcount & Tool Complexity", hint: "1: <150 devs, standard GitHub/Jira · 5: 1,500+ devs, custom internal VCS/CI", val: 3 },
          { id: "b2", name: "2. Dedicated Data / EngProd Engineering Capacity", hint: "1: Zero dedicated data engineers · 5: Dedicated 5+ person EngProd data team", val: 2 },
          { id: "b3", name: "3. Need for Custom Internal AI & Cost Join Keys", hint: "1: Standard Copilot/Cursor dashboards · 5: Custom internal MCP/agent trajectory warehouse", val: 3 },
          { id: "b4", name: "4. Urgency of 90-Day Executive Visibility", hint: "1: Multi-quarter horizon OK · 5: Need Board-ready DORA + DevEx + AI ROI in <60 days (inverted)", val: 2 },
        ],
        evaluate: (s) => s <= 9
          ? { level: "RECOMMENDATION · BUY COMMERCIAL SEI", title: "Deploy a Commercial SEI Platform (DX / LinearB / Swarmia / Jellyfish)", advice: "Avoid burning 12 months building fragile ETL connectors. Ship live DORA + DevEx + AI Measurement dashboards in 30 days and focus engineers on fixing bottlenecks." }
          : s <= 15
          ? { level: "RECOMMENDATION · HYBRID CANONICAL MODEL", title: "Commercial DevEx + Open-Source Canonical Warehouse (Apache DevLake / Faros CE)", advice: "Combine fast commercial DevEx surveys with an extensible Snowflake/BigQuery canonical SDLC schema for custom LLM gateway and token FinOps joins." }
          : { level: "RECOMMENDATION · CUSTOM INTERNAL EI PLATFORM", title: "Build Custom Platform (LinkedIn DPH / Google EngProd Tier)", advice: "Your scale and proprietary toolchain justify a dedicated Engineering Intelligence platform team building custom OpenTelemetry + canonical graph pipelines." },
      });
    }

    /* CHAPTER 12: 6-Layer Agent-Readiness AI-IDP Audit */
    if (toolId === "ch12-ai-idp-audit") {
      return renderSliderScorer(el, {
        id: "ch12-idp",
        badge: "6-Layer Architecture Audit · Chapter 12",
        title: "AI-Powered IDP Agent-Readiness Audit (Score 6–30)",
        sub: "Evaluate each layer of your Internal Developer Platform from 1 (Human-Only Legacy) to 5 (Agent-Ready Operating System).",
        dims: [
          { id: "l1", name: "Layer 1: Multi-Surface Entrypoints", hint: "IDE, CLI, Slack/Ticket triggers, Portal & background fleet orchestrators", val: 3 },
          { id: "l2", name: "Layer 2: Context & MCP Integration Bus", hint: "Centralized MCP Gateway, cross-repo Zoekt search, Knowledge Graph, AGENTS.md", val: 2 },
          { id: "l3", name: "Layer 3: Living Golden Paths & Agent Skills", hint: "Golden State scorecards, hybrid deterministic+agentic Blueprints, Git-versioned skills", val: 2 },
          { id: "l4", name: "Layer 4: Ephemeral Sandboxes & Verification", hint: "10–30s pre-warmed Devboxes / microVMs, sub-5s local linters, bounded CI", val: 2 },
          { id: "l5", name: "Layer 5: LLM Gateway & Policy-as-Code", hint: "Multi-model routing, zero-secret injection, OAuth/EMA, DLP redaction, OPA/Kyverno", val: 3 },
          { id: "l6", name: "Layer 6: Telemetry & Clean-Room Evals", hint: "OpenTelemetry GenAI trajectories, eval suites, token FinOps, self-healing loops", val: 2 },
        ],
        evaluate: (s) => s <= 12
          ? { level: "TRADITIONAL HUMAN PORTAL", title: "Upgrade Context & Gateway Layers First", advice: "Stand up a unified LLM/MCP Gateway (Layer 5) and versioned repo context (Layer 2) before deploying autonomous background agents." }
          : s <= 21
          ? { level: "AI-AUGMENTED IDP", title: "Invest in Ephemeral Sandboxes & Shift-Left Verification", advice: "Strong momentum. Add 10-second pre-warmed Devboxes and sub-5s deterministic verifiers (Layer 4) to unlock Stripe/Spotify-grade agent velocity." }
          : { level: "AGENT-READY ENGINEERING OS", title: "Frontier AI-Native IDP Architecture", advice: "All 6 layers reinforce each other—ready for continuous fleet maintenance, clean-room evals, and multi-model FinOps." },
      });
    }

    /* CHAPTER 13: AI Leadership Quadrant Diagnostic */
    if (toolId === "ch13-leadership-quadrant") {
      el.innerHTML = `
        <div class="tool-container">
          <div class="tool-header"><div>
            <div class="tool-badge">Organizational Change Diagnostic · Chapter 13</div>
            <h3>The AI Leadership Quadrant Diagnostic</h3>
            <div class="tool-sub">Plot your organization's current Strategic Urgency and Psychological Safety / Enablement (1–10) to diagnose your quadrant and exact executive move.</div>
          </div></div>
          <div class="slider-row">
            <div class="slider-label"><strong>Strategic Urgency &amp; Executive Accountability (1–10)</strong><span>1: Ambiguous stance · 10: Clear CEO governance &amp; strategic priority</span></div>
            <input type="range" min="1" max="10" value="7" class="slider-input" id="lq-urg" />
            <div class="slider-val" id="lqv-urg">7 / 10</div>
          </div>
          <div class="slider-row">
            <div class="slider-label"><strong>Psychological Safety, Enablement &amp; J-Curve Space (1–10)</strong><span>1: Threat framing &amp; zero buffer · 10: Paved platform + 15% learning buffer</span></div>
            <input type="range" min="1" max="10" value="4" class="slider-input" id="lq-saf" />
            <div class="slider-val" id="lqv-saf">4 / 10</div>
          </div>
          <div class="tool-result-box" id="lq-res"></div>
        </div>`;
      const upd = () => {
        const u = Number(document.getElementById("lq-urg").value);
        const s = Number(document.getElementById("lq-saf").value);
        document.getElementById("lqv-urg").textContent = `${u} / 10`;
        document.getElementById("lqv-saf").textContent = `${s} / 10`;
        let tag, title, advice;
        if (u < 6 && s < 6) {
          tag = "BOTTOM-LEFT · PASSIVE DRIFT";
          title = "Stagnation & Unmanaged Shadow AI";
          advice = "Default-to-no Legal/InfoSec policies are driving shadow AI. Executive move: publish a clear customer-focused AI stance and deploy a safe enterprise LLM proxy within 30 days.";
        } else if (u >= 6 && s < 6) {
          tag = "TOP-LEFT · MANDATE BACKLASH RISK";
          title = "High Urgency / Low Safety (Duolingo / Tokenmaxxing Trap)";
          advice = "Recovery move: drop token/usage quotas immediately, reframe AI around craft elevation and customer ambition, and fund a 10%–15% J-curve sprint buffer to thaw frozen middle managers.";
        } else if (u < 6 && s >= 6) {
          tag = "BOTTOM-RIGHT · HOBBYIST EXPERIMENTATION";
          title = "Trapped Before Geoffrey Moore's Chasm";
          advice = "Scale move: move beyond isolated early-adopter hackathons by attaching executive accountability, enabling teams, and redesigned end-to-end workflows for the pragmatic majority.";
        } else {
          tag = "TOP-RIGHT · HIGH-TRUST AI TRANSFORMATION";
          title = "Target State (Shopify / Canva / Microsoft Tier)";
          advice = "Anchor gains permanently by updating engineering career ladders, AI-assisted hiring loops, and outcome-based performance reviews.";
        }
        document.getElementById("lq-res").innerHTML = `
          <div><div class="result-score-big">${u} · ${s}</div><div class="result-level-tag">${tag}</div></div>
          <div class="result-advice"><h4>${title}</h4><p>${advice}</p></div>`;
      };
      ["lq-urg", "lq-saf"].forEach((id) => document.getElementById(id).addEventListener("input", upd));
      upd();
      return;
    }

    /* CHAPTER 14: Lean Pod, Apprenticeship & Responsible AI Health Check */
    if (toolId === "ch14-pod-ethics") {
      return renderSliderScorer(el, {
        id: "ch14-hlth",
        badge: "Talent & Responsible AI Audit · Chapter 14",
        title: "Lean Pod, Junior Pipeline & Responsible AI Readiness (Score 5–25)",
        sub: "Evaluate how well your org balances lean AI-native pods with junior apprenticeship health and NIST/OWASP Responsible AI governance.",
        dims: [
          { id: "p1", name: "1. Lean Systems Pod Topology (3–5 Engineers)", hint: "1: 12+ person handoff squads · 5: Compact autonomous full-stack pods", val: 3 },
          { id: "p2", name: "2. Protected Entry-Level Hiring & Apprenticeships", hint: "1: Junior hiring frozen (Hollow Pyramid) · 5: Structured Socratic AI-era apprenticeship", val: 2 },
          { id: "p3", name: "3. Anti-Cognitive-Atrophy Review Rituals", hint: "1: Blind AI code merges · 5: Explain-before-merge & manual debugging drills", val: 2 },
          { id: "p4", name: "4. NIST AI RMF & EU AI Act Governance", hint: "1: Uninventoried AI models · 5: Live risk register, provenance & compliance gates", val: 3 },
          { id: "p5", name: "5. OWASP LLM Top 10 Security Testing", hint: "1: No prompt-injection/DLP testing · 5: Automated adversarial red-teaming in CI", val: 2 },
        ],
        evaluate: (s) => s <= 11
          ? { level: "FRAGILE PIPELINE & COMPLIANCE GAP", title: "High Long-Term Talent & Regulatory Exposure", advice: "Re-open intentional junior apprenticeships with Socratic coaching and implement an OWASP LLM Top 10 + NIST AI RMF baseline immediately." }
          : s <= 18
          ? { level: "BUILDING SUSTAINABLE SYSTEMS", title: "Solid Progress — Close Governance & Skill Gaps", advice: "Adopt Harvard CS50 / Anthropic RCT comprehension habits in code reviews and automate model provenance checks in CI." }
          : { level: "RESILIENT & RESPONSIBLE AI ORG", title: "Sustainable Talent + Trust Moat", advice: "Your organization captures lean-pod speed while continuously growing senior systems architects and maintaining audit-ready Responsible AI." },
      });
    }

    /* CHAPTER 15: Amdahl's Law 10x Compounding Simulator + CFO TCO Calculator */
    if (toolId === "ch15-amdahl-roi") {
      el.innerHTML = `
        <div class="tool-container">
          <div class="tool-header"><div>
            <div class="tool-badge">System Physics &amp; CFO Economics · Chapter 15</div>
            <h3>Amdahl's Law 10x Compounding Velocity Simulator</h3>
            <div class="tool-sub">Compare the hard ceiling of coding-only AI (when coding is 18% of SDLC) against compounding all four multiplicative layers across the 30-90-365 Playbook.</div>
          </div></div>
          <div class="slider-row">
            <div class="slider-label"><strong>1. Friction &amp; Queue Removal Multiplier</strong><span>Target: 1.5× (calendar purge, flaky CI fix, docs)</span></div>
            <input type="range" min="1.0" max="1.8" step="0.1" value="1.5" class="slider-input c15-s" id="m-fric" />
            <div class="slider-val" id="mv-fric">1.5×</div>
          </div>
          <div class="slider-row">
            <div class="slider-label"><strong>2. Golden Path AI-IDP &amp; Context Bus Multiplier</strong><span>Target: 1.5× (Devboxes, MCP Toolshed, scaffolding)</span></div>
            <input type="range" min="1.0" max="1.8" step="0.1" value="1.5" class="slider-input c15-s" id="m-idp" />
            <div class="slider-val" id="mv-idp">1.5×</div>
          </div>
          <div class="slider-row">
            <div class="slider-label"><strong>3. Small-Batch Flow &amp; Shift-Left Verification</strong><span>Target: 1.5× (sub-5s linters, stacked PRs, AI pre-review)</span></div>
            <input type="range" min="1.0" max="1.8" step="0.1" value="1.5" class="slider-input c15-s" id="m-flow" />
            <div class="slider-val" id="mv-flow">1.5×</div>
          </div>
          <div class="slider-row">
            <div class="slider-label"><strong>4. Context-Hydrated Copilots &amp; Unattended Agents</strong><span>Target: 2.5×–3.0× (parallel agents &amp; fleet migrations)</span></div>
            <input type="range" min="1.0" max="3.2" step="0.1" value="2.6" class="slider-input c15-s" id="m-ai" />
            <div class="slider-val" id="mv-ai">2.6×</div>
          </div>
          <div class="calc-kpi-grid" id="c15-kpis"></div>
        </div>`;
      const upd = () => {
        const f = Number(document.getElementById("m-fric").value);
        const i = Number(document.getElementById("m-idp").value);
        const fl = Number(document.getElementById("m-flow").value);
        const ai = Number(document.getElementById("m-ai").value);
        document.getElementById("mv-fric").textContent = f.toFixed(1) + "×";
        document.getElementById("mv-idp").textContent = i.toFixed(1) + "×";
        document.getElementById("mv-flow").textContent = fl.toFixed(1) + "×";
        document.getElementById("mv-ai").textContent = ai.toFixed(1) + "×";
        const amdahlCodingOnly = 1 / ((1 - 0.18) + 0.18 / ai);
        const compound = f * i * fl * ai;
        document.getElementById("c15-kpis").innerHTML = `
          <div class="calc-kpi"><strong style="color:var(--mandate-accent);">${amdahlCodingOnly.toFixed(2)}×</strong><span>Coding-Only Amdahl Ceiling (p=18%)</span></div>
          <div class="calc-kpi"><strong style="color:var(--teal);">${compound.toFixed(1)}×</strong><span>Compounding System Velocity</span></div>
          <div class="calc-kpi"><strong>${(compound / amdahlCodingOnly).toFixed(1)}×</strong><span>Platform + Flow Leverage Bonus</span></div>
          <div class="calc-kpi"><strong>${compound >= 6 ? "10x Zone" : compound >= 3 ? "Scale Zone" : "Early Stage"}</strong><span>Playbook Trajectory</span></div>`;
      };
      el.querySelectorAll(".c15-s").forEach((s) => s.addEventListener("input", upd));
      upd();
      return;
    }

    /* CHAPTER 16: 5-Level AI-Native Engineering Organization Maturity Assessment */
    if (toolId === "ch16-ai-native-maturity") {
      return renderSliderScorer(el, {
        id: "ch16-mat",
        badge: "Signature Book Framework · Chapter 16",
        title: "5-Level AI-Native Engineering Organization Maturity Assessment (L1–L5)",
        sub: "Score each dimension from 1 (Ad-Hoc Tools) to 5 (AI-Native Adaptive Org) to see whether you have crossed the Operating-Model Inflection.",
        dims: [
          { id: "a1", name: "1. Architecture & Agent Harness", hint: "1: Personal LLM tabs · 3: Shared proxy + AGENTS.md · 5: Model-swappable Context Graph", val: 2 },
          { id: "a2", name: "2. Product Discovery & Prototyping", hint: "1: 6-week static PRDs · 3: Prototype-first discovery · 5: Continuous live code experiments", val: 2 },
          { id: "a3", name: "3. Team Topology & Roles", hint: "1: Siloed Scrum handoffs · 4: Compact Full-Stack Builder pods + Agent Infra team", val: 2 },
          { id: "a4", name: "4. Verification & Reliability Mesh", hint: "1: Manual PR queues · 4: <5s linters, visual verifiers & autonomous SRE loops", val: 2 },
          { id: "a5", name: "5. Metrics, FinOps & Accountability", hint: "1: Seat counts · 4: Agent PR merge rate, FinOps ROI & 100% human merge accountability", val: 2 },
        ],
        evaluate: (s) => s <= 9
          ? { level: "LEVELS 1–2 · TOOL-ONLY PLATEAU (~90% OF ORGS)", title: "'Paving the Goat Trails' — Redesign the Operating Model", advice: "Follow Bain's $4:$1 rule: invest in shared verification harnesses, prototype-first discovery, and MCP context to cross the Level 2→3 inflection." }
          : s <= 16
          ? { level: "LEVEL 3 · STANDARDIZED AI WORKFLOWS", title: "Inflection Crossed — Build Your Agent Platform", advice: "Stand up a compact 4–12 engineer Agent Infrastructure team delivering 10–30s Devboxes and a central MCP registry." }
          : s <= 21
          ? { level: "LEVEL 4 · AGENTIC IDP & SOFTWARE FACTORY", title: "Compounding AI-Native Leader (Stripe / Ramp Tier)", advice: "Your pods orchestrate parallel agents on deterministic rails. Expand closed-loop clean-room evals and FinOps routing." }
          : { level: "LEVEL 5 · AI-NATIVE ADAPTIVE ORGANIZATION", title: "Frontier Adaptive Enterprise", advice: "Every PR, diff, and incident upgrades institutional memory—unlocking 10%–25% EBITDA lift with high human craft." },
      });
    }

    /* CHAPTER 17: 2026–2035 Software 3.0 Horizon Explorer + Thriving Engineer Portfolio */
    if (toolId === "ch17-horizon-portfolio") {
      const horizons = {
        h1: { tag: "HORIZON 1 · 2026–2027", title: "Copilots & Bounded Agents", create: "IDE copilots + scoped background PR agents; file-by-file human diff review.", verify: "Automated tests, AI PR review & SAST/DAST (DARPA AIxCC: 86% autonomous bug discovery).", ops: "AI incident triage, automated dependency upgrades & legacy migration sprints.", human: "AI Power User: context engineer, code auditor, and single-agent director." },
        h2: { tag: "HORIZON 2 · 2028–2030", title: "Spec-Driven Verified Autonomy", create: "Executable specifications & architectural contracts compile into multi-service codebases.", verify: "Neuro-symbolic formal verification & Lean 4 / SMT proofs on critical paths (AWS Automated Reasoning: 99%).", ops: "Continuous autonomous algorithmic & infra optimization (DeepMind AlphaEvolve: 0.7% Borg compute).", human: "Systems Architect: spec author, multi-agent fleet orchestrator, invariant designer." },
        h3: { tag: "HORIZON 3 · 2031–2035", title: "Self-Healing & Malleable Ecosystems", create: "Continuous intent-to-software generation; ephemeral, user-malleable situational software ('New Clay').", verify: "Provably correct synthesis by default; autonomous zero-day detection and live patching.", ops: "Self-healing distributed systems preserving institutional memory across decades.", human: "Engineering Strategist: problem framer, taste & empathy steward, ethical owner." },
      };
      el.innerHTML = `
        <div class="tool-container">
          <div class="tool-header"><div>
            <div class="tool-badge">10-Year Strategic Explorer · Chapter 17</div>
            <h3>2026–2035 Software 3.0 Horizon Map Explorer</h3>
            <div class="tool-sub">Inspect how creation, verification, operations, and human engineering roles evolve across the next decade.</div>
          </div></div>
          <div class="role-tabs" id="h17-tabs">
            <button type="button" class="role-tab active" data-hk="h1">Horizon 1 (2026–2027)</button>
            <button type="button" class="role-tab" data-hk="h2">Horizon 2 (2028–2030)</button>
            <button type="button" class="role-tab" data-hk="h3">Horizon 3 (2031–2035)</button>
          </div>
          <div id="h17-grid" class="mandate-actions-grid" style="margin-bottom:0;"></div>
        </div>
        <div id="c17-scorer"></div>`;
      const showH = (k) => {
        const h = horizons[k];
        el.querySelectorAll("#h17-tabs .role-tab").forEach((b) => b.classList.toggle("active", b.dataset.hk === k));
        document.getElementById("h17-grid").innerHTML = `
          <div class="mandate-action-item"><div class="mandate-action-owner">Creation &amp; Coding</div><h4>${h.title}</h4><p>${h.create}</p></div>
          <div class="mandate-action-item"><div class="mandate-action-owner" style="color:var(--teal);">Verification &amp; Security</div><h4>Provable Trust</h4><p>${h.verify}</p></div>
          <div class="mandate-action-item"><div class="mandate-action-owner" style="color:var(--mandate-accent);">Operations &amp; Maintenance</div><h4>Autonomous Resilience</h4><p>${h.ops}</p></div>
          <div class="mandate-action-item"><div class="mandate-action-owner">Enduring Human Role</div><h4>Human Accountability</h4><p>${h.human}</p></div>`;
      };
      el.querySelectorAll("#h17-tabs .role-tab").forEach((b) => b.addEventListener("click", () => showH(b.dataset.hk)));
      showH("h1");
      renderSliderScorer(document.getElementById("c17-scorer"), {
        id: "ch17-edge",
        badge: "Career & Leadership Durability · Chapter 17",
        title: "The Thriving Engineer Durable Competency Portfolio (Score 5–25)",
        sub: "Score your personal or team strength on the 5 enduring human moats that compound as code syntax commoditizes.",
        dims: [
          { id: "t1", name: "1. Problem Framing & Specification Clarity", hint: "Turning ambiguous customer pain into crisp executable invariants", val: 3 },
          { id: "t2", name: "2. Architectural Taste & Simplicity", hint: "Recognizing when to delete complexity rather than layer more abstractions", val: 3 },
          { id: "t3", name: "3. Jagged Frontier Calibration (Centaur / Cyborg)", hint: "Knowing where AI adds +40% quality vs. where blind trust loses −19pp", val: 3 },
          { id: "t4", name: "4. Domain Empathy & Product Judgment", hint: "Deep understanding of user workflows, economics, and edge cases", val: 3 },
          { id: "t5", name: "5. Ethical & Production Accountability", hint: "Uncompromising ownership of security, reliability, and societal impact", val: 4 },
        ],
        evaluate: (s) => s <= 12
          ? { level: "SYNTAX-EXPOSED PORTFOLIO", title: "Accelerate Shift From Implementation to System Design", advice: "Invest intentionally in problem framing, formal specification habits, and domain modeling before routine implementation fully commoditizes." }
          : s <= 19
          ? { level: "COLLABORATIVE INTELLIGENCE BUILDER", title: "Strong Foundation — Sharpen Frontier Calibration", advice: "Practice alternating Centaur and Cyborg workflows and champion architectural simplicity across your team." }
          : { level: "SOFTWARE 3.0 LEADER", title: "Built to Thrive Across 2026–2035", advice: "Your durable human edge compounds directly with every leap in AI model capability." },
      });
    }
  };
})();
