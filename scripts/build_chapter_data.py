#!/usr/bin/env python3
"""Compile book manuscripts and research dossiers into structured JS data modules for the website."""
import html
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chapters_03_17_meta import CHAPTERS_03_17_META

REPO_ROOT = "/home/antigravity/satya-ai-guru/engineering-intelligence"
BOOK_DIR = "/tmp/book"
RESEARCH_DIR = "/home/antigravity/book_research"


def slugify(text: str) -> str:
    s = re.sub(r"<[^>]+>", "", text)
    s = re.sub(r"[^a-zA-Z0-9\s-]", "", s).strip().lower()
    s = re.sub(r"[\s_-]+", "-", s)
    return s[:64] or "section"


def clean_latex_and_inline(text: str) -> str:
    # Convert file:// links to plain styled code/text before escaping
    text = re.sub(r"\[([^\]]+)\]\(file:///[^)]+\)", r"`\1`", text)
    # Clean common inline LaTeX math into crisp typographic unicode/HTML
    def fmt_math(m):
        expr = m.group(1).strip()
        expr = expr.replace(r"\frac{n(n-1)}{2}", "n(n − 1) / 2")
        expr = expr.replace(r"\times", "×").replace(r"\ge", "≥").replace(r"\le", "≤")
        expr = expr.replace(r"\approx", "≈").replace(r"\rightarrow", "→").replace(r"\to", "→")
        expr = expr.replace("n^2", "n²").replace("O(n²)", "O(n²)")
        expr = re.sub(r"\\text\{([^}]+)\}", r"\1", expr)
        expr = expr.replace("{", "").replace("}", "")
        return f"<span class='math-expr'>{html.escape(expr)}</span>"

    # Extract math placeholders first
    math_tokens = []
    def hold_math(m):
        idx = len(math_tokens)
        math_tokens.append(fmt_math(m))
        return f"@@MATH{idx}@@"

    text = re.sub(r"(?<!\$)\$(?!\$)([^$\n]+?)\$(?!\$)", hold_math, text)

    # Escape HTML
    text = html.escape(text)
    # Unescape markdown links [label](https://...)
    text = re.sub(
        r"\[([^\]]+)\]\((https?://[^)\s]+)\)",
        r"<a href='\2' target='_blank' rel='noopener noreferrer'>\1</a>",
        text,
    )
    # Inline code
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    # Bold + italic
    text = re.sub(r"\*\*\*([^*]+)\*\*\*", r"<strong><em>\1</em></strong>", text)
    # Bold
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    # Italic
    text = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<em>\1</em>", text)
    # Restore math
    for idx, tok in enumerate(math_tokens):
        text = text.replace(f"@@MATH{idx}@@", tok)
    return text


