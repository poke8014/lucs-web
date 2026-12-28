# Zazen - solo planner spec (M1 + M2)

Build spec for the first usable release: the onboarding planner (M1) and living with the plan (M2).

> **Status: LIVE (2026-12-23). One-step flow, paper cards and stamps live 2026-12-24**; the one-step flow replaced the chapter tabs, step row, goal tabs and Skip button. Where the build differs from or adds to the text below:
> - Life-area scores start at 0, meaning not scored yet, so the wheel never shows a made-up 5.
> - Shrink needs at least two weekly reviews; one bad week alone is noise.
> - A check-in opened by hand outside its window records against the current period.
> - Print lays the deck out as real 3x5 cards in one centered column, three to a letter page.
> - Wizard steps live one file per chapter in `src/app/zazen/plan/steps/`; the M2 logic is in `src/app/zazen/lib/living.ts`. Content and the reasons behind each step: [../method.md](../method.md). Project rules: [../CONTEXT.md](../CONTEXT.md).

## Scope decisions (Luc, 2026-12-23)

- **Solo first.** One person, one plan per browser, saved in localStorage. Groups are M3 and M4.
- **Guided rules, no LLM.** Every suggestion is a deterministic rule from `src/app/zazen/lib/rules.ts`. Goals never leave the device.
- **Groups later are invite-only**, among people who already meet in person.
- **Reminders without a backend.** The summary hands out a calendar file (.ics) for the check-in schedule. No push, no email.

## Anti-goals

- No streaks, points or badges. The only counts shown are this week's ticks against the plan.
- No AI suggestions, no analytics, no network calls with plan data.
- No multi-plan management. One plan; start over replaces it (after a backup prompt).

## Routes

| Route | What it is |
|---|---|
| `/zazen` | Start screen until the first walkthrough is done; the dashboard after. Start fades to two sentences on the name, which lead into the first question after 9 seconds or on Continue. Any key press, or a reduced-motion setting, turns the timer off. Someone with a draft gets Continue where you left off and skips the note |
| `/zazen/about` | What zazen is, what the planner borrows, where it differs, what happens after planning, and links to the real thing. Linked from the start screen, the note and the dashboard |
| `/zazen/plan` | The planner, one step per page. `?step=<id>` opens a step (during the walkthrough, only one already reached); `&goal=<id>` picks the goal; `&setup=1` runs the per-goal steps in a row; `&paper=1` runs the paper steps |
| `/zazen/deck` | The card deck: flip through, or print as 3x5 index cards |
| `/zazen/look-back` | Five optional questions about the year before the plan's. Linked from the summary; until the walkthrough is done it only points back to the planner |
| `/zazen/check-in` | Reviews. `?type=weekly`, `monthly`, `quarterly` or `halfyear`; with no type it opens whichever is due |

## Data contract

The source of truth is `src/app/zazen/lib/types.ts`. Shape in brief:

- `ZazenPlan`: `version: 1`, `createdAt`, `updatedAt`, `year`, `startDate`, `steps` (status per wizard step), `wheel` (snapshots; `[0]` is the baseline), `deck` (values, mission, proof), `lookBack` (optional answers about the previous year), `goals`, `ticks` (daily habit ticks), `checkIns` (completed reviews), `settings` (review weekday and time).
- `Goal`: title, area, status (`candidate`, `funded`, `parked`, `merged`, `done`, `dropped`), rank, difficulty, moonshot, `helps` (synergy edges), `mergedInto`, the why chain, feeling, end result, identity statements, the current 90-day target and past targets, milestones, habits, pre-mortem entries.
- `Habit`: action, optional amount and unit (per session), times per week, minimum version, cue, enjoyment pairing, reward, confidence (0 to 100, unset until rated), focus month, retired date, and a history of shrink, grow, replace and keep decisions.
- Storage key `zazen.plan.v1`. Load falls back to an empty plan on missing, malformed or unknown-version data. Writes are debounced. The export file wraps the plan in `{ app: "zazen", exportVersion: 1, exportedAt, plan }`.

## Wizard steps

Chapters: **Gather** (`first_goal`, `wheel`, `goals`), **Choose** (`difficulty`, `synergy`, `prioritize`), **Why** (`why`, `identity`), **Build** (`target`, `habits`, `worst_day`, `premortem`), then `summary`. **Paper** (`stamps`, `cards`) is a separate run started from the summary. Chapter names are for this document; the app doesn't show them.

