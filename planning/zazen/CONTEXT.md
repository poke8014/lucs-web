# Zazen - project home

A goal-planning guide at `/zazen`: guided questions that take one goal to a plan, a page with every answer, and two index cards to copy by hand: the goal, with the why on the back, and what to do each week, with room for dots on the back. Those two start a deck. Friends who plan together get a question to talk over at the end of each part, and make a stamp card: ten milestones to stamp for each other, and how they will celebrate. After the first goal, "Create more cards" leads to every flow that ends in a card: another goal, a stamp card, and the ideal self in each part of life.

Status: active build. The solo planner (M1, M2) is live at `/zazen` (2026-12-23), with paper cards and stamps since 2026-12-24; groups (M3, M4) are phase two. Milestones and status: [backlog.md](backlog.md).

Origin: [IDEADUMP.md](IDEADUMP.md) (Luc, 2026-12-23). The method, mapped stage by stage to the techniques it borrows: [method.md](method.md). Build spec for the solo planner: [specs/solo-planner.md](specs/solo-planner.md).

## Phases

Set by Luc, 2026-12-28. Check any new feature against this before building it.

**Phase one (now): a very polished planner that works for one person.**
- It helps people plan, not track. It is finished when the person leaves with a plan they can follow without the site.
- Nobody should feel they have to come back to benefit. Returning to plan another goal or change a plan is welcome, never needed.
- It has to work fully for someone with no group.
- Friends can plan together in the same room, each on their own phone. It is a choice at the start of the flow, and nothing goes through the site (Luc, 2026-12-28).

**Phase two (later): anything where people interact with each other through the website.** Accounts, groups, invites, sharing a goal or milestone, reactions, voting on effort, shared boards. Don't build it or prepare the interface for it during phase one.

Not everything has to be digital. In phase one the dot system is an information page (`/zazen/notebook`) that people set up in their own notebook. Recording dots on the site waits for phase two, where progress between people in a group matters more (Luc, 2026-12-28).

What was removed to fit this is in [backlog.md](backlog.md), under "Phase one: plan, not track".

## Footprint

Every place this project lives. Keep this table current: it is the checklist for changing, moving or retiring the project.