def md_to_editorial_html(md_text: str, id_prefix: str = "", skip_first_h1: bool = True, inject_after_heading: dict = None) -> tuple[str, list]:
    """Convert Markdown to rich semantic HTML and extract h2 headings for TOC."""
    lines = md_text.splitlines()
    out = []
    toc = []
    used_ids = set()
    i = 0
    n = len(lines)
    in_ul = False
    in_ol = False
    skipped_h1 = False
    inject_after_heading = inject_after_heading or {}

    def close_lists():
        nonlocal in_ul, in_ol
        if in_ul:
            out.append("</ul>")
            in_ul = False
        if in_ol:
            out.append("</ol>")
            in_ol = False

    def unique_id(base):
        uid = f"{id_prefix}-{base}" if id_prefix else base
        orig = uid
        c = 2
        while uid in used_ids:
            uid = f"{orig}-{c}"
            c += 1
        used_ids.add(uid)
        return uid

    pending_inject = None

    while i < n:
        line = lines[i]
        stripped = line.strip()

        # Fenced code block
        if stripped.startswith("```"):
            close_lists()
            lang = stripped[3:].strip()
            code_lines = []
            i += 1
            while i < n and not lines[i].strip().startswith("```"):
                code_lines.append(html.escape(lines[i]))
                i += 1
            out.append(f"<pre class='code-block' data-lang='{html.escape(lang)}'><code>" + "\n".join(code_lines) + "</code></pre>")
            i += 1
            continue

        if not stripped:
            close_lists()
            i += 1
            continue

        if re.match(r"^(-{3,}|\*{3,}|_{3,})$", stripped):
            close_lists()
            if pending_inject:
                out.append(pending_inject)
                pending_inject = None
            out.append("<hr class='editorial-rule'/>")
            i += 1
            continue

        # Headings
        m = re.match(r"^(#{1,4})\s+(.*)$", stripped)
        if m:
            close_lists()
            lvl = len(m.group(1))
            raw_title = re.sub(r"^\*\*|\*\*$", "", m.group(2).strip()).strip()
            if lvl == 1 and skip_first_h1 and not skipped_h1:
                skipped_h1 = True
                i += 1
                continue
            if pending_inject:
                out.append(pending_inject)
                pending_inject = None
            # Promote/clamp heading level inside article body
            tag_lvl = max(2, min(4, lvl))
            hid = unique_id(slugify(raw_title))
            if tag_lvl == 2:
                toc.append({"id": hid, "title": re.sub(r"[*_`]", "", raw_title)})
            out.append(f"<h{tag_lvl} id='{hid}'>{clean_latex_and_inline(raw_title)}</h{tag_lvl}>")
            # Check if an injection (figure/callout) is scheduled at end of this section
            for key, snippet in inject_after_heading.items():
                if key.lower() in raw_title.lower():
                    pending_inject = snippet
                    break
            i += 1
            continue

        # Blockquote / Callout
        if stripped.startswith(">"):
            close_lists()
            bq_lines = []
            while i < n and lines[i].strip().startswith(">"):
                content = lines[i].strip().lstrip(">").strip()
                if content:
                    if content.startswith("### "):
                        bq_lines.append(f"<div class='callout-title'>{clean_latex_and_inline(content[4:])}</div>")
                    else:
                        bq_lines.append(f"<p>{clean_latex_and_inline(content)}</p>")
                i += 1
            out.append("<blockquote class='editorial-callout'>" + "".join(bq_lines) + "</blockquote>")
            continue

        # Table
        if "|" in stripped and i + 1 < n and re.match(r"^\s*\|?[\s:\-|]+\|[\s:\-|]*$", lines[i + 1].strip()):
            close_lists()
            def split_row(r):
                r = r.strip().strip("|")
                return [c.strip() for c in r.split("|")]
            headers = split_row(lines[i])
            i += 2
            t_html = ["<div class='table-wrap'><table class='data-table'><thead><tr>"]
            for h in headers:
                t_html.append(f"<th>{clean_latex_and_inline(h)}</th>")
            t_html.append("</tr></thead><tbody>")
            while i < n and "|" in lines[i].strip() and lines[i].strip():
                cols = split_row(lines[i])
                t_html.append("<tr>")
                for c in cols:
                    t_html.append(f"<td>{clean_latex_and_inline(c)}</td>")
                t_html.append("</tr>")
                i += 1
            t_html.append("</tbody></table></div>")
            out.append("".join(t_html))
            continue

        # Unordered list
        m_ul = re.match(r"^[-*+]\s+(.*)$", stripped)
        if m_ul:
            if in_ol:
                out.append("</ol>")
                in_ol = False
            if not in_ul:
                out.append("<ul class='editorial-list'>")
                in_ul = True
            item_txt = m_ul.group(1)
            item_txt = re.sub(r"^\[ \]\s*", "<span class='chk-box'>☐</span> ", item_txt)
            item_txt = re.sub(r"^\[x\]\s*", "<span class='chk-box checked'>☑</span> ", item_txt, flags=re.I)
            out.append(f"<li>{clean_latex_and_inline(item_txt)}</li>")
            i += 1
            continue

        # Ordered list
        m_ol = re.match(r"^\d+\.\s+(.*)$", stripped)
        if m_ol:
            if in_ul:
                out.append("</ul>")
                in_ul = False
            if not in_ol:
                out.append("<ol class='editorial-list ordered'>")
                in_ol = True
            out.append(f"<li>{clean_latex_and_inline(m_ol.group(1))}</li>")
            i += 1
            continue

        # Paragraph
        close_lists()
        p_lines = [stripped]
        i += 1
        while i < n:
            nxt = lines[i].strip()
            if (
                not nxt
                or nxt.startswith(("#", ">", "```", "- ", "* ", "+ "))
                or re.match(r"^\d+\.\s+", nxt)
                or re.match(r"^(-{3,}|\*{3,}|_{3,})$", nxt)
                or ("|" in nxt and i + 1 < n and re.match(r"^\s*\|?[\s:\-|]+\|[\s:\-|]*$", lines[i + 1].strip()))
            ):
                break
            p_lines.append(nxt)
            i += 1
        out.append(f"<p>{clean_latex_and_inline(' '.join(p_lines))}</p>")

    close_lists()
    if pending_inject:
        out.append(pending_inject)
    return "\n".join(out), toc


def make_figure_html(fig: dict) -> str:
    return (
        f"<figure class='inline-figure' data-lightbox-src='{fig['src']}' data-lightbox-title='{html.escape(fig['number'] + ': ' + fig['title'])}' data-lightbox-caption='{html.escape(fig['caption'])}'>"
        f"<div class='figure-frame'>"
        f"<img src='{fig['src']}' alt='{html.escape(fig['alt'])}' loading='lazy'/>"
        f"<button type='button' class='figure-zoom-btn' aria-label='Expand figure'>Expand Figure ⤢</button>"
        f"</div>"
        f"<figcaption><span class='fig-label'>{html.escape(fig['number'])}</span> <strong>{html.escape(fig['title'])}</strong> — {html.escape(fig['caption'])}</figcaption>"
        f"</figure>"
    )


def make_callout_html(badge: str, title: str, body: str) -> str:
    return (
        f"<aside class='research-spotlight'>"
        f"<div class='spotlight-kicker'>{html.escape(badge)}</div>"
        f"<div class='spotlight-title'>{html.escape(title)}</div>"
        f"<p>{clean_latex_and_inline(body)}</p>"
        f"</aside>"
    )


