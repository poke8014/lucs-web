# Zazen - solo planner spec (M1 + M2)

Build spec for the first usable release: the onboarding planner (M1) and living with the plan (M2).

> **2026-12-30 (evening): text boxes, and one question for the target.** This replaces what the notes below say about `checkable` and `proof`.
> - A text box is a tinted box with a border (`.zz-area` and `.zz-line` in `zazen.css`), no longer ruled lines. `asExample` puts "e.g." in front of every placeholder. On `ideal-self` the whole card is the box.
> - What Next is waiting for (`stepBlocker`) is no longer on screen, only there for screen readers.
> - `target` no longer asks "Would a friend be able to tell if you got there?", so nothing leads to `proof` anymore. A saved `checkable` is kept and not shown.
> - An older answer to `proof` keeps its question: after the target, on `review`, and on the target's full form.
>
> **2026-12-30 (later still): two cards for a goal.** This replaces what the notes below say about the weekly step, where the dots go, and Redesign.
> - For each goal, `buildDeck` makes the goal card (the why on the back), a card for each weekly step (`stepCards` in `lib/card.ts`: how often, what and when, with room for dots on the back), and the stamp card once a milestone is named. The rough day and the way back are only on `review`.
> - `card` shows the goal card and the step cards together. Its title says how many there are.
> - Redesign asks for a fresh card for the step, and its link opens the deck with that card on top (`&open=<goal>-<habit>`). Cards have no numbers.
> - The stamp card uses both sides: `stampCard` returns `front` (spots 1 to 5) and `back` (6 to 10, empty on a card with five). With ten, the celebration is in the heading of the back. New celebrations stop at `CELEBRATION_LENGTH`, and longer ones from before are printed smaller.
>
> **2026-12-30 (later): only statements on cards.** This replaces what the notes below say about cards for the weekly step, the way back and hard moments, and about the Guide tab.
> - `buildDeck` makes the goal card, the stamp card once a milestone is named, and one card for each ideal line. The weekly step, the rough day and the way back are only on `review`, behind Your answers on the deck (it said Edit).
> - `/zazen/hard-moments` and `lib/moments.ts` are gone. `moments` and `ownMoments` in a saved plan are kept and not shown.
> - `PageTop.tsx` has one row of tabs: Deck, How it works, Dots, About, Backup. There is no Guide tab.
> - `ideal-self` shows an index card for each answer, written on directly (`IdealCards.tsx`), and a blank one with a plus for the next, up to three in a pillar.
> - The way to more cards is a plain card with a plus (`PlusCard.tsx`).
> - On the deck, a click on the card turns it over, as Turn it over does. Arrows at its sides go to the card before and after, and around at the ends (`CardStack.tsx`). They replaced the Next card button. The whole card moves: the next one comes up from the pile as the old one slides off to the left, and going back is the reverse. With reduced motion on, it just changes.
> - Redesign no longer numbers cards: the step isn't on one, so the goal card stays the same.
>
> **2026-12-30: every answer in one place, and one thing on each side of a card.** This replaces what the notes below say about the daily card, the `answers` page, the row of links and the end of the walkthrough.
> - After `first_time` come two steps, in the walkthrough and in each setup run: `review`, every question that came up with its answer (`answersFor` in `lib/answers.ts`, in the words of `lib/questions.ts`), then `card`. A plan that had reached the card before this counts `review` as skipped (`normalizePlan`).
> - Change on `review` opens the same question again with `&from=review`, and Done returns to that answer. Edit on the deck opens `?step=review&goal=<id>`, where Change opens the step's full form. `?step=answers` still leads there.
> - `card` is the goal card: the goal, and on the back the last why with room for dots. `lib/card.ts` also makes a card for each weekly step (the rough-day version on the back), for each risk with a way back, and for the stamps (the celebration on the back). Answers are never worked into a sentence. `CardFaces.tsx` draws both sides of every kind, on screen and in print.
> - `deck` is a step outside the walkthrough. It explains the cards someone has, once: after `card`, or after `stamp_card` with friends. `/zazen/deck` is the same explanation for every kind of card.
> - `summary` is the deck: one open pile, the titles of the others, and a blank card. `&open=<id>` takes a pile or a card, and that card is on top. `?step=create` is what the blank card opens. It offers a stamp card while a goal has none (`goalsToStamp`), and asks which goal if there are several.
> - The tabs in `PageTop.tsx` are Your deck and Guide. Guide has `/zazen/deck`, `/zazen/notebook`, `/zazen/about` and `/zazen/backup`. Before the first goal is set up there are no tabs.
> - A follow-up opened without the answer it builds on shows the question before it, and the URL says so (`currentAsk`).
> - New step ids `review` and `deck`. The stored version stays 1.
>
> **2026-12-30: the ideal self, and cards about the person.** This replaces what the notes below say about the life check, the first look ahead question and ten pillars.
> - The path is now pillars, `/zazen/look-ahead/ideal-self` (new), `/zazen/look-ahead/life-check`, then the look ahead. `lookAheadStart` opens the first of these that hasn't been used.
> - New optional fields: `ideal` (up to three lines) and `today` on a pillar in `wheel[0].ratings`; `moments` (ids from `lib/moments.ts`) and `ownMoments` on `deck`; `danger` on a pre-mortem entry. The stored version stays 1. A pillar's score now says how close today is to the ideal self.
> - `MAX_PILLARS` is 5. Older plans keep what they have, and can only let pillars go until they are under five.
> - The look ahead no longer asks for `lookAhead.proud`. An older answer is still offered as a goal. The look back's `proud` is quoted on the ideal self page.
> - An area's `wish` answers "What has to happen this year to get you closer?" and becomes a goal as before. A goal with an `area` shows that pillar's ideal lines at its `why`.
> - `buildDeck` adds a card for each ideal line (`affirmations` in `lib/ideal.ts`) and each hard moment (`momentCards`), after the goals. The plan page shows them as two piles, and `&open=ideal` or `&open=moments` opens one. Print leaves out the back of the ideal self cards, which is for writing by hand.
> - `identity` is no longer asked. Lines an older plan has become ideal self cards, and Edit shows the row only when it has answers.
> - `response` asks "The fear is real. Is the danger?" when `isAboutFear` recognizes the reason. It is the same step, with a tap before the line. Words that sound like a health matter, such as anxiety, are left alone.
> - Redesign has the reason `scared`. Afterwards it gives the new card a number: one, plus every change logged for the goal's habits (`cardNumber`).
>
> **2026-12-29: the card is the page.** This replaces what the text below says about the `summary`, the deck and the bar of links.
> - `summary` (`plan/PlanPage.tsx`) shows the first goal's daily card, which turns over. Under it: Edit, Print, a way to redesign, and its stamp card. Then "Plan another goal" (the More run) and one row of links: `/zazen/notebook`, the look back, the look ahead, `/zazen/about` and `/zazen/backup`.
> - With several goals, one card is open and the others show only their title. `&goal=<id>` says which one is open. A funded goal without a plan has a Set it up button.
> - `?step=answers&goal=<id>` lists every answer about a goal (`answersFor` in `lib/answers.ts`), each with Change. Skipped ones say "Not written yet". A step opened from there has `&from=answers`, and Done goes back to the list. `first_goal` can be opened this way to change the title.
> - The tabs are gone. The pages around the plan have a link back at the top (`PageTop.tsx`). Backup, restore and start over moved to `/zazen/backup`, and `/zazen/deck` redirects to the plan page. Print still prints every card, and since 2026-12-29 it is only on the plan page, not on the two card steps.
> - The shelf is not on the plan page. Parked goals are in the More run.
>
> **2026-12-29: the bigger picture is one path.** Three stops: the look back, the look ahead (`/zazen/look-ahead`, new) and other goals (the More run).
> - New optional field `lookAhead` on the plan: `proud`, `areas` (up to three, each with a `wish`), `putOff`, `sayNo`, `obstacle`, `movie`. The stored version stays 1.
> - `goalIdeas` in `lib/ahead.ts` turns `proud`, the wishes and `putOff` into ideas on the `goals` step, minus goals already listed.
> - `prioritize` shows the areas and `sayNo`, the `risk` question shows `obstacle`, and the summary shows `movie` above its title.
> - The look ahead starts at `/zazen/look-ahead/pillars`: a read about ten parts of life (`LIFE_AREAS` in `lib/pillars.ts`), then choosing up to ten pillars, listed or in the person's own words. Next comes `/zazen/look-ahead/life-check`, which scores them, then the six questions. Someone who has pillars or answers goes straight to the questions (`lookAheadStart`).
> - Pillars are stored in `wheel[0].ratings`, at score 0 until scored. `own` marks one in the person's own words. Until someone chooses, every place that offers parts of life offers all ten.
> - The `wheel` step is gone from the planner. Its old link opens the summary.
>
> **2026-12-29: a daily card and a stamp card.** This replaces what the text below says about stamps.
> - The daily card (`card`) has room for dots, and no stamps. The dots are on the front, or on the back when there are several steps. It ends the walkthrough and each setup run.
> - The **stamp** run (`&stamp=1`): `stamps`, asked as `first_milestone`, `halfway`, `milestones` and `celebrate`, then `stamp_card`. With `company: 'friends'` it follows `card`, and Back from its first question returns there. Alone, it starts from the plan page.
> - `stampSteps` now holds one text for each spot, blanks included, and `stampCount` is 5 or 10 (ten when unset). Five is offered only while no more than five are named, so nothing gets lost. The first and halfway milestones keep their places when the size changes (`resizeStampCard`). Older lists fill the spots from the top.
> - Questions for the group are in `lib/group.ts`: one on the last step of each part in `PARTS`, and three in the stamp run. With friends, Next adds `&group=1`, which lays the question over the card. A tap replaces that entry in the browser's history with the next card, so Back returns to the answer. `groupAsked` on the goal remembers what has come up.
> - The deck adds the stamp card after its goal's daily card once a milestone is named.
> - `milestones` on a goal (dated, on the target's full form) are called checkpoints on screen, to keep them apart from the ones on the stamp card.
>
> **2026-12-28: ends on one card.** This replaces what the text below says about the walkthrough, the `identity` step and the paper run.
> - Walkthrough: `company`, `first_goal`, `why`, `target`, `habits`, `worst_day`, `premortem`, `first_time`, then `card`. `identity` opens from the summary only.
> - Follow-ups: `instead` (the goal is to stop something), `deeper` (a brief why), `proof` (the person says a friend couldn't check the target), `cue` (the step has no when), `response` (always), `witness`, `steps` and `celebrate` (planning with friends, all in `first_time`).
> - **More** run (`&more=1`): `goals`, `synergy`, `prioritize`, then the summary, where each newly funded goal can be set up and ends on its own card.
> - The target is 13 weeks from the first time. It moves when the first time changes, unless someone picked the date (`dueAuto`).
> - New fields: `company` on the plan; `instead`, `firstTime` and `witness` on a goal; `checkable`, `proof` and `dueAuto` on a target. All optional, so the stored version stays 1. Finished older plans stay finished (`normalizePlan`).
> - The card has ten stamp spots. `stamps` opens from the summary as a full form. The paper run is gone, and `?step=cards` opens the card.
> - `/zazen/deck` shows one card per planned goal, front and back, in funded order. Values and proof show only in plans that already wrote them.
> - `/zazen/change` works without a saved plan: people copy the habit from their card, and nothing is saved.
>
> **2026-12-28: three parts.** Setting up a goal was reordered, the difficulty step was removed, and the weekly step and its frequency share a card.
>
> **2026-12-28: tracking removed.** The dashboard, ticks, check-ins and calendar file are gone; the site plans and doesn't track. See Phases in [../CONTEXT.md](../CONTEXT.md).
>
> **Status: LIVE (2026-12-23). One-step flow, paper cards and stamps live 2026-12-24**; the one-step flow replaced the chapter tabs, step row, goal tabs and Skip button. Where the build differs from or adds to the text below:
> - Life-area scores start at 0, meaning not scored yet, so the wheel never shows a made-up 5.
> - Print lays the deck out as real 3x5 cards in one centered column, three to a page on Letter and on A4.
> - Wizard steps live one file per chapter in `src/app/zazen/plan/steps/`; the M2 logic is in `src/app/zazen/lib/living.ts`. Content and the reasons behind each step: [../method.md](../method.md). Project rules: [../CONTEXT.md](../CONTEXT.md).

## Scope decisions (Luc, 2026-12-23)

- **Solo first.** One person, one plan per browser, saved in localStorage. Groups are M3 and M4.
- **Guided rules, no LLM.** Every suggestion is a deterministic rule from `src/app/zazen/lib/rules.ts`. Goals never leave the device.
- **Groups later are invite-only**, among people who already meet in person.
- **No reminders.** Nothing calls people back to the site.

## Anti-goals

- No streaks, points or badges. Nothing is counted.
- No AI suggestions, no analytics, no network calls with plan data.
- No multi-plan management. One plan; start over replaces it (after a backup prompt).

## Routes

| Route | What it is |
|---|---|
| `/zazen` | Start screen until the first walkthrough is done; then on to the finished plan at `/zazen/plan?step=summary`. A click anywhere (or Enter or Space) fades to two sentences on the name, and another goes on to the first question. Nothing moves on by itself. A click while the sentences are still fading in shows them all first. Someone with a draft picks up where they left off and skips the note. No links on either screen |
| `/zazen/about` | What zazen is, what the planner borrows, where it differs, what happens after planning, and links to the real thing. Its tab waits until a goal is set up |
| `/zazen/plan` | The planner, one step per page. `?step=<id>` opens a step (during the walkthrough, only one already reached); `&goal=<id>` picks the goal; `&setup=1` runs the per-goal steps in a row; `&paper=1` runs the paper steps |
| `/zazen/deck` | How the deck works: what each kind of card is for, and when to turn it over. Information only, with a tab on top |
| `/zazen/backup` | Download the plan as a file, load one, or start over |
| `/zazen/look-back` | Five optional questions about the year before the plan's. Linked from "Create more cards"; until the walkthrough is done it only points back to the planner |
| `/zazen/look-ahead/pillars` | The read about the parts of a life, and choosing up to five pillars. Leads on to the ideal self, or to the questions if nothing is chosen |
| `/zazen/look-ahead/ideal-self` | Up to three "I'm someone who" cards for each pillar. Leads on to today |
| `/zazen/look-ahead/life-check` | What someone has or does today in each pillar, how close that is from 1 to 10, and the life circle. Leads on to the questions |
| `/zazen/look-ahead` | Five optional questions about the plan's year, starting from the gap between the ideal self and today, and quoting the look back. Leads on to the `goals` step. Closed until the walkthrough is done, like the look back |
| `/zazen/change` | "Redesign my plan" (it said "Change" until 2026-12-29). Pick a habit, say what gets in the way (or that it is too easy), then shrink, grow, edit or swap it. Asks about now and logs no history of how things went, only the change itself |
| `/zazen/notebook` | How to set up a notebook page and draw a dot for each session. Information only, with a tab on top |
| `/zazen/check-in` | Redirects to `/zazen/change`, for links in old calendar files |

## Data contract

The source of truth is `src/app/zazen/lib/types.ts`. Shape in brief:

- `ZazenPlan`: `version: 1`, `createdAt`, `updatedAt`, `year`, `startDate`, `steps` (status per wizard step), `wheel` (snapshots; `[0]` holds the pillars, with the ideal self, today and a score for each), `deck` (values, mission and proof, only in older plans), `lookBack` (optional answers about the previous year), `lookAhead` (the same for the plan's year), `goals`, and `ticks`, `checkIns` and `settings`, which are no longer written but are kept so older plans lose nothing.
- `Goal`: title, area, status (`candidate`, `funded`, `parked`, `merged`, `done`, `dropped`), rank, `helps` (synergy edges), `mergedInto`, the why chain, feeling, end result, identity statements, the current 90-day target and past targets, milestones, habits, pre-mortem entries. `difficulty` and `moonshot` are only in plans from before 2026-12-28.
- `Habit`: action, optional amount and unit (per session), times per week, minimum version, cue, enjoyment pairing, reward, confidence (only in plans from before 2026-12-28), focus month, retired date, and a history of shrink, grow, replace and keep decisions.
- Storage key `zazen.plan.v1`. Load falls back to an empty plan on missing, malformed or unknown-version data. Writes are debounced. The export file wraps the plan in `{ app: "zazen", exportVersion: 1, exportedAt, plan }`.

## Wizard steps

Setting up a goal has three parts (since 2026-12-28; `PARTS` in `flow.ts`): **Your goal** (`first_goal`, `why`), **Break it down** (`target`, `habits`), **Look ahead** (`worst_day`, `identity`, `premortem`), then `summary`. The progress bar has one stretch for each part and names only the current one. Steps about the whole plan (`wheel`, `goals`, `synergy`, `prioritize`) open from the summary, and so does the **Paper** run (`stamps`, `cards`).

One step fills the page. Four modes, decided in `src/app/zazen/lib/flow.ts`:

- **Walkthrough**, until the first pass is done: `first_goal`, then the six per-goal steps, for one goal (since 2026-12-25). Steps come in order with Back, Next and the progress bar. A step ahead can't be opened, even by URL. The goal is funded automatically. `wheel`, `goals`, `synergy` and `prioritize` are not part of it; they open from the summary afterwards.
- **Setup**, for each funded goal after the first, started from the summary: the six per-goal steps in a row, then back to the summary.
- **Paper** (since 2026-12-26), for any funded goal with a target and a habit, started from the summary or deck: `stamps`, then `cards`, then back to the summary. With several such goals it asks which one first. The deck leaves out the stamp card, and the summary leaves out the links to these two steps, until the run has been used.
- **Edit**, once the walkthrough is done: any step opened from the summary, with a single Done button back to it. A per-goal step opened without a goal asks which one.

**Enter goes to the next screen** on every planner screen (since 2026-12-28), whatever has focus: `useEnterForNext.ts` presses the Next or Done button. It keeps its usual meaning on other buttons, links and unselected choices, and a held key moves one screen. Lists save as people type.

**As few words as possible** (since 2026-12-29). A question has no text under it, only its examples. Follow-ups that can be left blank say "Optional".

**One question at a time** (since 2026-12-26). In the walkthrough, setup and paper runs, seven steps are split into one-question cards (`&ask=<id>` in the URL). The first is always asked; the rest only when the answers leave a gap, judged by word rules in `src/app/zazen/lib/clarity.ts`. Follow-ups can be left blank. Examples in an empty field each show for 5 seconds. The last one stays for 30, then they go around again at 10 seconds each (since 2026-12-28). Edit mode keeps the full form described in the table below, which is also where the fields the cards skip live: a third why, milestones, amount per session, enjoyment, reward, more habits, more risks, the focus habit.

| Step | First | Follow-up, and when |
|---|---|---|
| `why` | Why do you want this? | Why that matters: the answer is under six words. |
| `target` | Where in 90 days? | None. The day is named under the question and can be changed in the full form. |
| `habits` | One to three weekly steps, each with When and I will, a reminder to put a number on it until it has one, and times a week. Words that say how often set the number as they are typed (the lower end of a range), a tapped number wins, and Next lifts the words out | When and where: any step that doesn't say. |
| `identity` | What is different once it is done? | The feeling: none mentioned here or in the why. Who they have become: always. |
| `premortem` | You didn't stick to the plan. What got in the way? | How to get back to it: whenever a reason is named. |
| `stamps` | Which steps? | The celebration: always. |
| `cards` | The cards to copy | How to use them: always. |

In the walkthrough and setup, Next waits for: one goal, one why, a target text, one named step. Everything else can be left blank. There is no Skip button (`skipped` stays in the data for older plans).

The walkthrough counts as done when each of its steps is settled, or when the plan already has ticks or check-ins (older plans in use).

| Step | Key behavior |
|---|---|
| `first_goal` | One line, one goal; Enter moves on. Walkthrough only: afterwards `goals` covers it. |
| `wheel` | Not a step since 2026-12-29: see the note at the top. |
| `goals` | Add, edit, remove; optional area tag from the wheel. Ideas from the look ahead can be tapped onto the list. The two lowest-rated areas show as prompts in plans that have scores. |
| `synergy` | For each goal, toggle which others it makes easier. Clusters (connected components) are listed. "Part of..." merges a goal into another (status `merged`, undoable). |
| `prioritize` | Tap to fund; at most 5. Funded goals can be reordered. Each goal shows how many others it connects to. Warns when the funded set touches more than 3 areas. Unfunded goals become `parked` when the step is completed. |
| `why` | Why, then two optional deeper whys. |
| `target` | The 90-day target (text, optional amount and unit, due date defaulting to start + 90 days) and a milestone list. |
| `habits` | Habit editor: action, amount, times a week, when and where, enjoyment, reward. |
| `worst_day` | Minimum version per habit. |
| `premortem` | Failure reasons with if-then rules, prompted by three kinds (inside you, what you did, outside your control). Mark one as the biggest risk, then choose the habit that guards against it as this month's focus. |
| `identity` | What is different once the goal is done, the feeling, and up to three "I'm someone who..." statements. Deck-wide values, mission and proof are asked on `/zazen/deck`, open until something is answered. |
| `stamps` | Ten spots. The first is for writing the cards, up to nine are named steps (`stampSteps`), the rest are kept weeks. Warns when the kept weeks don't fit before the target date. A celebration line (`celebration`) with ideas to tap. |
| `cards` | The goal's cards from `buildDeck`, laid out to copy by hand, and how to use them, alone or with friends. |
| `review` | Every question that came up, with its answer and a way to change it. Ends each setup, and is behind Edit on the deck. |
| `card` | The goal card and a card for each weekly step, front and back, to copy by hand. |
| `deck` | What the cards are for. Once, at the end of the first run. |
| `summary` | The deck: the cards, and a blank one for more. See the notes of 2026-12-30 at the top. |

## Rules and thresholds (`lib/rules.ts`)

| Constant | Value | Used for |
|---|---|---|
| `MAX_FUNDED` | 5 | Prioritize cap |

- Weekly volume = (amount, or 1 when unset) x times per week. Rescaling the target uses the ratio of new to old weekly volume. Test case from the method: 125 a week toward 1500, shrunk to 75 a week, gives 900.
- Shrink options: amount at 75% and 50%, times per week minus one and halved, and "make the minimum version the plan" when one exists. Rounded to whole units, to the nearest 5 above 20. Only options strictly smaller than today's plan are offered.
- Grow options: amount at 110% and 125%, times per week plus one (at most 7).

## Verification

Unit tests beside the code (`*.test.ts` in `src/app/zazen/lib/`) cover the rules, the deck, and the storage and export shape guards. UI is verified by hand: the walk-through in [../CONTEXT.md](../CONTEXT.md) under Check, plus the M2 scenarios in [../backlog.md](../backlog.md).
