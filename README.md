# Engineering Intelligence: A Blueprint for 10x Developer Productivity in the Age of AI

**An Interactive Executive Living Book by Satya Gunampalli**

> *Preview Release: Introduction, Chapter 1, and Chapter 2 live with full deep-research dossiers, enterprise case studies, interactive executive diagnostics, custom 16:9 figures, and highlighted Executive Mandates. Architecture ready for all 18 chapters (Prologue + Parts I–VI).*

---

## Site Architecture & Chapter Layout Design

### 1. Site-Wide Navigation
- **Editorial Masthead (`index.html`, `mandates.html`, `chapter.html`)**: Sticky top bar with Book Home, dedicated **★ Executive Mandates Hub**, direct links to live chapters, reading progress bar, and an instant **`⌘K` / `Ctrl+K` Chapter Switcher** across all 18 chapters.
- **Dedicated Executive Mandate Hub (`mandates.html`)**: Aggregates every chapter's leadership directive into a role-filterable C-Suite & VP Engineering ledger (`CEO / Board`, `CTO / VP Eng`, `Engineering Managers`, `Platform & DevEx`), showing concrete 30/90-day implementation actions, owners, target signals, **Stop Doing → Start Implementing** contrasts, and verified Board anchor metrics.

### 2. Five-Layer Chapter Reader (`chapter.html?ch=XX`)
Every chapter uses a responsive 3-column reading layout (*Left 18-Chapter Book Sidebar* · *Center 70ch Reading Column* · *Right Sticky On-This-Page TOC & Quick Artifacts*) organized into a consistent, scannable hierarchy:

1. **Pinned Executive Mandate Dossier (Always Above the Fold)**: Highlights the core leadership imperative, 4 concrete implementation actions with owners & target signals, Stop→Start directives, and a Board Anchor metric.
2. **Tab 1 — Chapter Narrative**: Clean editorial typography interwoven with inline high-resolution figures (click-to-zoom lightbox) and empirical **Research Spotlights**.
3. **Tab 2 — Deep Research & Data**: Complete empirical synthesis (`01_Deep_Research_Report`), responsive benchmark tables (DORA, METR, Stripe, GitClear, Forrester, Atlassian, DX), counterarguments, and clickable verified references.
4. **Tab 3 — Case Studies**: Interactive 4-company enterprise selector cards (`02_Case_Studies_and_Real_World_Examples`) plus full cross-case synthesis.
5. **Tab 4 — Frameworks & Interactive Tools**: Working browser-based executive diagnostics & calculators built directly from `03_Frameworks_Playbooks_and_Templates` (plus copy-ready Board templates):
   - **Introduction (`ch=00`)**: Interactive Level 1–5 Executive Readiness Diagnostic Scorecard (6 dimensions).
   - **Chapter 1 (`ch=01`)**: Interactive Productivity Paradox Audit (4 Complexity Taxes, 20–100 Risk Index), live Brooks's Law Communication Overhead Calculator, and 1-click copyable J-Curve Board Briefing Memo.
   - **Chapter 2 (`ch=02`)**: Interactive 5-Stage Era Maturity Matrix (7 dimensions, 7–35 score) and Bottleneck Migration Simulator.
6. **Tab 5 — Figures & Artifacts**: High-DPI figure showcase with publication captions, placement cues, WCAG alt-text, and direct links to the chapter's Google Drive research folder & original manuscript.

---

## Live Preview Chapters

| Section | Title | Research Words | Case Studies | Interactive Tool |
| :--- | :--- | ---: | :--- | :--- |
| **Intro** | Engineering Intelligence: Transforming Developer Productivity in the Age of AI | 8,953 | Stripe, Google, Shopify, JPMorgan Chase | Level 1–5 Executive Readiness Scorecard |
| **Ch 01** | The Productivity Paradox in Modern Engineering | 9,691 | Amazon Prime Video, LinkedIn, Twilio Segment, 37signals | Paradox Risk Audit + Brooks's Law Calc + Board Memo |
| **Ch 02** | The Evolution of Developer Productivity | 10,009 | Flickr, Etsy, Microsoft (1ES/GVFS), Netflix | 5-Stage Era Maturity Matrix + Bottleneck Simulator |

Chapters 3–17 are mapped in `data/book-manifest.js` and compile cleanly via `scripts/build_chapter_data.py` once the layout is approved.

## Local Preview
Serve the static directory with any HTTP server:
```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080`.