def extract_case_study_cards(md_text: str) -> list:
    """Split 02_Case_Studies_and_Real_World_Examples.md into structured Case Study sections."""
    sections = re.split(r"(?m)^##\s+(?=Case Study \d+[:\s(])", md_text)
    cards = []
    for sec in sections[1:]:
        lines = sec.splitlines()
        heading = re.sub(r"^\*\*|\*\*$", "", lines[0].strip()).strip()
        # Stop before Cross-Case Synthesis or Verified References
        body_lines = []
        for ln in lines[1:]:
            if re.match(r"^##\s+(Cross-Case|Verified|Comparative|Targeted|References)", ln.strip()):
                break
            body_lines.append(ln)
        body_md = "\n".join(body_lines).strip()
        m = re.match(r"Case Study\s*(\d+)(?:\s*\([^)]*\))?\s*:\s*([^—–-]+)[—–-]\s*(.*)", heading)
        if m:
            num, company, subtitle = m.group(1), m.group(2).strip(), m.group(3).strip()
        else:
            m2 = re.match(r"Case Study\s*(\d+)[^:]*:\s*(.*)", heading)
            if m2:
                num, company, subtitle = m2.group(1), m2.group(2).strip(), ""
            else:
                num, company, subtitle = str(len(cards) + 1), heading, ""
        body_html, _ = md_to_editorial_html(body_md, id_prefix=f"cs{num}", skip_first_h1=False)
        # Extract quick summary (first non-heading paragraph)
        summary = ""
        for ln in body_lines:
            s = ln.strip()
            if s and not s.startswith(("#", "|", "-", "*", ">")):
                summary = re.sub(r"[*_`]", "", s)
                if len(summary) > 220:
                    summary = summary[:217].rsplit(" ", 1)[0] + "..."
                break
        cards.append({
            "number": f"Case Study {num}",
            "company": company,
            "subtitle": subtitle,
            "summary": summary,
            "html": body_html,
        })
    return cards


