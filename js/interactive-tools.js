/* ==========================================================================
   Interactive Executive Diagnostics & Calculators (Intro, Chapter 1, Chapter 2)
   ========================================================================== */
window.EI_TOOLS = {
  render(toolId, container) {
    if (!container) return;
    if (toolId === "intro-readiness") this.renderIntroReadiness(container);
    else if (toolId === "ch1-paradox-audit") this.renderCh1Tools(container);
    else if (toolId === "ch2-era-matrix") this.renderCh2Tools(container);
  },

  /* ------------------------------------------------------------------------
     INTRO: Executive Readiness Diagnostic Scorecard (6 Dimensions, 6–30 pts)
     ------------------------------------------------------------------------ */
  renderIntroReadiness(el) {
    const dims = [
      { id: "d1", name: "1. Strategic Alignment & AI Stance", low: "Unclear/fearful AI policy; no executive sponsor", high: "Reflexive AI-first model tied to outcomes", val: 2 },
      { id: "d2", name: "2. Internal Developer Platform & Architecture", low: "Coupled legacy systems; slow/flaky CI", high: "Isolated cloud devboxes, golden paths & MCP context", val: 2 },
      { id: "d3", name: "3. AI Lifecycle Breadth", low: "Inline autocomplete only; siloed usage", high: "End-to-end agents across coding, review, QA & ops", val: 2 },
      { id: "d4", name: "4. Measurement & Telemetry", low: "Vanity metrics (LOC/seats) or sentiment only", high: "Closed-loop DORA, DevEx, AI Utilization, Impact & Cost", val: 2 },
      { id: "d5", name: "5. Code Quality & Stability Guardrails", low: "Rising copy/paste clones & review fatigue", high: "Deterministic agent verification & declining tech debt", val: 3 },
      { id: "d6", name: "6. Developer Enablement & Craft", low: "'Here is a license—figure it out'", high: "AI power-user curricula, champions & experimentation labs", val: 2 },
    ];

    el.innerHTML = `
      <div class="tool-container" id="tool-intro-scorecard">
        <div class="tool-header">
          <div>
            <div class="tool-badge">Interactive Executive Diagnostic · Introduction</div>
            <h3>Executive Readiness Diagnostic Scorecard (Level 1–5)</h3>
            <div class="tool-sub">Score your engineering organization honestly from 1 (Fragmented) to 5 (AI-Native) across all 6 dimensions to calculate your baseline Maturity Level and priority reading path.</div>
          </div>
        </div>
        <div id="intro-sliders">
          ${dims.map((d) => `
            <div class="slider-row">
              <div class="slider-label">
                <strong>${d.name}</strong>
                <span>1: ${d.low} &nbsp;·&nbsp; 5: ${d.high}</span>
              </div>
              <input type="range" min="1" max="5" value="${d.val}" class="slider-input" data-dim="${d.id}" aria-label="${d.name}" />
              <div class="slider-val" id="val-${d.id}">${d.val} / 5</div>
            </div>`).join("")}
        </div>
        <div class="tool-result-box" id="intro-result"></div>
      </div>`;

    const update = () => {
      let total = 0;
      el.querySelectorAll(".slider-input").forEach((inp) => {
        const v = Number(inp.value);
        total += v;
        document.getElementById("val-" + inp.dataset.dim).textContent = `${v} / 5`;
      });
      let level, title, guidance;
      if (total <= 11) {
        level = "LEVEL 1 · HIGH FRICTION RISK";
        title = "Ad-Hoc Tooling — Pause Broad Agent Rollouts";
        guidance = "High security risk, review congestion, and elevated code churn. Executive Mandate: Start with Part I (Ch. 1 & 3) and Part II (Ch. 4–6) to establish objective flow telemetry and remove severe CI/platform friction before scaling AI.";
      } else if (total <= 17) {
        level = "LEVEL 2 · THE PERCEPTION TRAP";
        title = "Assisted Individuals — Local Speedups, Flat Org Velocity";
        guidance = "You have tool adoption without systemic leverage and are vulnerable to METR's 39-point perception gap and DORA stability drops. Executive Mandate: Prioritize Part II (IDP & Flow), Part IV (AI Metrics), and structured enablement.";
      } else if (total <= 23) {
        level = "LEVEL 3 · PLATFORM-ENABLED FLOW";
        title = "Ready to Scale Lifecycle Agents (1.5×–2.5× Lift)";
        guidance = "Strong platform and metric foundations are in place. Executive Mandate: Focus on Part III (Agents & AI Power Users), Part IV (Engineering Intelligence Data Platform), and Part V (Transformation Playbook) to reach 3×–5× leverage.";
      } else {
        level = "LEVELS 4–5 · COMPOUNDING LEADERS";
        title = "Agentic & Autonomous Engineering Intelligence (5×–10×)";
        guidance = "Your 4-pillar flywheel is compounding. Executive Mandate: Focus on Part IV (Token FinOps & ROI governance) and Part VI (AI-Native Team Topologies, Leadership, and Software 3.0 long-horizon architecture).";
      }
      document.getElementById("intro-result").innerHTML = `
        <div>
          <div class="result-score-big">${total} <span style="font-size:16px;color:#94A3B8;">/ 30</span></div>
          <div class="result-level-tag">${level}</div>
        </div>
        <div class="result-advice">
          <h4>${title}</h4>
          <p>${guidance}</p>
        </div>`;
    };

    el.querySelectorAll(".slider-input").forEach((inp) => inp.addEventListener("input", update));
    update();
  },

  /* ------------------------------------------------------------------------
     CHAPTER 1: Productivity Paradox Audit + Brooks's Law Calculator + Memo Copy
     ------------------------------------------------------------------------ */
  renderCh1Tools(el) {
    const pillars = [
      { id: "pA", name: "Pillar A: Headcount & Coordination Tax", hint: "Teams >9 devs, >30% cross-team sprint dependencies, <2h focus blocks, PR waits >24h", val: 15 },
      { id: "pB", name: "Pillar B: Tool Sprawl & Context-Switching Tax", hint: "Hard-to-find docs (#1 Atlassian blocker), >6 UIs per feature, broken local setup, isolated AI", val: 16 },
      { id: "pC", name: "Pillar C: Architecture & Technical Debt Tax", hint: ">35% week on maintenance (Stripe 42% avg), >5 microservices/team, >20m flaky CI, rising churn", val: 17 },
      { id: "pD", name: "Pillar D: Process & Measurement Tax", hint: "LOC/PR vanity KPIs, manual CAB approval gates, PRs >400 LOC, sentiment-only AI ROI tracking", val: 14 },
    ];

    el.innerHTML = `
      <div class="tool-container" id="tool-ch1-audit">
        <div class="tool-header">
          <div>
            <div class="tool-badge">Interactive Executive Diagnostic · Chapter 1</div>
            <h3>Productivity Paradox Risk Index (The Four Complexity Taxes)</h3>
            <div class="tool-sub">Estimate each Complexity Tax pillar from 5 (Minimal Friction) to 25 (Severe Bottleneck) to compute your Composite Paradox Risk Index (20–100).</div>
          </div>
        </div>
        ${pillars.map((p) => `
          <div class="slider-row">
            <div class="slider-label">
              <strong>${p.name}</strong>
              <span>Red-flag signals: ${p.hint}</span>
            </div>
            <input type="range" min="5" max="25" value="${p.val}" class="slider-input ch1-tax-slider" data-pid="${p.id}" aria-label="${p.name}" />
            <div class="slider-val" id="val-${p.id}">${p.val} / 25</div>
          </div>`).join("")}
        <div class="tool-result-box" id="ch1-audit-result"></div>
      </div>

      <div class="tool-container" id="tool-ch1-brooks">
        <div class="tool-header">
          <div>
            <div class="tool-badge">Quantitative Scaling Model · Brooks's Law</div>
            <h3>Communication Overhead & Effective Capacity Calculator</h3>
            <div class="tool-sub">Drag the coupled engineering group size (<em>n</em>) to model how quadratic communication channels <em>C = n(n − 1) / 2</em> erode effective builder capacity—and how Inverse Conway pods recover it.</div>
          </div>
        </div>
        <div class="slider-row" style="border-bottom:none;">
          <div class="slider-label">
            <strong>Coupled Engineering Group Size (<em>n</em> engineers)</strong>
            <span>Assumes 1.25% coordination load per active pairwise channel in a tightly coupled codebase</span>
          </div>
          <input type="range" min="3" max="80" value="20" class="slider-input" id="brooks-n" aria-label="Coupled engineering group size" />
          <div class="slider-val" id="brooks-n-val">20</div>
        </div>
        <div class="calc-kpi-grid" id="brooks-kpis"></div>
        <p id="brooks-guidance" style="margin:16px 0 0;font-size:13.5px;color:var(--ink-body);background:var(--mandate-surface);border:1px solid var(--mandate-border);border-radius:6px;padding:12px 15px;"></p>
      </div>`;

    const updateAudit = () => {
      let score = 0;
      el.querySelectorAll(".ch1-tax-slider").forEach((inp) => {
        const v = Number(inp.value);
        score += v;
        document.getElementById("val-" + inp.dataset.pid).textContent = `${v} / 25`;
      });
      let zone, heading, advice;
      if (score <= 40) {
        zone = "GREEN · HIGH-FLOW READINESS";
        heading = "Strong Foundations — Ready for AI Multiplication";
        advice = "System friction is low. AI adoption will amplify throughput without destabilizing production. Focus on deeper internal context integration and agentic verification workflows.";
      } else if (score <= 65) {
        zone = "AMBER · EMERGING FRICTION ZONE";
        heading = "Hidden Taxes Are Neutralizing New Spend";
        advice = "Halt net-new disconnected point-tool purchases. Protect 20% of sprint capacity for Golden Paths, automated quality gates, and unified documentation indexing.";
      } else if (score <= 80) {
        zone = "ORANGE · ACTIVE PRODUCTIVITY PARADOX";
        heading = "Hiring or Unrestricted AI Will Destabilize Delivery";
        advice = "Freeze headcount expansion on bottlenecked codebases. Execute targeted modularization, PR size caps (<300 LOC), and CI/CD overhaul before scaling AI seats further.";
      } else {
        zone = "RED · SEVERE DELIVERY PARALYSIS";
        heading = "Executive J-Curve Intervention Required (Operation InVersion)";
        advice = "Classic downward spiral. Declare a time-boxed feature pause or dedicated remediation quarter to rebuild core delivery pipelines and decouple architecture before scaling.";
      }
      document.getElementById("ch1-audit-result").innerHTML = `
        <div>
          <div class="result-score-big">${score} <span style="font-size:16px;color:#94A3B8;">/ 100</span></div>
          <div class="result-level-tag">${zone}</div>
        </div>
        <div class="result-advice">
          <h4>${heading}</h4>
          <p>${advice}</p>
        </div>`;
    };

    const updateBrooks = () => {
      const n = Number(document.getElementById("brooks-n").value);
      document.getElementById("brooks-n-val").textContent = n;
      const channels = (n * (n - 1)) / 2;
      const overheadPct = Math.min(82, (n - 1) * 1.25);
      const effectiveFte = n * (1 - overheadPct / 100);
      const pods = Math.max(1, Math.round(n / 7));
      const podSize = n / pods;
      const decoupledChannels = Math.round(pods * ((podSize * (podSize - 1)) / 2));
      const reductionPct = channels > 0 ? Math.max(0, Math.round((1 - decoupledChannels / channels) * 100)) : 0;

      document.getElementById("brooks-kpis").innerHTML = `
        <div class="calc-kpi"><strong>${channels.toLocaleString()}</strong><span>Pairwise Channels C = n(n−1)/2</span></div>
        <div class="calc-kpi"><strong>${overheadPct.toFixed(1)}%</strong><span>Est. Coordination Overhead / Dev</span></div>
        <div class="calc-kpi"><strong>${effectiveFte.toFixed(1)} FTE</strong><span>Net Effective Builder Capacity</span></div>
        <div class="calc-kpi"><strong style="color:var(--teal);">${n > 9 ? "−" + reductionPct + "%" : "Optimal"}</strong><span>${n > 9 ? `Channel Cut via ${pods} Decoupled Pods` : "Within 5–9 Two-Pizza Sweet Spot"}</span></div>`;

      const guide = document.getElementById("brooks-guidance");
      if (n <= 8) {
        guide.innerHTML = `<strong>Executive Guidance (Optimal Squad Size):</strong> At ${n} engineers (${channels} channels), team trust and direct communication stay tight—aligned with Amazon's two-pizza team and <em>Team Topologies</em>.`;
      } else if (n <= 15) {
        guide.innerHTML = `<strong>Split Trigger Reached:</strong> Beyond 9 engineers, synchronous alignment begins taxing every sprint (${overheadPct.toFixed(1)}% overhead). Apply the Inverse Conway Maneuver to split into ${pods} stream-aligned pods with explicit API boundaries.`;
      } else {
        guide.innerHTML = `<strong>Severe Brooks's Law Zone:</strong> A tightly coupled group of ${n} engineers creates <strong>${channels.toLocaleString()}</strong> coordination links, yielding only ~<strong>${effectiveFte.toFixed(1)} effective FTEs</strong>. Partitioning into <strong>${pods} autonomous ~7-person pods</strong> slashes internal channels to ~${decoupledChannels.toLocaleString()} (<strong>${reductionPct}% reduction</strong>).`;
      }
    };

    el.querySelectorAll(".ch1-tax-slider").forEach((inp) => inp.addEventListener("input", updateAudit));
    document.getElementById("brooks-n").addEventListener("input", updateBrooks);
    updateAudit();
    updateBrooks();

    // Add Copy Button to any J-Curve memo pre.code-block in the frameworks reference below
    setTimeout(() => {
      document.querySelectorAll("#tab-frameworks pre.code-block").forEach((pre) => {
        if (pre.dataset.copyAdded) return;
        pre.dataset.copyAdded = "1";
        const wrap = document.createElement("div");
        wrap.style.cssText = "display:flex;justify-content:flex-end;margin-bottom:-14px;position:relative;z-index:2;";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "copy-memo-btn";
        btn.textContent = "Copy Board Briefing Memo Template";
        btn.addEventListener("click", () => {
          navigator.clipboard.writeText(pre.textContent).then(() => {
            btn.textContent = "Copied to Clipboard ✓";
            setTimeout(() => (btn.textContent = "Copy Board Briefing Memo Template"), 2200);
          });
        });
        wrap.appendChild(btn);
        pre.parentNode.insertBefore(wrap, pre);
      });
    }, 60);
  },

  /* ------------------------------------------------------------------------
     CHAPTER 2: Developer Productivity Era Maturity Matrix + Bottleneck Simulator
     ------------------------------------------------------------------------ */
  renderCh2Tools(el) {
    const dims = [
      { id: "e1", name: "1. Release Cadence & Batch Size", hint: "1: Annual big-bang · 3: Daily CI/CD · 5: Continuous verified human+agent releases", val: 3 },
      { id: "e2", name: "2. Infrastructure & Architecture", hint: "1: Manual static servers · 3: Cloud IaC & containers · 5: AI-ready IDP sandboxes", val: 3 },
      { id: "e3", name: "3. Org Topology & Culture", hint: "1: Siloed blame reviews · 3: Shared Dev+Ops & SRE · 5: High-trust agent-orchestrating pods", val: 3 },
      { id: "e4", name: "4. Developer Cognitive Load", hint: "1: Spec bureaucracy · 3: Spiking K8s/cloud toil · 5: Complexity shifted into IDP + context", val: 2 },
      { id: "e5", name: "5. Measurement Paradigm", hint: "1: LOC & hours · 2: Story Points · 3: DORA · 4: SPACE/DevEx · 5: DX Core 4 + AI Telemetry", val: 3 },
      { id: "e6", name: "6. AI & Automation Role", hint: "1: Manual testing · 3: Full CI/CD · 5: Agentic coding, review, autofix & telemetry", val: 2 },
      { id: "e7", name: "7. Dominant Bottleneck Control", hint: "1: Late defect discovery · 3: Cloud sprawl · 5: Proactive verification & churn governance", val: 2 },
    ];

    const scenarios = {
      copilot: {
        label: "Roll out AI Coding Copilots to 100+ Engineers",
        before: "Stage 2 — Boilerplate authoring & unfamiliar API ramp-up",
        after: "Stage 3 — Pull Request review queues (+45–91% wait time) & flaky integration tests",
        lever: "PR size caps (<400 LOC), automated static analysis, AI pre-review checks, deterministic local linters",
        guardrail: "Halt expansion if Change Failure Rate rises >2% or 30-day code churn exceeds 5%"
      },
      idp: {
        label: "Launch Self-Service Internal Developer Platform (Golden Paths)",
        before: "Stage 4 & 5 — Infrastructure ticket waits & Kubernetes YAML cognitive load",
        after: "Stage 1 & 3 — Cross-team API dependencies, spec clarity, and legacy monolith coupling",
        lever: "Opt-in Paved Roads (Netflix model), automated TechDocs, product-managed Platform PM feedback loops",
        guardrail: "Track voluntary Golden Path adoption % and quarterly DevEx Cognitive Load score (never mandate poor UX)"
      },
      agents: {
        label: "Deploy Asynchronous Background Engineering Agents (Migrations & Tests)",
        before: "Stage 2 & 6 — Technical debt backlog, framework upgrades, & test coverage gaps",
        after: "Stage 3 & 5 — Human verification bandwidth, architectural coherence, & token FinOps governance",
        lever: "Ephemeral isolated sandboxes (DevBoxes), bounded CI retries, LLM-as-a-Judge scope verification",
        guardrail: "Require 100% deterministic CI pass + human merge accountability; track cost per merged PR"
      }
    };

    el.innerHTML = `
      <div class="tool-container" id="tool-ch2-era">
        <div class="tool-header">
          <div>
            <div class="tool-badge">Interactive Executive Diagnostic · Chapter 2</div>
            <h3>Developer Productivity Era Maturity Matrix (Score 7–35)</h3>
            <div class="tool-sub">Large enterprises live in multiple historical eras simultaneously. Score a specific value stream from Stage 1 (Waterfall) to Stage 5 (AI-Native) to uncover its true readiness.</div>
          </div>
        </div>
        ${dims.map((d) => `
          <div class="slider-row">
            <div class="slider-label">
              <strong>${d.name}</strong>
              <span>${d.hint}</span>
            </div>
            <input type="range" min="1" max="5" value="${d.val}" class="slider-input ch2-era-slider" data-eid="${d.id}" aria-label="${d.name}" />
            <div class="slider-val" id="val-${d.id}">Stage ${d.val}</div>
          </div>`).join("")}
        <div class="tool-result-box" id="ch2-era-result"></div>
      </div>

      <div class="tool-container" id="tool-ch2-bottleneck">
        <div class="tool-header">
          <div>
            <div class="tool-badge">Operational Foresight · Bottleneck Migration Simulator</div>
            <h3>Predict Where Your Next Bottleneck Will Migrate</h3>
            <div class="tool-sub">Every productivity wave removes one constraint and shifts pressure downstream. Select a planned transformation intervention to preview its downstream shift and mandatory executive guardrails.</div>
          </div>
        </div>
        <div class="role-tabs" id="bn-tabs">
          ${Object.entries(scenarios).map(([k, s], idx) => `
            <button type="button" class="role-tab ${idx === 0 ? "active" : ""}" data-sc="${k}">${s.label}</button>`).join("")}
        </div>
        <div id="bn-output" style="display:grid;grid-template-columns:repeat(2,1fr);gap:14px;"></div>
      </div>`;

    const updateEra = () => {
      let total = 0;
      el.querySelectorAll(".ch2-era-slider").forEach((inp) => {
        const v = Number(inp.value);
        total += v;
        document.getElementById("val-" + inp.dataset.eid).textContent = `Stage ${v}`;
      });
      let badge, title, advice;
      if (total <= 13) {
        badge = "7–13 · LEGACY CONSTRAINED (ERA 1–2)";
        title = "Do Not Measure AI ROI by Code Volume Yet";
        advice = "Dropping Era 5 AI agents onto Era 1–2 pipelines creates downstream disorder. Follow the Microsoft 1ES / Flickr playbook: unify VCS, build automated regression tests, and shrink release batches first.";
      } else if (total <= 20) {
        badge = "14–20 · AGILE-STUCK (ERA 2–3)";
        title = "Code Outpaces Shipping — Dissolve the Dev-Ops Wall";
        advice = "Sprints write code faster than Ops can safely deploy it. Prioritize CI/CD automation, feature flags, and blameless postmortems before expanding agentic code generation.";
      } else if (total <= 27) {
        badge = "21–27 · DEVOPS-BURDENED (ERA 3–4)";
        title = "High Cloud Cognitive Load — Invest in Platform Golden Paths";
        advice = "Pipelines exist, but developers drown in Kubernetes YAML and toolchain sprawl. Shift complexity down into a product-managed Internal Developer Platform and launch quarterly DevEx surveys.";
      } else {
        badge = "28–35 · PLATFORM-READY / AI-NATIVE (ERA 4–5)";
        title = "Scale Agentic Workflows with Balanced Guardrails";
        advice = "Your platform and telemetry substrate can absorb AI velocity cleanly. Scale autonomous workflows aggressively while guarding verification throughput, 30-day code churn, and business impact.";
      }
      document.getElementById("ch2-era-result").innerHTML = `
        <div>
          <div class="result-score-big">${total} <span style="font-size:16px;color:#94A3B8;">/ 35</span></div>
          <div class="result-level-tag">${badge}</div>
        </div>
        <div class="result-advice">
          <h4>${title}</h4>
          <p>${advice}</p>
        </div>`;
    };

    const renderScenario = (key) => {
      const s = scenarios[key];
      document.getElementById("bn-output").innerHTML = `
        <div class="mandate-action-item">
          <div class="mandate-action-owner">1. Bottleneck Compressed Today</div>
          <h4>${s.before}</h4>
          <p>The initial local pain point targeted by the intervention.</p>
        </div>
        <div class="mandate-action-item" style="border-left:3px solid var(--mandate-accent);">
          <div class="mandate-action-owner" style="color:var(--mandate-accent);">2. Downstream Bottleneck (Days 30–90)</div>
          <h4>${s.after}</h4>
          <p>Where queues will spike next if you fail to redesign downstream stages.</p>
        </div>
        <div class="mandate-action-item">
          <div class="mandate-action-owner" style="color:var(--teal);">3. Abstraction / Automation Lever</div>
          <h4>Shift Complexity Down</h4>
          <p>${s.lever}</p>
        </div>
        <div class="mandate-action-item">
          <div class="mandate-action-owner" style="color:var(--stop-ink);">4. Counterbalanced Executive Guardrail</div>
          <h4>Prevent False Victory</h4>
          <p>${s.guardrail}</p>
        </div>`;
    };

    el.querySelectorAll(".ch2-era-slider").forEach((inp) => inp.addEventListener("input", updateEra));
    el.querySelectorAll("#bn-tabs .role-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        el.querySelectorAll("#bn-tabs .role-tab").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderScenario(btn.dataset.sc);
      });
    });
    updateEra();
    renderScenario("copilot");
  }
};