One step fills the page. Four modes, decided in `src/app/zazen/lib/flow.ts`:

- **Walkthrough**, until the first pass is done: `first_goal`, `difficulty`, then the six per-goal steps, for one goal (since 2026-12-25). Steps come in order with Back, Next and an unlabelled progress bar. A step ahead can't be opened, even by URL. The goal is funded automatically. `wheel`, `goals`, `synergy` and `prioritize` are not part of it; they open from the summary afterwards.
- **Setup**, for each funded goal after the first, started from the summary: the six per-goal steps in a row, then back to the summary.
- **Paper** (since 2026-12-26), for any funded goal with a target and a habit, started from the summary, dashboard or deck: `stamps`, then `cards`, then back to the summary. With several such goals it asks which one first. The deck leaves out the stamp card, and the summary leaves out the links to these two steps, until the run has been used.
- **Edit**, once the walkthrough is done: any step opened from the summary, with a single Done button back to it. A per-goal step opened without a goal asks which one.

**One question at a time** (since 2026-12-26). In the walkthrough, setup and paper runs, six steps are split into one-question cards (`&ask=<id>` in the URL). The first is always asked; the rest only when the answers leave a gap, judged by word rules in `src/app/zazen/lib/clarity.ts`. Follow-ups can be left blank. Examples in an empty field each show once, then the last one stays (since 2026-12-28). Edit mode keeps the full form described in the table below, which is also where the fields the cards skip live: a third why, milestones, amount per session, enjoyment, reward, more habits, more risks, the focus habit.

| Step | First | Follow-up, and when |
|---|---|---|
| `why` | Why do you want this? | Why that matters: the answer is under six words. What is different when done: the goal is open-ended ("get in shape") and no answer describes an outcome. The feeling: none mentioned. At most two of these. |
| `target` | Where in 90 days? | A number: nothing in the target can be checked. The exact day: the target mentions a date. |
| `habits` | One weekly habit | Times a week: not stated (when stated, it is read into `perWeek` and lifted out of the text). When and where: not stated. The 80% check: always. |
| `premortem` | What got in the way? | The response: a risk is named without one. |
| `stamps` | Which steps? | The celebration: always. |
| `cards` | The cards to copy | What to do at the next hangout: always. |

In the walkthrough and setup, Next waits for: one goal, one why, a target text, one named habit. Everything else can be left blank. There is no Skip button (`skipped` stays in the data for older plans).

The walkthrough counts as done when each of its steps is settled, or when the plan already has ticks or check-ins (older plans in use). The bar linking dashboard, deck, check-ins and plan is hidden until then.

| Step | Key behavior |
|---|---|
| `first_goal` | One line, one goal; Enter moves on. Walkthrough only: afterwards `goals` covers it. |
| `wheel` | Eight default areas (Health, Work, Money, Family and friends, Love, Growth, Fun, Home), each renamable and removable, more can be added (3 to 10). Rate 1 to 10. A radar chart draws the shape. |
| `goals` | Add, edit, remove; optional area tag from the wheel. The two lowest-rated areas show as prompts. |
| `difficulty` | Easy, hard or out of reach. Easy opens a "stretch it" rewrite. Out of reach stores the original text as `moonshot` and asks for the first milestone this year, which becomes the title. |
| `synergy` | For each goal, toggle which others it makes easier. Clusters (connected components) are listed. "Part of..." merges a goal into another (status `merged`, undoable). |
| `prioritize` | Tap to fund; at most 5. Funded goals can be reordered. Each goal shows how many others it connects to. Warns when the funded set touches more than 3 areas. Unfunded goals become `parked` when the step is completed. |
| `why` | Why, then two optional deeper whys, the feeling, and the end result in the present tense. |
| `identity` | Up to three "I'm someone who..." statements per goal. Deck-wide values, mission and proof are asked on `/zazen/deck`, open until something is answered. |
| `target` | The 90-day target (text, optional amount and unit, due date defaulting to start + 90 days) and a milestone list. |
| `habits` | Habit editor plus the 80% check. Below 80 shows shrink options; picking one updates the habit, logs it in history, clears the rating and rescales the target when the goal has exactly one habit with an amount and the target has an amount. |
| `worst_day` | Minimum version per habit. |
| `premortem` | Failure reasons with if-then rules, prompted by three kinds (inside you, what you did, outside your control). Mark one as the biggest risk, then choose the habit that guards against it as this month's focus. |
| `stamps` | Ten spots. The first is for writing the cards, up to nine are named steps (`stampSteps`), the rest are kept weeks. Warns when the kept weeks don't fit before the target date. A celebration line (`celebration`) with ideas to tap. |
| `cards` | The goal's cards from `buildDeck`, laid out to copy by hand, and what to do at the next hangout. |
| `summary` | The hub after the walkthrough. Funded goals with targets, habits and links to each step, a Set it up button on goals that lack a target or habit, the way into the paper run, a link to the look back, an invitation to the life check until it has been taken, links to the plan-wide steps, the parked shelf with a link to funding, review day and time, .ics download, JSON export, links to the dashboard and deck. |