# Curated Executive Mandates, Verified Stats, Figures, and Callouts for Chapters 00, 01, 02
LIVE_CHAPTERS_META = {
    "00": {
        "slug": "00_Introduction",
        "chapterLabel": "Introduction",
        "part": "Prologue",
        "partTitle": "Foundations of Engineering Intelligence",
        "title": "Engineering Intelligence: Transforming Developer Productivity in the Age of AI",
        "shortTitle": "Engineering Intelligence",
        "subtitle": "Why AI tools alone fail without systemic platforms, closed-loop telemetry, and cultural rewiring—and the 4-pillar operating model for 10x leverage.",
        "draftFile": "00_Introduction.md",
        "readTime": "12 min narrative · 35 min full dossier",
        "driveDocUrl": "https://docs.google.com/document/d/1ljyvlm-rFFMCF1AZiLr8_sIGrwqHMNva2HlmOQMbBMs/edit",
        "keyStats": [
            {"value": "$6.37T", "label": "Worldwide IT Spend (2026)", "source": "Gartner (+14.2% YoY)"},
            {"value": "39 pts", "label": "AI Perception vs. Reality Gap", "source": "METR RCT, July 2025"},
            {"value": "1,300+", "label": "Autonomous AI PRs / Week", "source": "Stripe Minions Platform"},
            {"value": "4×", "label": "Code Duplication Surge", "source": "GitClear (211M LOC)"},
        ],
        "executiveMandate": {
            "headline": "Stop Buying AI as a Standalone Tool — Architect an Engineering Intelligence System",
            "coreImperative": "Every enterprise is now a software company, yet bolting AI copilots onto legacy workflows triggers delivery instability and code duplication. Executives must align four interlocking pillars—Human Judgment, Internal Developer Platforms, AI Agents, and Closed-Loop Telemetry—so AI compounds system velocity rather than amplifying friction.",
            "roles": ["CEO / Board", "CTO / VP Eng", "Platform & DevEx"],
            "actions": [
                {
                    "title": "Publish a Clear Organizational AI Stance",
                    "owner": "CEO & CTO",
                    "timeframe": "Days 1–30",
                    "detail": "Move teams out of shadow AI by issuing an explicit policy covering approved models, IP/security guardrails, and the mandate that AI augments architectural judgment rather than replacing accountability.",
                    "signal": "Zero shadow-AI ambiguity; 100% of engineers on governed enterprise AI access."
                },
                {
                    "title": "Instrument Objective AI & Flow Telemetry Before Scaling",
                    "owner": "VP Engineering & DevEx",
                    "timeframe": "Days 1–45",
                    "detail": "Counteract the 39-percentage-point METR perception trap by tracking DX AI Utilization, Impact, and Cost alongside DORA stability and code churn—never raw lines of code or seat counts.",
                    "signal": "Unified baseline linking AI adoption to Lead Time, Change Failure Rate, and rework."
                },
                {
                    "title": "Fund Platform Foundations as the Prerequisite for AI Agents",
                    "owner": "VP Platform / Infrastructure",
                    "timeframe": "Days 30–90",
                    "detail": "Invest in isolated dev environments, automated tests, static typing, and AI-accessible internal docs so coding agents operate on safe rails (the Stripe Minions & Google model).",
                    "signal": "Automated verification gates absorb rising AI PR volume without review collapse."
                },
                {
                    "title": "Benchmark Baseline Maturity Across All 6 Dimensions",
                    "owner": "Engineering Leadership Team",
                    "timeframe": "Day 14",
                    "detail": "Run the Level 1–5 Executive Readiness Diagnostic across your org to sequence investments—fixing Level 1–2 platform friction before launching autonomous Level 4 agent fleets.",
                    "signal": "Shared executive scorecard with targeted 90-day remediation priorities."
                }
            ],
            "stopDoing": "Evaluating AI transformation by license seat activation, raw code volume, or developer 'feels faster' surveys.",
            "startDoing": "Managing Engineering Intelligence as a 4-pillar compounding flywheel tied to business throughput, system stability, and P&L ROI.",
            "boardAnchor": "90% of engineering teams now use AI (DORA 2025), yet without strong internal platforms and telemetry, AI amplifies delivery instability and 4× code cloning."
        },
        "figures": [
            {
                "id": "fig-0-1",
                "number": "Figure 0.1",
                "title": "The Engineering Intelligence Model",
                "src": "assets/images/ch00/fig1_engineering_intelligence_model.png",
                "caption": "Four interlocking pillars—Human Creativity & Judgment, Internal Developer Platform, AI Agents & Copilots, and Telemetry & Flow Intelligence—converging into a compounding 10x Engineering Intelligence flywheel.",
                "placement": "What This Book Covers",
                "alt": "Architectural flywheel diagram showing four interlocking pillars—Human Creativity & Judgment, Internal Developer Platform, AI Agents & Copilots, and Telemetry & Flow Intelligence—feeding a central 10x Engineering Intelligence engine."
            },
            {
                "id": "fig-0-2",
                "number": "Figure 0.2",
                "title": "Three Eras of Software Productivity",
                "src": "assets/images/ch00/fig2_three_eras_productivity.png",
                "caption": "Historical progression from Era 1 (Craftsmanship & Manual Coding, 1× linear scaling) through Era 2 (Cloud, DevOps & Platforms, 2×–3× systemic) to Era 3 (Engineering Intelligence & AI-Native, 10× compounding leverage).",
                "placement": "A New Era of Engineering",
                "alt": "Editorial timeline comparing Three Eras of Software Productivity: Era 1 Manual Coding (1x linear), Era 2 Cloud DevOps & Platforms (2x–3x systemic), and Era 3 Engineering Intelligence & AI-Native (10x compounding)."
            }
        ],
        "narrativeInjections": {
            "Why This Book Was Written": ("callout", "Empirical Reality Check · METR 2025 RCT", "The 39-Percentage-Point Perception Gap", "In a landmark July 2025 randomized controlled trial by METR, experienced open-source developers working on mature codebases took **19% longer** when using early-2025 AI tools—yet still believed afterward that AI had made them **20% faster**. Because AI removes tedious typing, it *feels* fast even when prompting and debugging subtle defects consume more total time. **Executive mandate:** Pair developer sentiment with objective flow, quality, and outcome telemetry."),
            "What This Book Covers": ("figure", 0),
            "A New Era of Engineering": ("figure", 1),
        },
        "interactiveTool": "intro-readiness"
    },
    "01": {
        "slug": "01_Chapter_01",
        "chapterLabel": "Chapter 1",
        "part": "Part I",
        "partTitle": "Understanding Developer Productivity",
        "title": "The Productivity Paradox in Modern Engineering",
        "shortTitle": "The Productivity Paradox",
        "subtitle": "Why bigger teams, sprawling microservices, and unguided AI seats slow software delivery—and how leaders navigate Brynjolfsson's Productivity J-Curve.",
        "draftFile": "Chapter_01.md",
        "readTime": "14 min narrative · 40 min full dossier",
        "driveDocUrl": "https://docs.google.com/document/d/1bOz4gtiRmOHkomDAi_jL46klEW_T_2kCI5lofpdaBLQ/edit",
        "keyStats": [
            {"value": "24%", "label": "Time Actually Writing Code", "source": "Forrester (76% overhead)"},
            {"value": "42%", "label": "Workweek Lost to Maintenance", "source": "Stripe Developer Coefficient"},
            {"value": "+91%", "label": "PR Review Time Surge w/ AI", "source": "Faros AI (10k+ developers)"},
            {"value": "4.4×", "label": "Higher Productivity w/ Unified Info", "source": "Atlassian DevEx 2025"},
        ],
        "executiveMandate": {
            "headline": "Eliminate the Four Complexity Taxes Before Adding Headcount or Scaling AI",
            "coreImperative": "Throwing more engineers, point tools, or AI licenses at a high-friction system obeys Brooks's Law (O(n²) coordination) and Brynjolfsson's J-Curve—producing a measurable dip before gains. Leaders must actively audit and compress Headcount, Tool Sprawl, Architecture, and Process taxes and protect a deliberate J-Curve investment buffer.",
            "roles": ["CEO / Board", "CTO / VP Eng", "Engineering Managers"],
            "actions": [
                {
                    "title": "Run the 100-Point Productivity Paradox Diagnostic Audit",
                    "owner": "CTO & Engineering Leadership",
                    "timeframe": "Days 1–21",
                    "detail": "Score all 20 indicators across Coordination, Tool Sprawl, Architecture/Tech Debt, and Process Taxes to locate where 76% of non-coding capacity is leaking.",
                    "signal": "Composite Paradox Risk Index baseline + ranked Top-3 complexity drains."
                },
                {
                    "title": "Brief the CEO & Board on the Productivity J-Curve",
                    "owner": "CTO / VP Engineering",
                    "timeframe": "Day 30",
                    "detail": "Set explicit Board expectations that converting AI spend into durable velocity requires a protected 20% capacity allocation for complementary platform, testing, and debt remediation.",
                    "signal": "Board sign-off on 1–2 quarter platform/remediation buffer without feature panic."
                },
                {
                    "title": "Enforce Inverse Conway Boundaries & Small Team Caps",
                    "owner": "VP Engineering & Architects",
                    "timeframe": "Days 30–90",
                    "detail": "Cap stream-aligned teams at 5–9 engineers with clear domain APIs; stop solving coupling problems with net-new hiring (decoupling 50 devs into seven 7-person pods cuts coordination channels by 88%).",
                    "signal": "Cross-team sprint dependencies drop below 15%; PR wait latency falls <12 hrs."
                },
                {
                    "title": "Retire Activity Vanity KPIs Immediately",
                    "owner": "VPs & Engineering Managers",
                    "timeframe": "Immediate",
                    "detail": "Ban Lines of Code, raw PR counts, and cross-team Story Point quotas—which AI turns into Goodhart's Law complexity factories (+98% PRs, +154% PR size, +9% bugs per Faros AI).",
                    "signal": "Monthly executive reviews anchor on Lead Time, CFR, Rework, and DevEx friction."
                }
            ],
            "stopDoing": "Adding headcount to slow codebases, buying disconnected point tools, or celebrating rising PR counts while review queues explode +91%.",
            "startDoing": "Protecting a deliberate J-Curve remediation budget (like LinkedIn's Operation InVersion) and right-sizing architecture to team cognitive load.",
            "boardAnchor": "Developers spend only 24% of their week writing code (Forrester) and lose 10+ hrs/week to organizational friction (Atlassian 2025), wiping out IDE AI savings."
        },
        "figures": [
            {
                "id": "fig-1-1",
                "number": "Figure 1.1",
                "title": "The Engineering Productivity Paradox & J-Curve",
                "src": "assets/images/ch01/fig1_productivity_paradox_jcurve.png",
                "caption": "Rising spend on headcount, cloud, and bolted-on AI stagnates in unreformed systems due to compounding coordination and debt taxes, whereas deliberate intangible system redesign drives the J-Curve breakout into compounding flow.",
                "placement": "The Productivity System",
                "alt": "Chart illustrating the Engineering Productivity Paradox and Brynjolfsson J-Curve, contrasting stagnating unreformed throughput against an AI-augmented breakout curve following intentional platform and workflow redesign."
            },
            {
                "id": "fig-1-2",
                "number": "Figure 1.2",
                "title": "Where Engineering Time Actually Goes (The Complexity Tax)",
                "src": "assets/images/ch01/fig2_engineering_complexity_tax.png",
                "caption": "Executive perception (75% coding) vs. empirical developer reality: only 24% net feature innovation against a 76% friction and complexity tax spanning maintenance (33%), meetings/context-switching (18%), waiting on CI/reviews (15%), and docs/env friction (10%).",
                "placement": "The Hidden Cost of Developer Friction",
                "alt": "Horizontal stacked bar chart comparing Executive Perception (75% coding) against Empirical Reality (24% feature innovation and 76% complexity tax across maintenance, meetings, CI/review wait times, and environment friction)."
            }
        ],
        "narrativeInjections": {
            "The Illusion of Productivity": ("callout", "Goodhart's Law in the AI Era · Faros AI 2025", "Why Measuring PR Volume Backfires Under AI", "In Faros AI's 2025 telemetry study of **10,000+ developers across 1,255 teams**, heavy AI adoption drove **+98% more pull requests** that were **154% larger**—yet PR review time surged **+91%**, bug counts rose **+9%**, and company-level delivery outcomes did not move. Rewarding output volume when AI makes code cheap floods your pipeline with unmaintainable complexity."),
            "The Hidden Cost of Developer Friction": ("figure", 1),
            "The Productivity System": ("figure", 0),
        },
        "interactiveTool": "ch1-paradox-audit"
    },
    "02": {
        "slug": "02_Chapter_02",
        "chapterLabel": "Chapter 2",
        "part": "Part I",
        "partTitle": "Understanding Developer Productivity",
        "title": "The Evolution of Developer Productivity",
        "shortTitle": "Evolution of Productivity",
        "subtitle": "Five decades of shifting abstractions and migrating bottlenecks—from Royce's misunderstood 1970 Waterfall warning to Agile, DevOps, Platform Engineering, and AI-Native Intelligence.",
        "draftFile": "Chapter_02.md",
        "readTime": "15 min narrative · 42 min full dossier",
        "driveDocUrl": "https://docs.google.com/document/d/1ZsDcCYZ0z3HsXs6xtdZV4Da_1PT-gAcY7F-mkPMjO1w/edit",
        "keyStats": [
            {"value": "5 Waves", "label": "1970s → 2026+ Evolution", "source": "Waterfall to AI-Native"},
            {"value": "90%", "label": "Orgs Running Internal Platforms", "source": "DORA 2025 Report"},
            {"value": "77%", "label": "Cite Cloud/K8s Complexity Drag", "source": "CNCF Cloud Native Survey"},
            {"value": "3–12%", "label": "Efficiency Gain via DX Core 4", "source": "DX (300+ Organizations)"},
        ],
        "executiveMandate": {
            "headline": "Diagnose Your Teams' True Historical Era — And Manage Bottleneck Migration Proactively",
            "coreImperative": "Every productivity revolution compresses one accidental bottleneck and immediately shifts pressure downstream. Large enterprises operate as archaeological cross-sections spanning Eras 1 through 5 simultaneously; dropping Era 5 AI agents onto an Era 1–2 release system guarantees downstream disorder. Leaders must upgrade platform verification and measurement maturity in lockstep with AI rollout.",
            "roles": ["CTO / VP Eng", "Engineering Managers", "Platform & DevEx"],
            "actions": [
                {
                    "title": "Map Every Value Stream on the 5-Stage Era Maturity Matrix",
                    "owner": "VP Engineering & Directors",
                    "timeframe": "Days 1–30",
                    "detail": "Score each product group (7–35) across Release Cadence, Architecture, Org Topology, Cognitive Load, Measurement, and Automation to avoid one-size-fits-all AI rollouts.",
                    "signal": "Heat map separating Legacy-Constrained teams from Platform-Ready teams."
                },
                {
                    "title": "Run the Bottleneck Migration Worksheet Before Every AI Rollout",
                    "owner": "Engineering Managers & Platform PMs",
                    "timeframe": "Quarterly / Pre-Rollout",
                    "detail": "Predict where coding speedups will move the queue (typically PR review and flaky integration tests) and deploy shift-left linters, PR size caps (<400 LOC), and AI pre-review checks in advance.",
                    "signal": "AI coding volume rises while PR review latency and Change Failure Rate stay flat or improve."
                },
                {
                    "title": "Preserve Feedback Loops — Avoid the 'Royce Paradox'",
                    "owner": "CTO & Transformation Leaders",
                    "timeframe": "Ongoing",
                    "detail": "Winston Royce's 1970 paper warned against linear Waterfall without feedback loops, yet enterprises kept the chart and dropped the loops. Never adopt AI mandates or platform rituals without fast feedback telemetry.",
                    "signal": "Every methodology or tool mandate pairs an efficiency KPI with a quality/DevEx guardrail."
                },
                {
                    "title": "Upgrade Measurement from Activity Proxies to DX Core 4 + AI Telemetry",
                    "owner": "DevEx & Engineering Productivity",
                    "timeframe": "Days 30–90",
                    "detail": "Retire Stage 1–2 proxies (LOC, Story Points) and adopt a balanced Stage 5 intelligence portfolio uniting Speed, Effectiveness (DXI), Quality/Churn, AI Utilization/Cost, and Business Impact.",
                    "signal": "Quarterly DevEx perceptual surveys triangulated against DORA and code-churn telemetry."
                }
            ],
            "stopDoing": "Assuming your entire enterprise sits in 2026 or deploying autonomous coding agents into legacy pipelines still constrained by manual QA and change boards.",
            "startDoing": "Shifting infrastructure and verification complexity down into opt-in Golden Paths (Netflix/Microsoft 1ES model) before scaling AI velocity.",
            "boardAnchor": "DORA 2025 proves AI is an amplifier, not a fix: without high-quality internal platforms, AI correlates with −7.2% delivery stability and rising code churn (5.7%–7.1%)."
        },
        "figures": [
            {
                "id": "fig-2-1",
                "number": "Figure 2.1",
                "title": "Five Decades of Developer Productivity (1970s–2026+)",
                "src": "assets/images/ch02/fig1_evolution_of_productivity_timeline.png",
                "caption": "How developer leverage evolved across five eras—Waterfall & LOC, Agile & Sprints, DevOps & CI/CD, Platform & DevEx, and AI-Native Engineering Intelligence—raising abstraction while shifting the primary bottleneck downstream.",
                "placement": "The AI Augmentation Era",
                "alt": "Five-step ascending timeline illustrating Five Decades of Developer Productivity from 1970s Waterfall & LOC through Agile, DevOps, Platform & DevEx to 2024–2026+ AI-Native & Intelligence, showing rising abstraction and shifting bottlenecks."
            },
            {
                "id": "fig-2-2",
                "number": "Figure 2.2",
                "title": "The Evolution of Productivity Frameworks",
                "src": "assets/images/ch02/fig2_measurement_paradigms_evolution.png",
                "caption": "How engineering measurement matured from narrow individual Activity Metrics (LOC, Commits, Story Points) through DORA Delivery Flow, SPACE, and DevEx to holistic AI-era Engineering Intelligence.",
                "placement": "Lessons from the Past",
                "alt": "Inverted pyramid diagram tracing five stages of productivity measurement frameworks from 1. Activity Metrics (1970s–2000s) up to 2. DORA (2018), 3. SPACE (2021), 4. DevEx (2023), and 5. Engineering Intelligence (2024–2026+)."
            }
        ],
        "narrativeInjections": {
            "The Rise of Process: Structured Software Development": ("callout", "Historical Correction · Dr. Winston Royce (1970)", "The Royce Paradox — How a Warning Became Dogma", "Although enterprise IT entrenched Waterfall throughout the 1980s and 1990s, Dr. Winston Royce's seminal **1970** paper actually drew the linear five-stage diagram specifically to warn that it was *\"risky and invites failure.\"* Managers copied the tidy chart and threw away his iterative feedback loops. **Executive lesson:** Never adopt an AI mandate or governance process while stripping away the empirical feedback loop that keeps it honest."),
            "The AI Augmentation Era": ("figure", 0),
            "Lessons from the Past": ("figure", 1),
        },
        "interactiveTool": "ch2-era-matrix"
    }
}

