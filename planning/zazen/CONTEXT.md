# Zazen - project home

A goal-planning app at `/zazen`: a guided question flow that turns a pile of goals for the year into a few funded goals, each with a why, a future identity, a 90-day target and small weekly habits, then keeps them honest with weekly, monthly, quarterly and half-year check-ins. Written for anyone planning a year, and later for small in-person groups who plan together.

Status: active build. The solo planner (M1, M2) is built on `feat/zazen` and waiting on Luc's run-through; groups (M3, M4) follow. Milestones and status: [backlog.md](backlog.md).

Origin: [IDEADUMP.md](IDEADUMP.md) (Luc, 2026-12-23). The method, mapped stage by stage to the techniques it borrows: [method.md](method.md). Build spec for the solo planner: [specs/solo-planner.md](specs/solo-planner.md).

## Footprint

Every place this project lives. Keep this table current: it is the checklist for changing, moving or retiring the project.

| What | Where |
|---|---|
| Pages | `src/app/zazen/` (`/zazen` dashboard, `/zazen/plan` wizard, `/zazen/deck`, `/zazen/check-in`) |
| Fonts, metadata and theme for this section | `src/app/zazen/layout.tsx`, `src/app/zazen/zazen.css` |
| Plan data contract, storage, rules, check-in periods, ticks, deck, calendar export | `src/app/zazen/lib/` (pure logic, unit-tested in `zazen-*.test.ts`) |
| Wizard steps, one file per chapter | `src/app/zazen/plan/steps/` |
| Link from the landing page | `PROJECTS` in `src/app/page.tsx` |
| Data the app reads | none at build time. Each person's plan lives in their browser's localStorage under `zazen.plan.v1` |
| Plans, specs, backlog | this folder |
| Research transcripts | `planning/zazen/research/`, gitignored and local only (other people's copyrighted words; the repo is public) |
| Outside services | none yet. Supabase arrives with groups (M4) |
| Env vars | none yet |
| Deploy, CI, branching | shared: [ops/CONTEXT.md](../../ops/CONTEXT.md) |

## Rules

- **Our own words, always.** The transcripts in `research/` are input, never copy. App text and docs re-express the ideas; linking to the videos is fine, quoting them is not.
- **Forgiving tone.** Misses are information, not failure. No streak-shaming, no guilt language, no red "you failed" states. A miss leads to a smaller step, not a scolding.
- **No em dashes in visible copy.** Carried over from Tang Therapeutics. En dashes in ranges are fine.
- **Guided rules, no LLM.** Suggestions come from the deterministic rules in `src/app/zazen/lib/rules.ts`. Why: [ops/HANDOFF.md](../../ops/HANDOFF.md), decisions table.
- **Private by default.** A person's goals, whys, identity statements and deck never leave their device. When groups arrive (M4), a card leaves only when its owner shares that card, and why/identity cards are never shared by default.
- **Local first.** The plan is versioned localStorage (`zazen.plan.v1`); its shape maps onto future Supabase tables. Bump `version` and write a migration for any breaking change to the stored shape.

## Check

After any change: the checks in the [ship](../../.claude/skills/ship/SKILL.md) skill, then open `/zazen` at phone width, run a goal through `/zazen/plan` to the summary, reload mid-flow to confirm it resumes, and tick a habit on the dashboard.
