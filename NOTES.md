# Notes

## Study logistics
- Time budget: 5–7 hrs/week, evenings + weekend. ~4 weeks total (started 2026-07-26).
- Wants score ≥ 92% (920/1000 scaled), not just a pass (720/1000) — teach for depth, not just "good enough."
- Wants a community resource surfaced (see RESOURCES.md Wisdom section) — no dedicated CCA-F community exists yet since the cert is new; r/ClaudeAI and Anthropic Discord are the fallback.

## Study plan (domain-weighted, ~4 weeks)

Allocation roughly follows exam weighting so time-on-task matches point-value. Each week ends with retrieval practice on that week's material (spaced repetition of prior weeks builds in from week 2 onward).

- **Week 1 — Domain 1: Agentic Architecture & Orchestration (27%, heaviest domain)**
  Agentic loop mechanics (`stop_reason`), coordinator/subagent patterns, Task tool + `allowedTools`, hooks (PostToolUse, tool interception), task decomposition, session management (`--resume`, `fork_session`).
- **Week 2 — Domain 3 + Domain 2: Claude Code Configuration (20%) + Tool Design & MCP (18%)**
  CLAUDE.md hierarchy, `.claude/rules/`, skills, plan mode vs. direct execution, CI/CD integration; tool description design, structured MCP errors, tool distribution across agents, MCP server scoping.
- **Week 3 — Domain 4 + Domain 5: Prompt Engineering & Structured Output (20%) + Context Management & Reliability (15%)**
  Explicit criteria & few-shot prompting, `tool_use`/JSON schema enforcement, validation-retry loops, Message Batches API; context preservation, escalation patterns, error propagation, provenance/uncertainty handling.
- **Week 4 — Integration & exam readiness**
  Run all 6 official scenarios end-to-end, weak-spot review driven by learning records, timed practice questions, official guide's 4 hands-on exercises if not already done, final review of the reference cheat sheets.

Reference doc: [reference/study-plan.html](./reference/study-plan.html) has this as a printable checklist.

## Curriculum status
All 14 lessons (Weeks 1-3, Domains 1-5, task statements 1.1-5.6) were authored 2026-07-27 and are ready in `lessons/`. Week 4 material was added 2026-07-28: `reference/preparation-exercises.html` (all 4 official hands-on exercises, linked to prerequisite lessons) and `reference/scenario-drills.html` (18 new mixed-domain practice questions across the 6 official scenarios, workspace-authored and grounded in the guide's task statements — not verbatim official content, since the official practice exam link hasn't been located yet, see RESOURCES.md gap note). `exam-blueprint.html` now also carries the official guide's Appendix checklist and 8 prep recommendations.

The study-plan.html checkboxes track the user's own study progress, not authoring status — leave unchecked until actually worked through. Still open: locating the official practice exam (RESOURCES.md gap), and populating reference/glossary.html (only once quizzes demonstrate understanding, per the teach skill's rule — not yet triggered). The full curriculum build is otherwise complete.

## Site conventions
- Static HTML, no build step, no shared layout — every page is a self-contained fragment. New pages must include `<script src="../assets/theme-toggle.js" defer></script>` (or `./assets/theme-toggle.js` for `index.html`) right after the stylesheet `<link>`, and after `assets/quiz.js` if the page has quizzes. This renders the manual light/dark/auto theme toggle (added 2026-07-29); since there's no shared header, the toggle only works on pages that include the script — copy an existing lesson's head block rather than writing a new page's head from scratch.
- Lesson pages (only, not reference pages) also include `<script src="../assets/coverage.js" defer></script>` plus a `<div data-coverage data-topic="..." data-task="...">` block of `data-subtopic` entries (name/doc-link/in-scope flag), placed between the `ask-agent` paragraph and `nav-links` (added 2026-07-29). Renders a stat-card coverage bar + "related docs not on the exam" disclosure. Copy an existing lesson's block as the template for any new lesson; out-of-scope doc links are best-effort, not individually verified.
- Every page must include `<meta name="viewport" content="width=device-width, initial-scale=1">` right after the `<meta charset="UTF-8">` line — added site-wide 2026-07-30 for mobile support. `assets/style.css` has a single shared `@media (max-width: 600px)` block (weight bars stack, TOC task-tags wrap under the title, theme toggle goes icon-only); new pages get this for free via the shared stylesheet, no per-page work needed beyond the viewport tag.
- Every page also includes PWA boilerplate (added 2026-08-23), right after the stylesheet `<link>`: `<link rel="manifest">`, two `<meta name="theme-color">` tags (light/dark), a favicon `<link rel="icon">`, `<link rel="apple-touch-icon">`, and `<script src="assets/pwa.js" defer>` — same `./` vs `../` prefix convention as everything else. `pwa.js` registers `service-worker.js` (repo root) and mounts the offline badge (top-left), install button (bottom-right FAB), and iOS "Add to Home Screen" sheet. **New lesson/reference pages must also add themselves to `PRECACHE_URLS` in `service-worker.js`** — that list is hand-maintained (no build step), so a page missing from it won't be available offline even though it's linked from `index.html`. One-time local setup: `git config core.hooksPath .githooks`, so a pre-commit hook auto-stamps a fresh cache-version timestamp into `service-worker.js` on every commit (see README.md).
- Every page also includes `<script src="../assets/progress.js" defer></script>` (`./assets/progress.js` on `index.html`), right after `pwa.js` (added 2026-09-05). It records the last-visited page (for the "Continue Studying" resume banner on `index.html`) and, via a `CCAProgress` global, each quiz's per-question answered/correct state in `localStorage` — `quiz.js` calls it automatically, nothing to wire up there. Any page with quizzes (lessons + `scenario-drills.html`) also needs `<div id="progress-mount"></div>` right after the intro `<p>`, which renders that page's own "X of Y answered" mini progress bar. **New lessons must also add themselves to `index.html`**: give the `.toc-row` a `data-quiz-total="N"` attribute (N = quiz count) and a `<span class="progress-marker"></span>` after the `.toc-tag` — copy an existing TOC row as the template — so the home page's "Your Progress" dashboard card and TOC checkmarks/`(x/y)` markers count the new lesson. `index.html` alone also loads `assets/progress-ui.js` (renders the resume banner + dashboard card; reads the markup above, no separate per-page setup).

## Teaching preferences observed
- Code samples should use TypeScript, not Python, whenever showing Anthropic docs/SDK code (stated 2026-07-27). Applies to all future lessons — the Agent SDK and API docs show both languages, always pick the TS version.