| What | Where |
|---|---|
| Pages | `src/app/zazen/` (`/zazen` start screen, then on to the deck, `/zazen/plan` one-step-per-page planner and the deck, `/zazen/change` for a plan that stopped fitting, `/zazen/look-back`, and `/zazen/look-ahead` with the pages before it at `/pillars`, `/ideal-self` and `/life-check`. With a tab on top: `/zazen/deck` on how the deck works, `/zazen/notebook` on dots by hand, `/zazen/about` on zazen and the name, and `/zazen/backup`. `/zazen/check-in` only redirects) |
| Fonts, metadata and theme for this section | `src/app/zazen/layout.tsx`, `src/app/zazen/zazen.css` |
| Plan data contract, storage, rules | `src/app/zazen/lib/` (pure logic, unit-tested in `zazen-*.test.ts`) |
| The words of every question about a goal | `src/app/zazen/lib/questions.ts`, read by the card that asks and by the page with every answer |
| Every text box: how it looks, how it grows, its examples, where the cursor starts | `src/app/zazen/ui.tsx`, and "text boxes" in `src/app/zazen/zazen.css` |
| The page with every answer: ends setting up a goal, and is behind Your answers on the deck | `src/app/zazen/lib/answers.ts`, `plan/steps/ReviewStep.tsx` |
| What goes on a goal's cards, and on which side | `src/app/zazen/lib/card.ts` |
| Which cards are in the deck, and in what order | `src/app/zazen/lib/deck.ts` |
| How every card looks, front and back, on screen and in print | `src/app/zazen/CardFaces.tsx`, `CopyCard.tsx` (both sides, to copy), `CardStack.tsx` (a pile), `PrintDeck.tsx` |
| Copying the first two cards | `src/app/zazen/plan/steps/CardStep.tsx` |
| The stamp card: milestones and its screens | `src/app/zazen/lib/stamps.ts`, `plan/steps/StampSteps.tsx`; reasons in [group-rewards.md](group-rewards.md) |
| What the deck is for: explained once at the end of the first run, and a page with a tab on top | `src/app/zazen/DeckGuide.tsx`, `plan/steps/DeckStep.tsx`, `deck/` |
| Questions for the group, their screen and the "?" | `src/app/zazen/lib/group.ts`, `plan/GroupQuestion.tsx` |
| A screen that waits for a click anywhere | `src/app/zazen/ClickThrough.tsx` (start screen and group questions) |
| The psychology shown with follow-ups | `src/app/zazen/lib/tips.ts`; sources in [method.md](method.md) |
| The year behind and the year ahead | `src/app/zazen/look-back/`, `src/app/zazen/look-ahead/`, their shared shell `LookPage.tsx`, and `src/app/zazen/lib/ahead.ts`, which says where each answer goes |
| The parts of a life: the words of the read, and the pillars someone chose | `src/app/zazen/lib/pillars.ts`; sources in [method.md](method.md) |
| The ideal self: its page, where each answer is written on a card, and the "I'm someone who" cards in the deck | `src/app/zazen/look-ahead/ideal-self/`, `lib/ideal.ts`, `IdealAndToday.tsx` |
| Today and the life circle | `src/app/zazen/look-ahead/life-check/`, `WheelChart.tsx` |
| Preview picture for shared links | `src/app/zazen/opengraph-image.tsx` |
| The deck, after the first goal: a pile for each goal, one for the ideal self, and a blank card with a plus | `src/app/zazen/plan/PlanPage.tsx`, `PlusCard.tsx` |
| What the next card could be, behind "Create more cards" | `src/app/zazen/plan/CreatePage.tsx` |
| The tabs on top | `src/app/zazen/PageTop.tsx`, with `ReadPage.tsx` as the shell of the reading pages |
| Step order and its three parts, what is open when, required answers | `src/app/zazen/lib/flow.ts` |
| Which follow-up questions to ask, and how answers are read | `src/app/zazen/lib/asks.ts`, `src/app/zazen/lib/clarity.ts` |
| Planner steps, one file per chapter (one-question cards in `Asks.tsx`) | `src/app/zazen/plan/steps/` |
| What the Enter key does in the planner | `src/app/zazen/plan/useEnterForNext.ts` |
| Link from the landing page | `PROJECTS` in `src/app/page.tsx` |
| Data the app reads | none at build time. Each person's plan lives in their browser's localStorage under `zazen.plan.v1` |
| Plans, specs, backlog | this folder |
| Research transcripts | `planning/zazen/research/`, gitignored and local only (other people's copyrighted words; the repo is public) |
| Outside services | none yet. Supabase arrives with groups (M4) |
| Env vars | none yet |
| Deploy, CI, branching | shared: [ops/CONTEXT.md](../../ops/CONTEXT.md) |

## Rules

- **Stands on its own.** No links from Zazen to the lucttang.dev home page or to other projects. People who know the home page can find Zazen from there, not the other way around (Luc, 2026-12-28).
- **Nothing moves on by itself.** A screen waits until the person clicks or presses a key, however long they read (Luc, 2026-12-28).
- **Examples move only where the cursor is.** The examples in an empty field roll only while the cursor is in that field. Every other field stands still, and no two fields ever move together (Luc, 2026-12-28).
- **Plan, don't track.** No feature may depend on the person returning to the site: no ticks, streaks, reminders to come back or progress screens (Luc, 2026-12-28). See Phases above.
- **Our own words, always.** The transcripts in `research/` are input, never copy. App text and docs re-express the ideas; linking to the videos is fine, quoting them is not.
- **Easy to come back to.** This is the main idea, and it leads wherever it and "addictive" disagree. It is the goal people come back to, not the site. Showing up counts at any size, a miss is an invitation to return, and nothing is lost by stopping (Luc, 2026-12-28).
- **Dots show how far a session got.** Small for taking the posture (shoes on, notebook open), medium for the worst-day version, big for all of it (Luc, 2026-12-28). People draw them by hand on the back of the card that says what to do (Luc, 2026-12-30). The app explains the sizes and never records them.
- **Zazen is borrowed, not taught.** The page is named after a religious practice. No Buddha figures, enso circles or "find your zen", no health claims, and no quoting Suzuki without checking the book. What we say about it lives on `/zazen/about`.
- **Forgiving tone.** Misses are information, not failure. No streak-shaming, no guilt language, no red "you failed" states. A miss leads to a smaller step, not a scolding.
- **Easy to see.** Two colors, indigo and persimmon, chosen because they stay apart with every kind of color blindness. One font, Atkinson Hyperlegible Next, for the questions and the answers (Luc, 2026-12-29). No cursive or handwriting font: a tester found light gray cursive on dark gray hard to read. Text is at least 7:1 against its background, examples 5.5:1, lines and borders 3:1, in light and dark. Color is never the only sign of anything.
- **No em dashes in visible copy.** Carried over from Tang Therapeutics. En dashes in ranges are fine.
- **One step at a time.** Until the first goal is set up, show only the current step: no tabs, no list of what is ahead, no links to the other pages (Luc, 2026-12-24).
- **The deck is the page.** Once a goal is set up, show its cards and one blank card with a plus in the middle, no ruled lines and no words (Luc, 2026-12-30). Screen readers hear "Create more cards". What belongs to one goal sits under its cards. One pile is open and the others show their title (Luc, 2026-12-29).
- **One way to more cards.** Every flow that ends in a card starts from the blank card at the end of the deck, and nowhere else. A new flow gets a card on that page, not a link on the deck (Luc, 2026-12-30). This replaces the row of links of 2026-12-29.
- **Reading has its tabs on the main page.** One row on top: Deck, then a tab for each page that is only for information. No tab that hides others, and no tab moves when another one opens (Luc, 2026-12-30). There are none before the first goal is set up. Backup is there too, because it doesn't make a card.
- **As few words as possible.** A screen is its question and a place to answer. No explanation under the question: the rolling examples do that work, and most people are on a phone. Add a line only when someone couldn't go on without it. Nothing explains why Next is gray, because the empty box does, but a question that can be passed over says "Optional" (Luc, 2026-12-30). The read about the parts of a life and the pages with a tab on top are for reading, so they keep their text (Luc, 2026-12-29).
- **A text box looks like a box.** Tinted, with a border, and never a line to write on: a phone shows no cursor until someone taps, and gray text on a line passed for more of the question (Luc, 2026-12-30). The tint is only for places to fill in. Every example starts with "e.g.", so none passes for an answer. On the ideal self page the whole card is the box.
- **A text box stays the same box.** Examples, labels and buttons around it may change while someone types, but the box itself is never swapped for another: that moved the cursor or lost letters (2026-12-30). An answer that is already there gets carried on from its end.
- **One question at a time.** While setting up a goal, a card holds one question. Ask a follow-up only when the answer so far leaves a gap, let people pass it, and explain the psychology behind it under "Why this question?" (Luc, 2026-12-28). Only claim there what a source supports. The aim is clarity about what they want, not complete forms (Luc, 2026-12-26). Exceptions: the milestones fill one numbered list, after a card each for the first and the halfway one, and how many times a week sits right under the weekly step, because apart the two contradicted each other (Luc, 2026-12-28). The target had a yes-or-no tap under it until 2026-12-30: it cluttered the screen (Luc).
- **Three parts, in this order.** The goal and its why, breaking it down, then looking ahead: the smallest version, what could end it and how to get back, and the first time. The card comes after the three. Name only the part someone is in (Luc, 2026-12-28).
- **The smallest version is for a day, the way back is for a lapse.** The first is the same step, smaller, on one bad day. The second is what someone changes, or how they start again, after weeks without it. Keep the wording and the examples of the two apart (2026-12-28).
- **Enter goes to the next screen.** On every planner screen, in every kind of field. Never make it add a line there, and save lists as people type so Enter can't lose one (Luc, 2026-12-28).
- **Don't ask up front how hard a goal is, or how sure someone is.** Settled: it stays out. People find out after their first few dots or stamps, and adjust the size on paper (Luc, 2026-12-28).
- **One goal is the main flow.** The first walkthrough covers a single goal and nothing else. Reflection on the rest of life or the past year, and any other goals, are offered only once that goal is set up (Luc, 2026-12-25). Set up means planned: a why, a target and a habit, not written cards.
- **Setting up a goal ends on every answer in one place.** Each question that came up, in its own words, with the answer under it and a way to change it. It comes before the cards, and before friends go on to the stamp card (Luc, 2026-12-30).
- **A card is a reminder, not a copy.** Then come two cards to copy by hand: the goal, with the why on the back, and what they will do each week, with the dots on the back (Luc, 2026-12-30). This replaces "anything asked up to there has to end up on it" (2026-12-28): the rest is on the page before it.
- **One thing on each side.** Every card in the deck has one answer on the front and one on the back (Luc, 2026-12-30). So a second weekly step gets a card, and dots, of its own. The back is for the moment someone needs it: forgot why, a dot to draw, a full stamp card, proof. New kinds of cards follow the same pattern. The stamp card is the exception: it has five milestones on each side.
- **A card is a statement, never a question.** It reminds people of what they planned or are working towards (Luc, 2026-12-30). Questions belong on the screens.
- **A card has to make sense on its own.** The weekly step does, with how often and when next to it. The rough-day version and the way back don't, so they stay on the page with every answer (Luc, 2026-12-30).
- **An answer stands the way it was written.** Show it under a printed label or its question. Never work it into a sentence of ours: "If motivation: ask Maya" is what that looks like (Luc, 2026-12-30). The ideal self is the exception, because people finish that sentence themselves.
- **The deck is explained once,** at the end of the first run: after the first two cards, or after the stamp card with friends. It covers only the cards someone has. The full version is under How it works (Luc, 2026-12-30).
- **Stamps are for milestones, on a card of their own.** Ten spots, one for each milestone on the way to the goal, stamped by a friend once it is reached. Five are on the front and five on the back, so long milestones don't push the others off the card (Luc, 2026-12-30). How to celebrate is in the heading of the back. People try for ten. If they get stuck they ask the group and agree on something, or go down to five. Blank spots can be named later, on paper. No stamps for writing the card or for keeping a week (Luc, 2026-12-29).
- **Friends go straight on to the stamp card.** It comes right after the first two cards when someone plans with friends. Someone planning alone finds it behind "Create more cards" (Luc, 2026-12-29).
- **The question for the group comes after your own answer.** It is hidden until someone presses Next. Then it fades in on a screen of its own and waits for a tap anywhere. It comes up once: after that it sits behind a "?" on the card, and Next goes straight on (Luc, 2026-12-29).
- **One question for the group at the end of each part.** While setting up a goal, people fill in a few cards on their own, then share the whole part at once. The page with every answer and the cards to copy have none. The stamp card has three: the milestones, the celebration and when to meet (Luc, 2026-12-29).
- **Questions for the group are written as "I".** Each person reads the question as their own and answers it out loud. The line above it asks them to share once everyone is done (Luc, 2026-12-29).
- **What is in the deck.** For each goal: the goal card, a card for each weekly step, and the stamp card once milestones are named. Then one card for each answer about the ideal self, which go with every goal. Nothing else (Luc, 2026-12-30).
- **The ideal self is written as if it is already true.** People finish "I'm someone who", and the card says exactly that (Luc, 2026-12-29). Each answer is an index card, and is written on one (Luc, 2026-12-30). These are the affirmations, and there is no other kind. The back of the card is for proof, by hand: repeating a line on its own did nothing in the study we found ([method.md](method.md)).
- **Dream first, today second.** The ideal self page asks for big dreams and says nothing about today. The read before it asks people to leave out what others want for them (Luc, 2026-12-29). Today comes on the next page, right next to the dream.
- **What someone is proud of belongs to the look back.** It shows what should stay the same in their life, so the ideal self page quotes it. Don't ask for it again in the look ahead (Luc, 2026-12-29).
- **A reframe goes where the feeling shows up.** At one of these spots: the read, "What will most likely get in the way?", Redesign and the dots page. Never on a card, and never as extra text under another question (Luc, 2026-12-30). Fear is asked about, not argued with: "The fear is real. Is the danger?" leaves room for a real yes, and then the plan changes (2026-12-29).
- **The first goal matters most, the others are their own run.** After its cards, people can list other goals, see how they help each other, and rank them against the first (Luc, 2026-12-28).
- **The bigger picture is one path.** Look back, pillars, ideal self, today, look ahead, then other goals. It works backwards, from the ideal self to this year, and each goal goes on from there to 13 weeks and this week. Each page leads on to the next. "Create more cards" opens the ideal self, the look back and the look ahead. Each stop quotes or uses what the one before said, and all of it stays optional. Don't add a question to the look ahead unless its answer is used somewhere (2026-12-29).
- **Pillars are theirs to choose.** The read makes people aware of the different parts of life. Then they pick up to five that fit, or name their own. Plans from before 2026-12-30 can hold more, and keep them. Nothing is chosen for them, and a pillar never has to become a goal. The life check asks how close today is to the ideal self in each of those pillars, and its scores have to help with a later question (Luc, 2026-12-29).
- **The page guides, the paper keeps.** The app asks questions and holds a draft. The real card is handwritten, and stamps go on it. Dots go on the back of the weekly step's card, or in a notebook for people who keep one. Meeting friends over the cards is optional and in person. On-screen cards are a copy. Never count stamps in the app (Luc, 2026-12-24).
- **Printing is a fallback.** One quiet button on the deck, for people who can't write by hand comfortably. The two card steps never offer it, because that is where people pick up a pen. Printed cards are 3x5 in on Letter and on A4: don't set a paper size in the CSS (Luc, 2026-12-29).
- **New ideas go through the idea dump.** Check any new idea, from anyone, against [IDEADUMP.md](IDEADUMP.md) and add it there with a date, who it came from and how it relates. Leave the original text as written (Luc, 2026-12-24).
- **Guided rules, no LLM.** Suggestions come from the deterministic rules in `src/app/zazen/lib/rules.ts`. Why: [ops/HANDOFF.md](../../ops/HANDOFF.md), decisions table.
- **Private by default.** A person's goals, whys, identity statements and deck never leave their device. When groups arrive (M4), a card leaves only when its owner shares that card, and why/identity cards are never shared by default.
- **Local first.** The plan is versioned localStorage (`zazen.plan.v1`); its shape maps onto future Supabase tables. Bump `version` and write a migration for any breaking change to the stored shape.

## Check

After any change: the checks in the [ship](../../.claude/skills/ship/SKILL.md) skill. After a change to how a question looks, also open it on a real phone: before tapping anything, it has to be clear where to write. Then, on a production build (`npm run build && npx next start`; step links have broken there while working in dev), open `/zazen` at phone width, run a goal through `/zazen/plan` to the deck using only the keyboard, once alone and once with friends (each group question comes up once, waits, and is behind the "?" after Back; the run goes on to the stamp card, and the deck is explained once, at the end). Type a few words into every milestone, not only the first, and make some as long as the box allows: all ten have to stay on the card, in print too. Give answers that aren't sentences ("gym", "motivation") and check that they still make sense on the page with every answer and on the cards. Change one from that page, and check that Done returns to it. Make a stamp card and a second goal from "Create more cards", reload mid-flow to confirm it resumes, change an answer from Your answers on the deck, print the cards on Letter and on A4 (three full-size cards to a page), and shrink a habit from `/zazen/change` (its new card is on top when the deck opens). Open each tab. Answer the look back, choose five pillars (a sixth can't be picked), write an ideal self with two lines in one pillar, write today and score it, answer the look ahead, and tap an idea onto the list of other goals. Check that each ideal line is a card on the deck, and that the new goal quotes it at its why. Check that no card has a question on it. Say that a goal scares you, and check that the page with every answer has the smallest step, or what makes it safe. From a cleared browser, click through the start screen, check that the note on the name stays until you click again, and that neither screen has a link.