LIVE_CHAPTERS_META.update(CHAPTERS_03_17_META)

ALL_CHAPTERS_ROADMAP = [
    {"id": "00", "num": "Intro", "part": "Prologue", "partTitle": "Foundations", "title": "Engineering Intelligence: Transforming Developer Productivity in the Age of AI", "shortTitle": "Introduction: Engineering Intelligence", "status": "live"},
    {"id": "01", "num": "Ch 01", "part": "Part I", "partTitle": "Understanding Developer Productivity", "title": "The Productivity Paradox in Modern Engineering", "shortTitle": "The Productivity Paradox", "status": "live"},
    {"id": "02", "num": "Ch 02", "part": "Part I", "partTitle": "Understanding Developer Productivity", "title": "The Evolution of Developer Productivity", "shortTitle": "Evolution of Developer Productivity", "status": "live"},
    {"id": "03", "num": "Ch 03", "part": "Part I", "partTitle": "Understanding Developer Productivity", "title": "What High-Performing Engineering Organizations Actually Measure", "shortTitle": "What High-Performing Orgs Measure", "status": "live"},
    {"id": "04", "num": "Ch 04", "part": "Part II", "partTitle": "Developer Experience & Platform Systems", "title": "The Hidden Cost of Developer Friction", "shortTitle": "Hidden Cost of Developer Friction", "status": "live"},
    {"id": "05", "num": "Ch 05", "part": "Part II", "partTitle": "Developer Experience & Platform Systems", "title": "Platform Engineering and Internal Developer Platforms", "shortTitle": "Platform Engineering & IDPs", "status": "live"},
    {"id": "06", "num": "Ch 06", "part": "Part II", "partTitle": "Developer Experience & Platform Systems", "title": "Engineering Flow: The Core of Productivity", "shortTitle": "Engineering Flow", "status": "live"},
    {"id": "07", "num": "Ch 07", "part": "Part III", "partTitle": "AI & The New Engineering Intelligence", "title": "How Artificial Intelligence Is Transforming Software Development", "shortTitle": "How AI Transforms Software Dev", "status": "live"},
    {"id": "08", "num": "Ch 08", "part": "Part III", "partTitle": "AI & The New Engineering Intelligence", "title": "From Copilots to AI Engineering Agents", "shortTitle": "From Copilots to AI Agents", "status": "live"},
    {"id": "09", "num": "Ch 09", "part": "Part III", "partTitle": "AI & The New Engineering Intelligence", "title": "The Rise of the AI Power User Developer", "shortTitle": "The AI Power User Developer", "status": "live"},
    {"id": "10", "num": "Ch 10", "part": "Part IV", "partTitle": "Adoption, Telemetry & AI Platforms", "title": "Building an AI Adoption Program for Engineering Teams", "shortTitle": "Building an AI Adoption Program", "status": "live"},
    {"id": "11", "num": "Ch 11", "part": "Part IV", "partTitle": "Adoption, Telemetry & AI Platforms", "title": "Building Engineering Intelligence Systems", "shortTitle": "Engineering Intelligence Systems", "status": "live"},
    {"id": "12", "num": "Ch 12", "part": "Part IV", "partTitle": "Adoption, Telemetry & AI Platforms", "title": "Building the AI-Powered Internal Developer Platform", "shortTitle": "The AI-Powered IDP", "status": "live"},
    {"id": "13", "num": "Ch 13", "part": "Part V", "partTitle": "Transformation & Playbook", "title": "Leading the Organizational Transformation", "shortTitle": "Leading Org Transformation", "status": "live"},
    {"id": "14", "num": "Ch 14", "part": "Part V", "partTitle": "Transformation & Playbook", "title": "Team Evolution, Next-Gen Engineers & Responsible AI", "shortTitle": "Team Evolution & Responsible AI", "status": "live"},
    {"id": "15", "num": "Ch 15", "part": "Part V", "partTitle": "Transformation & Playbook", "title": "The Playbook for Achieving 10x Engineering Productivity", "shortTitle": "The 10x Productivity Playbook", "status": "live"},
    {"id": "16", "num": "Ch 16", "part": "Part VI", "partTitle": "The AI-Native Future", "title": "The AI-Native Engineering Organization", "shortTitle": "The AI-Native Organization", "status": "live"},
    {"id": "17", "num": "Ch 17", "part": "Part VI", "partTitle": "The AI-Native Future", "title": "The Future of Software Engineering in the Age of AI", "shortTitle": "The Future of Software Engineering", "status": "live"},
]


