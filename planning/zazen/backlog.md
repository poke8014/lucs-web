# Zazen - backlog

Milestone tracker for [Zazen](CONTEXT.md). Same markers as the Sunshower backlog: 🚧 in progress (name the owner), 📋 up next, 🧊 icebox, ❓ blocked or open, ✅ done (with date).

**Current state (2026-12-30):** Live at `/zazen`: the solo planner, which plans and doesn't track, with a stamp card, a look back, a look ahead and the ideal self after the first goal. Setting up a goal ends on a page with every answer and the cards to copy. Since 2026-12-30 a goal makes two cards, and the stamp card uses both sides. In review: text boxes that look like boxes. M3 and M4 are phase two.

## Audit

✅ Claude, 2026-12-28. All eleven bugs are fixed (PR #52 and PR #53). Trimmed on 2026-12-29 to what is still open: [audit-2026-12-28.md](audit-2026-12-28.md).

❓ Eight open questions for Luc, near the end of it.

## Text boxes that look like boxes

🚧 Claude, 2026-12-30, branch `feat/zazen-clear-text-boxes`. Luc: on a phone it was hard to tell the question from the text box, because there is no cursor. Built:
- Every text box is tinted and has a border, instead of lines to write on. On the ideal self page the whole card is the box.
- Every example starts with "e.g.". The ones between milestones are shorter, so they stay on one line.
- "Would a friend be able to tell if you got there?" is gone from the page about 13 weeks from now, and so is the question it led to. Older plans keep their answer.
- The gray lines above Next ("Write one goal to keep going.") are gone. "Optional" stays.

📋 Look at it on a real iPhone and a real Android phone. So far it was only checked in the browser engines those phones use.

📋 At the trial with friends, watch whether anyone still takes an example for an answer already filled in. If so, move it under the box.

## Two cards for a goal

✅ Claude, 2026-12-30, PR #75. Luc's feedback on the step that copies the card. Built:
- Setting up a goal ends on two cards: the goal with the why on the back, and the weekly step with the dots on the back. The why and the dots used to share one side.
- The step's card says how often, what and when. With two or three weekly steps, each has its own card and its own dots.
- Redesign asks for a fresh card for the step again, and opens the deck on it.
- Fixed on the way: a missing space on the dots page ("Awkward?That").

📋 At the trial with friends, watch whether people copy both cards, and whether dots end up on the second one.

❓ On the back, say what the rough day is next to its dot ("Walk 10 minutes" instead of "Rough day")? For now it is only on the page with every answer. Luc hasn't decided.

## Both sides of the stamp card

✅ Claude, 2026-12-30, PR #75. Luc: long milestones pushed the others off the card. Built:
- Milestones 1 to 5 are on the front and 6 to 10 on the back. The halfway milestone is the last one on the front.
- How to celebrate moved into the heading of the back, and new ones stop at 100 characters, so they can't push milestones off either.
- A card with five stamps stays as it was: all five on the front, the celebration on the back.
- Ten milestones of any length fit a printed card, at 10 pt or more instead of 8.

📋 At the trial with friends, watch whether people copy the back, and whether they miss seeing all ten at once.

## Only statements on cards

✅ Claude, 2026-12-30, PR #74. Luc's feedback on the shorter cards. Built:
- A goal makes one card, the goal and its why, plus the stamp card. The cards for the weekly step and the way back are gone. Those answers are behind "Your answers" on the deck, which said "Edit". The weekly step got a card again later that day.
- The cards for hard moments are gone, with their page. They were Claude's idea for the reframes, and had questions on them.
- On the ideal self page every answer is written on an index card of its own, the same one that lands in the deck.
- Create more cards is a plain rectangle with a plus.
- The reading pages have their tabs on the main page. The Guide tab is gone.

## Every answer in one place, and shorter cards

✅ Claude, 2026-12-30, PR #72. Luc's feedback after going through the flow. Built:
- Setting up a goal ends on a page with every question and its answer, each with a way to change it. Then comes the card, and for friends the stamp card.
- The card to copy has the goal on the front, and the why and the dots on the back. Nothing else.
- Every card in the deck has one thing on each side. The weekly step and the way back had cards of their own, until later that day.
- The deck is explained once, at the end of the first run.
- "Create more cards" on a blank card is the way to every flow that ends in one. Pages for reading were in a Guide tab, until later that day.
- Text boxes: a milestone lost its place after the first letter, so the letter ended up last or the rest of the typing went nowhere. A sweep of every text box found three more: the cursor started in front of an answer that was already there, "5.5" turned into "55" in the number fields, and a follow-up opened too early lost its first letter.

📋 Tabbing into a text box that already has an answer puts the cursor in front of it. Only a box that opens with the cursor in it starts at the end (found 2026-12-30).

📋 At the trial with friends, watch whether people shorten what they copy, and whether three screens after the last question (every answer, the cards, the deck) are too many.

## The ideal self, and cards about the person

✅ Merged 2026-12-30 (PR #71). Luc's picks from a video on reinventing yourself. Built, all after the first goal:
- An ideal self page: "I'm someone who" for each pillar, with "Whose idea is it?" in the read before it.
- The life check became "today": a line next to the ideal self, and how close it is from 1 to 10. The edge of the circle is the ideal self.
- The look ahead works backwards: what has to happen this year to get closer. Its answers become goals, and a goal quotes the ideal self at its why.
- Every ideal line is a card, with room for proof on the back. (The flash cards for hard moments went on 2026-12-30.)
- "It scares me" is a reason that can get in the way, in planning and in Redesign. It asks whether there is danger.
- Up to five pillars instead of ten. What someone is proudest of is asked only in the look back.
- Fixed on the way: cards said "If It rains" instead of "If it rains".

📋 At the trial with friends, watch whether the longer look ahead tires people (up to about 17 lines with five pillars, from 8), whether they copy the ideal self cards, and whether anyone writes proof on the back.

❓ Set up the place: ask "What will you set up first?" after the first day is picked. It had the best evidence of the video's ideas. Luc hasn't decided.

## The card is the page

🚧 Claude, 2026-12-29, branch `feat/zazen-calm-plan-page`. Luc found the page after the first goal cluttered, and chose this after a look at similar apps. Built:
- One goal's card takes the place of the tabs, the goal box and the deck page. On a phone the page went from 26 things to press over 2.6 screens to 12 over 1.1.
- "Edit" lists every answer with a way to change it, including the ones under "Once it is done", which showed up nowhere before.
- "Plan another goal" leads to the other goals, and the other pages share one row of links.
- Backup has its own page.

📋 At the trial with friends, watch whether people notice Edit and the row of links, and whether anyone looks for the tabs.

## Easier to see

🚧 Claude, 2026-12-29, branch `feat/zazen-colors-and-fonts`. Luc wanted colors that work for color blind people and fonts that are easier to see, and chose from five of each. Built:
- Indigo and persimmon in place of blue, red and green.
- One font for the questions and the answers. The cursive is gone, after a tester found it hard to read in dark mode.
- Stronger gray text, darker lines to write on, and small text raised to 16 px.

📋 Show it to the tester who had trouble, in dark mode, and to someone who is color blind.

## Printing is a fallback

🚧 Claude, 2026-12-29, branch `fix/zazen-print-a4`. A friend of Luc's found that printing didn't work well on A4. Built:
- Cards print at full size on Letter and on A4. The page used to force Letter.
- "Print it instead" is gone from the daily card and the stamp card, so both end on copying by hand. The plan page keeps its Print button.

📋 Ask the friend why they wanted to print, and which browser they used. Try it on a real printer with A4 paper.

## Fewer words

🚧 Claude, 2026-12-29, branch `feat/zazen-fewer-words`. Luc: use as few words as necessary, above all on a phone. Built:
- No text under any question. The rolling examples are the help.
- The weekly step asks "When, where and what will you do?"
- The instructions around the two cards are down to a line each.

📋 At the trial with friends, watch whether anyone gets stuck without the explanations. The likeliest spots: the rough-day version against the way back after weeks off, and what "fund" means.

## Daily card and stamp card

✅ Claude, 2026-12-29, PR #62. Luc's direction. Built:
- The daily card has room for dots in place of the ten stamp spots, so it can be the tracker for people without a notebook.
- The stamp card is a second card: ten milestones, or five, each stamped by a friend once it is reached. It asks for the first milestone, the halfway one, then the rest, and how to celebrate.
- Planning with friends goes straight on to it after the daily card. Alone, it is a button on the plan page.
- Questions for the group are hidden until Next, fade in on their own screen, wait for a tap, and are behind a "?" afterwards. They are written as "I", to share once everyone is done.
- Six questions for the group instead of eleven: one at the end of each part of a goal, none for the daily card, and three for the stamp card.

📋 At the trial with friends, watch whether ten milestones is too many to name in one sitting, and whether people who finish a part early wait too long for the rest. Look ahead is the longest, at about five cards.

## One card

🚧 Claude, 2026-12-28, branch `feat/zazen-one-card`. Luc's direction after the audit. Built:
- The flow asks the audit's questions and ends on one index card with ten spots to stamp.
- "Who is planning today?" comes first. With friends, each question adds something to do together, and three more ask who will check in on them, which steps earn a stamp, and how to celebrate ten.
- Follow-ups explain the psychology behind them under "Why this question?".
- Other goals are a separate run from the plan page: list them, see how they help each other, choose. Each chosen goal gets its own card.
- The rest of the audit's bugs.
- The deck shows one card per goal, front and back.
- The older run that copied a goal onto several cards is gone.

📋 Try it with three to five friends around New Year's, and watch without helping.

"How sure are you?" stays out (Luc, 2026-12-28).

## Look back, look ahead, other goals

🚧 Claude, 2026-12-29, branch `feat/zazen-look-ahead`. Luc asked for questions about the future and a more cohesive bigger picture. Built:
- `/zazen/look-ahead`: six optional questions, each quoting the look back where it fits.
- The plan page has one section for the bigger picture with three stops, in place of three separate sections.
- Answers become ideas on the list of other goals, and come back while choosing and when a goal asks what will get in the way.
- The life check stays (Luc, 2026-12-29), now as part of the look ahead: a short read about the parts of a life, choosing pillars, scoring them, then the questions. The first question asks which pillars should get more energy, and names the lowest scores.

📋 At the trial with friends, watch whether people read the whole page or jump to the choices, and whether the scores change what they pick.

## Weekly goals

🚧 Claude, 2026-12-28, branch `feat/zazen-weekly-rhythm`. The first user test: someone who wants to hike once a week, on the weekend, in a flow that reads as daily. Built: weekend examples across the questions, and examples that go around again, slower, after a 30-second rest. The other ideas are in [IDEADUMP.md](IDEADUMP.md), under "First user test".

## Phase one: plan, not track

✅ Merged 2026-12-28 (PR #48). Luc's direction: phase one is a very polished planner for one person, and it only plans. The full rule is in [CONTEXT.md](CONTEXT.md), under Phases. Luc agreed to all five changes:

| Before | Now |
|---|---|
| Dashboard with daily ticks and a missed-day nudge | Gone. `/zazen` opens the finished plan |
| Four on-screen check-ins | Gone. "Change my plan" asks what gets in the way and offers a smaller, bigger or different habit, without logging anything. Old links redirect there |
| Calendar file | Dropped |
| Dots | By hand only. `/zazen/notebook` shows how to set up a page |
| Stamp card that needs a friend | Works alone; friends are optional |

Ticks and reviews already saved in a browser are kept in the stored plan, just not shown.

Also fixed there: in a production build, every button that opened a step from the plan page did nothing (the Next.js router kept the first `?step=` it loaded). It was live on lucttang.dev on 2026-12-28 and doesn't show up in `npm run dev`. The planner now uses the history API.

📋 Phase two, with groups: decide whether dots are recorded on the site, so a group can see each other's progress.

## M1: the onboarding planner

✅ Live 2026-12-23. The wizard at `/zazen/plan`: Gather, Choose, Why, Build, summary. Data contract, storage, rules and calendar export in `src/app/zazen/lib/`. Spec and build notes: [specs/solo-planner.md](specs/solo-planner.md).

## M2: living with the plan

✅ Live 2026-12-23. Dashboard with daily ticks and the never-miss-twice nudge, the card deck with print layout, and the four check-ins with friction diagnosis and shrink/grow suggestions. JSON backup and restore.

The dashboard, ticks and check-ins were removed on 2026-12-28 (see above). Scenarios that still need a person:
- Print preview of `/zazen/deck` lays out 3x5 cards. Checked in headless Chrome on 2026-12-28, three to a letter page. Not tried on a real printer.
- Export, start over, import: the plan comes back intact. Checked on the live site on 2026-12-28.

## One-step flow

✅ Live 2026-12-24. Tabs replaced by one page per step; the first walkthrough sets up one goal, then the rest opens up. Reasons: [method.md](method.md). Behavior: [specs/solo-planner.md](specs/solo-planner.md). Checked in a headless browser. More UX sources are coming from Luc and may adjust it.

## One goal first

🚧 Claude, 2026-12-25, branch `feat/zazen-one-goal-first`. Luc's direction: setting one goal is the main flow; reflection on current life and the previous year waits until one goal is set up (cards written, not achieved). Built: the walkthrough went from up to 14 steps to 10, and the life check and other goals moved to the summary.

🚧 Claude, 2026-12-26, branch `feat/zazen-look-back`. The look back at the previous year: an optional page at `/zazen/look-back` with five questions, linked from the summary once the first goal is set up.

## One question at a time

🚧 Claude, 2026-12-26, branch `feat/zazen-step-transitions`. Luc's direction: gentle fades, less on screen, follow-ups only when an answer leaves a gap. Built and checked in a headless browser with brief and detailed answers.

📋 Watch a few real answers and tune the word rules in `src/app/zazen/lib/clarity.ts`.

## Cards and sharing as their own workflow

🚧 Claude, 2026-12-26, branch `feat/zazen-cards-and-group`. Luc's direction: physical cards and group sharing are a separate workflow, entered after the first goal is created. Built: setting up a goal ends at the plan; "Make your cards" on the plan page starts a run of stamps, celebration, writing and the hangout guide. Checked in a headless browser with one goal and with several.

## Start screen and dots

🚧 Claude, 2026-12-28, branch `feat/zazen-arrive`, stacked on `feat/zazen-cards-and-group`. Luc's direction: a click-to-start screen, a short note on the name that fades in and leads into the first question, a page about zazen, hand-drawn dots sized by what a session achieved, examples that stop after one round, and "easy to come back to" as the main idea. Built and checked in a headless browser: the note moving on by itself, holding for keyboard users and for reduced motion, and a full first goal. The dots are explained on the page for writing the cards and on `/zazen/about`, and are not on the dashboard.

## Quieter start

✅ Merged 2026-12-28 (PR #49). Luc's feedback after testing the start screen. Built: a slogan that covers more than one goal, no text under it, a click anywhere instead of buttons, a note on the name that waits for a click, 0.25 s more before its second sentence, "What is zazen?" offered only on the plan page, and no link to the lucttang.dev home page.

✅ Merged 2026-12-28 (PR #50). The slogan is now Luc's own: "Consistent effort, lasting momentum."

## Setting a goal in three parts

✅ Merged 2026-12-28 (PR #52). Luc's feedback after going through the questions. Built:
- The difficulty page is gone. How hard a goal feels is a question for the first few dots, on paper.
- One card asks for a weekly step, says what makes it SMART, and has how many times a week right under it. The question about a number is gone.
- Enter goes to the next screen everywhere in the planner. That needed lists to save as people type, so a line can no longer be lost by pressing Next.
- Setting up a goal has three named parts: Your goal, Break it down, Look ahead.
- After Luc's review: no question about the exact day or how sure someone is, and Look ahead goes from the smallest version, to the goal being done, to what got in the way and how to get back.
- How to get back to it is always asked right after someone names what got in the way.

📋 Watch whether the reminder to put a number on a step helps. It replaced the SMART list (Luc, 2026-12-28).

## Paper cards and stamps

✅ Live 2026-12-24. Luc's direction: the page is a guide, the cards are handwritten, check-ins happen in person, ten stamps earn a group celebration. Built: one goal asked first, deck-wide questions moved to the deck page, a stamp card step, and a closing step for copying the cards by hand.

📋 Try it once with a real group: does ten stamps land at a good time, and who brings the stamp?

## M3: group research (phase two)

🧊 After phase one. Needs Luc's go-ahead and a pick of method (the deep-research skill, multi-agent and costlier, or a focused web pass). Output: `group-design.md` in this folder, with decisions for M4. Questions, with leads still to verify:

1. **Effort equivalence.** How does a group agree that goals are equal in effort? Lead: planning-poker-style relative estimation with a simultaneous reveal so nobody anchors; judge effort as how much change a goal forces, not how big the outcome is.
2. **Share plans or progress?** Leads: Gollwitzer et al. 2009, "When intentions go public" (announcing identity goals can feel like progress and reduce effort); Harkin et al. 2016 meta-analysis (monitoring helps more when reported or recorded); Matthews' weekly-progress-to-a-friend study (weak, not peer reviewed). Likely implication: share milestones reached, not intentions.
3. **What kind of reward?** ✅ First pass 2026-12-24: [group-rewards.md](group-rewards.md). Original lead: Deci, Koestner and Ryan 1999 (expected tangible rewards can undercut intrinsic motivation; recognition does not). This is in tension with "the group rewards the member", so the answer shapes the design. Also: commitment contracts, temptation bundling.
4. **Group size, cadence, meetup format**, and group norms for misses.

## M4: group space (phase two)

🧊 After M3. Needs Luc to create a Supabase project and add its env vars in Vercel. The repo's first Supabase wiring: magic-link sign-in, invite-only groups, row-level security so members read only their group's shared rows. Sketch of tables: `profiles`, `groups`, `group_members`, `invites`, `shared_goals`, `effort_votes`, `meetings`, `milestone_shares`, `rewards`. Meetup "table mode" (each member presents a goal card, everyone votes effort at once, the group adjusts until goals are equivalent). Milestone shares queue for the next meetup's agenda; the organizer marks rewards given. One-time move of the local plan into the account. Gets its own spec after M3, and a HANDOFF invariant for the privacy contract.

## Icebox

🧊 Optional photo on the deck's future-self card (the "age yourself" exercise). Needs a storage decision; data URLs would strain localStorage.
🧊 A second plan per browser (for example a partner on the same laptop).