## Rules and thresholds (`lib/rules.ts`)

| Constant | Value | Used for |
|---|---|---|
| `MAX_FUNDED` | 5 | Prioritize cap |
| `CONFIDENCE_LINE` | 80 | The 80% check |
| `STRUGGLE_HIT_RATE` | 0.6 | Shrink when the hit rate over the last 3 weekly reviews (at least 2 of them) is below this. One bad week alone is noise. |
| `EASY_STREAK_WEEKS` | 3 | Grow when the last 3 weekly reviews were all at or above plan and the latest felt easy |

- Weekly volume = (amount, or 1 when unset) x times per week. Rescaling the target uses the ratio of new to old weekly volume. Test case from the method: 125 a week toward 1500, shrunk to 75 a week, gives 900.
- Shrink options: amount at 75% and 50%, times per week minus one and halved, and "make the minimum version the plan" when one exists. Rounded to whole units, to the nearest 5 above 20. Only options strictly smaller than today's plan are offered.
- Grow options: amount at 110% and 125%, times per week plus one (at most 7).
- A week is **missed** when its weekly review recorded zero sessions. **Missed twice** is the last two reviewed weeks both missed. For daily habits (7 a week) the dashboard also watches daily ticks: no tick yesterday after ticks earlier in the week shows the "today counts" nudge.
- Hit rate = sum of min(done, planned) over sum of planned, across the last 3 weekly reviews of that habit.

## Check-ins

Periods: week (keyed by its Monday; the review day falls inside it), month (`YYYY-MM`), quarter (`YYYY-Qn`), half (`YYYY-Hn`). A check-in opens a few days before its period ends and stays open for a while after; a period that ended before the plan's start date never opens.

| Type | Opens before end | Stays open after | What it does |
|---|---|---|---|
| weekly | 1 day | 2 days | Per habit: sessions done (prefilled from ticks), how it felt; the three questions; friction picker and fix when struggling; shrink or grow offers |
| monthly | 3 days | 7 days | Focus habit: keep, adjust (shrink or grow) or replace; choose next month's focus |
| quarterly | 7 days | 14 days | Score each 90-day target (hit, partly, missed), set the next one, add pre-mortem entries |
| halfyear | 7 days | 21 days | Re-rate the wheel against the baseline; keep, shrink or swap each funded goal |

Any check-in can also be opened by hand from its route at any time; it then records against the current period.

## Calendar file (`lib/ics.ts`)

Four recurring events with floating local times, each linking back to its check-in route: weekly on the review day (15 minutes), monthly on the last day of the month (30), quarterly on the last day of each quarter (45), half-yearly on June 30 and December 31 (60). `RRULE` uses `FREQ=WEEKLY;BYDAY=..` and `FREQ=MONTHLY;BYMONTHDAY=-1` with `INTERVAL=3` or `6`, starting from the first matching date on or after the plan start.

## Verification

Unit tests beside the code (`*.test.ts` in `src/app/zazen/lib/`) cover the rules, period math, check-in windows, the .ics output, and the storage and export shape guards. UI is verified by hand: the walk-through in [../CONTEXT.md](../CONTEXT.md) under Check, plus the M2 scenarios in [../backlog.md](../backlog.md).