def main():
    with open("/tmp/book/folders.json") as f:
        drive_folders = json.load(f)

    manifest_chapters = []
    total_research_words = 0
    total_case_studies = 0
    for item in ALL_CHAPTERS_ROADMAP:
        cid = item["id"]
        entry = dict(item)
        if cid in LIVE_CHAPTERS_META:
            meta = LIVE_CHAPTERS_META[cid]
            slug = meta["slug"]
            rdir = os.path.join(RESEARCH_DIR, slug)
            draft_path = os.path.join(BOOK_DIR, meta["draftFile"])

            with open(draft_path, encoding="utf-8") as fh:
                draft_md = fh.read()
            with open(os.path.join(rdir, "01_Deep_Research_Report.md"), encoding="utf-8") as fh:
                research_md = fh.read()
            with open(os.path.join(rdir, "02_Case_Studies_and_Real_World_Examples.md"), encoding="utf-8") as fh:
                cases_md = fh.read()
            with open(os.path.join(rdir, "03_Frameworks_Playbooks_and_Templates.md"), encoding="utf-8") as fh:
                frameworks_md = fh.read()
            with open(os.path.join(rdir, "04_Visual_Guide_and_Captions.md"), encoding="utf-8") as fh:
                visual_md = fh.read()

            # Build narrative injections map (heading substring -> HTML snippet)
            inject_map = {}
            for heading_key, payload in meta["narrativeInjections"].items():
                if payload[0] == "figure":
                    inject_map[heading_key] = make_figure_html(meta["figures"][payload[1]])
                elif payload[0] == "callout":
                    inject_map[heading_key] = make_callout_html(payload[1], payload[2], payload[3])

            # Remove the duplicate leading # Chapter X / ## Title from draft_md for clean body
            draft_lines = draft_md.splitlines()
            cleaned_lines = []
            skipped_title_h2 = False
            started_body = False
            for ln in draft_lines:
                s = ln.strip()
                if not started_body:
                    if not s or s.startswith("# "):
                        continue
                    if s.startswith("## ") and not skipped_title_h2:
                        skipped_title_h2 = True
                        continue
                    started_body = True
                cleaned_lines.append(ln)
            narrative_html, narrative_toc = md_to_editorial_html(
                "\n".join(cleaned_lines), id_prefix="nar", skip_first_h1=False, inject_after_heading=inject_map
            )
            research_html, research_toc = md_to_editorial_html(research_md, id_prefix="res", skip_first_h1=True)
            cases_cards = extract_case_study_cards(cases_md)
            cases_full_html, cases_toc = md_to_editorial_html(cases_md, id_prefix="cas", skip_first_h1=True)
            frameworks_html, frameworks_toc = md_to_editorial_html(frameworks_md, id_prefix="fwk", skip_first_h1=True)
            visual_html, visual_toc = md_to_editorial_html(visual_md, id_prefix="vis", skip_first_h1=True)

            research_words = sum(len(x.split()) for x in [research_md, cases_md, frameworks_md, visual_md])
            narrative_words = len(draft_md.split())
            total_research_words += research_words
            total_case_studies += len(cases_cards)
            folder_id = drive_folders[slug]["folder_id"]

            chapter_obj = {
                "id": cid,
                "slug": slug,
                "chapterLabel": meta["chapterLabel"],
                "part": meta["part"],
                "partTitle": meta["partTitle"],
                "title": meta["title"],
                "shortTitle": meta["shortTitle"],
                "subtitle": meta["subtitle"],
                "readTime": meta["readTime"],
                "narrativeWords": narrative_words,
                "researchWords": research_words,
                "keyStats": meta["keyStats"],
                "executiveMandate": meta["executiveMandate"],
                "figures": meta["figures"],
                "interactiveTool": meta["interactiveTool"],
                "driveFolderUrl": f"https://drive.google.com/drive/folders/{folder_id}",
                "driveDocUrl": meta["driveDocUrl"],
                "tabs": {
                    "narrative": {"html": narrative_html, "toc": narrative_toc},
                    "research": {"html": research_html, "toc": research_toc},
                    "cases": {"cards": cases_cards, "fullHtml": cases_full_html, "toc": cases_toc},
                    "frameworks": {"html": frameworks_html, "toc": frameworks_toc},
                    "visuals": {"html": visual_html, "toc": visual_toc},
                },
            }

            out_path = os.path.join(REPO_ROOT, "data", "chapters", f"ch{cid}.js")
            with open(out_path, "w", encoding="utf-8") as out_f:
                out_f.write(f"window.EI_CHAPTERS = window.EI_CHAPTERS || {{}};\n")
                out_f.write(f"window.EI_CHAPTERS['{cid}'] = {json.dumps(chapter_obj, ensure_ascii=False)};\n")
            print(f"Built ch{cid}.js ({os.path.getsize(out_path):,} B, {len(cases_cards)} cases, {research_words:,} words)")

            entry.update({
                "subtitle": meta["subtitle"],
                "readTime": meta["readTime"],
                "researchWords": research_words,
                "narrativeWords": narrative_words,
                "caseCount": len(cases_cards),
                "keyStats": meta["keyStats"],
                "executiveMandate": meta["executiveMandate"],
                "heroFigure": meta["figures"][0]["src"],
                "driveFolderUrl": f"https://drive.google.com/drive/folders/{folder_id}",
            })
        manifest_chapters.append(entry)

    manifest = {
        "bookTitle": "Engineering Intelligence",
        "bookSubtitle": "A Blueprint for 10x Developer Productivity in the Age of AI",
        "author": "Satya Gunampalli",
        "edition": "Interactive Executive Living Book · Complete 18-Chapter Edition",
        "driveRootUrl": "https://drive.google.com/drive/folders/1Jife2FlaF3L9Z8O0wwBeoyrL4XniqoRB",
        "liveChapterIds": [f"{i:02d}" for i in range(18)],
        "totalChapters": 18,
        "totalResearchWords": total_research_words,
        "totalCaseStudies": total_case_studies,
        "totalFigures": 36,
        "chapters": manifest_chapters,
    }
    manifest_path = os.path.join(REPO_ROOT, "data", "book-manifest.js")
    with open(manifest_path, "w", encoding="utf-8") as mf:
        mf.write(f"window.EI_MANIFEST = {json.dumps(manifest, ensure_ascii=False, indent=2)};\n")
    print(f"\nBuilt book-manifest.js ({os.path.getsize(manifest_path):,} B) | 18 chapters, {total_research_words:,} research words, {total_case_studies} case studies, 36 figures!")


if __name__ == "__main__":
    main()
