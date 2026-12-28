# Zazen - project home

A goal-planning guide at `/zazen`: guided questions that turn a pile of goals for the year into a few funded goals, each with a why, a future identity, a 90-day target, small weekly habits and a ten-spot stamp card. A separate, optional workflow then helps the person copy the result by hand onto paper index cards. Friends stamp the card at hangouts and celebrate a full one together.

Status: active build. The solo planner (M1, M2) is live at `/zazen` (2026-12-23), with paper cards and stamps since 2026-12-24; groups (M3, M4) follow. Milestones and status: [backlog.md](backlog.md).

Origin: [IDEADUMP.md](IDEADUMP.md) (Luc, 2026-12-23). The method, mapped stage by stage to the techniques it borrows: [method.md](method.md). Build spec for the solo planner: [specs/solo-planner.md](specs/solo-planner.md).

## Footprint

Every place this project lives. Keep this table current: it is the checklist for changing, moving or retiring the project.

| What | Where |
|---|---|
| Pages | `src/app/zazen/` (`/zazen` start screen, then the dashboard, `/zazen/about` on zazen and the name, `/zazen/plan` one-step-per-page planner, `/zazen/deck`, `/zazen/check-in`, `/zazen/look-back`) |
| Fonts, metadata and theme for this section | `src/app/zazen/layout.tsx`, `src/app/zazen/zazen.css` |
| Plan data contract, storage, rules, check-in periods, ticks, deck, calendar export | `src/app/zazen/lib/` (pure logic, unit-tested in `zazen-*.test.ts`) |
| The stamp card and celebration ideas | `src/app/zazen/lib/stamps.ts`; reasons in [group-rewards.md](group-rewards.md) |
| Step order, what is open when, required answers | `src/app/zazen/lib/flow.ts` |
| Which follow-up questions to ask, and how answers are read | `src/app/zazen/lib/asks.ts`, `src/app/zazen/lib/clarity.ts` |
| Planner steps, one file per chapter (one-question cards in `Asks.tsx`) | `src/app/zazen/plan/steps/` |
| Link from the landing page | `PROJECTS` in `src/app/page.tsx` |
| Data the app reads | none at build time. Each person's plan lives in their browser's localStorage under `zazen.plan.v1` |
| Plans, specs, backlog | this folder |
| Research transcripts | `planning/zazen/research/`, gitignored and local only (other people's copyrighted words; the repo is public) |
| Outside services | none yet. Supabase arrives with groups (M4) |
| Env vars | none yet |
| Deploy, CI, branching | shared: [ops/CONTEXT.md](../../ops/CONTEXT.md) |

## Rules

- **Our own words, always.** The transcripts in `research/` are input, never copy. App text and docs re-express the ideas; linking to the videos is fine, quoting them is not.
- **Easy to come back to.** This is the main idea, and it leads wherever it and "addictive" disagree. It is the goal people come back to, not the site. Showing up counts at any size, a miss is an invitation to return, and nothing is lost by stopping (Luc, 2026-12-28).
- **Dots show how far a session got.** Small for taking the posture (shoes on, notebook open), medium for the worst-day version, big for all of it (Luc, 2026-12-28). People draw them by hand on the habit card. The app explains the sizes and never records them.
- **Zazen is borrowed, not taught.** The page is named after a religious practice. No Buddha figures, enso circles or "find your zen", no health claims, and no quoting Suzuki without checking the book. What we say about it lives on `/zazen/about`.
- **Forgiving tone.** Misses are information, not failure. No streak-shaming, no guilt language, no red "you failed" states. A miss leads to a smaller step, not a scolding.
- **No em dashes in visible copy.** Carried over from Tang Therapeutics. En dashes in ranges are fine.
- **One step at a time.** Until the first goal is set up, show only the current step: no tabs, no list of what is ahead, no links to the dashboard, deck or check-ins. Everything opens up afterwards (Luc, 2026-12-24).
- **One question at a time.** While setting up a goal, a card holds one question. Ask a follow-up only when the answer so far leaves a gap, and let people pass it. The aim is clarity about what they want, not complete forms (Luc, 2026-12-26).
- **One goal is the main flow.** The first walkthrough covers a single goal and nothing else. Reflection on the rest of life or the past year, and any other goals, are offered only once that goal is set up (Luc, 2026-12-25). Set up means planned: a why, a target and a habit, not written cards.
- **Paper and sharing are a second workflow.** The stamp card, the celebration, writing the cards and bringing them to the group are never part of setting up a goal. They are offered on the plan page once a goal has a plan, and can be left for another day (Luc, 2026-12-26).
- **The page guides, the paper keeps.** The app asks questions and holds a draft. The real cards are handwritten, stamps go on paper, and group check-ins happen in person. On-screen cards are a copy. Never count stamps in the app (Luc, 2026-12-24).
- **New ideas go through the idea dump.** Check any new idea, from anyone, against [IDEADUMP.md](IDEADUMP.md) and add it there with a date, who it came from and how it relates. Leave the original text as written (Luc, 2026-12-24).
- **Guided rules, no LLM.** Suggestions come from the deterministic rules in `src/app/zazen/lib/rules.ts`. Why: [ops/HANDOFF.md](../../ops/HANDOFF.md), decisions table.
- **Private by default.** A person's goals, whys, identity statements and deck never leave their device. When groups arrive (M4), a card leaves only when its owner shares that card, and why/identity cards are never shared by default.
- **Local first.** The plan is versioned localStorage (`zazen.plan.v1`); its shape maps onto future Supabase tables. Bump `version` and write a migration for any breaking change to the stored shape.

## Check

After any change: the checks in the [ship](../../.claude/skills/ship/SKILL.md) skill, then open `/zazen` at phone width, run a goal through `/zazen/plan` to the summary, make its cards from there, reload mid-flow to confirm it resumes, and tick a habit on the dashboard. From a cleared browser, press Start and let the note on the name lead into the first question by itself.
