# Zazen - the method

The content spine of the app: what each part of the flow asks, which technique it borrows, and where the technique came from. Written in our own words. The three source videos are linked below; their transcripts stay local in `research/` (gitignored).

## Sources

| Short name | Video | What it contributes |
|---|---|---|
| Sandeep | [18 Minutes To Plan Your Entire 2027](https://www.youtube.com/watch?v=pHnTFbcfPTg) (Sandeep Swadia, 2026) | Five time horizons (year, quarter, month, week, day); goal cards; difficulty sorting; fund only 3 to 5 goals; the quarterly pre-mortem with if-then rules; one 30-day habit a month; earn-it rewards and making a habit enjoyable; the Sunday review; never miss twice; a worst-day version planned in advance |
| Ira | [I Achieved 22 Goals In a Year](https://www.youtube.com/watch?v=RZlEVwMW1zY) (life by ira, 2026) | The Wheel of Life; focusing on 2 or 3 areas; writing the end result as a feeling; shrinking to 90 days; a weekly process of only controllable actions; the 80% confidence check; a minimum version; the 6-month re-rating with keep, shrink or swap |
| Lefie | [Better than a vision board!](https://www.youtube.com/watch?v=3mVpSqBpvBA) (Lefie, 2021) | A private, portable index-card deck reviewed daily; values that stay while goal cards rotate; why cards; the ideal future self; proof cards for things already achieved; daily cards |

The order and pacing of the flow, as opposed to its questions, borrow from [The Ultimate Guide to Onboarding in B2C Subscription-Based Apps](https://antoniodesigns.substack.com/p/how-to-design-the-onboarding-in-subscription) (Antonio, 2024):

| Idea | What Zazen does with it |
|---|---|
| Onboarding should end at the first moment of value, not as fast as possible | The first walkthrough takes one goal all the way to a weekly plan. Paper cards, other goals and the life check come after |
| Split a long process into chunks and show how far along people are | One step per page and a progress bar. The bar names nothing, because Luc wants steps ahead kept out of sight (2026-12-24) |
| Bring features in when they are needed | The deck, the other pages and the list of steps appear only after the first goal is set up |
| Keep the friction that matters, and don't offer to skip what people must do | No Skip button. One goal, one why, a target and one habit are required; the rest can be left blank |
| Set expectations for how the product fits into life | The start screen says what the page does in one line and nothing else (Luc, 2026-12-28). `/zazen/about` says what happens after planning, and is offered once a goal is set up |

## What it takes from zazen

The name was inspired by *Zen Mind, Beginner's Mind* (Shunryu Suzuki). The full note is local only, in `research/zazen-practice.md`.

| Zen teaching | Where it comes from | What Zazen does with it |
|---|---|---|
| Taking the posture is already the practice | [Posture](https://www.lionsroar.com/the-enduring-teachings-of-suzuki-roshi/), a chapter of the book | Getting into position earns a dot on the paper card |
| Practice isn't measured in hours; a wholehearted moment counts | [The talk behind "No Trace"](https://shunryusuzuki.com/suzuki/transcripts-pdf/66-pdf/66-06-23U.pdf) | One question is enough for today, and the smallest dot counts |
| When the mind wanders, return to the posture | [Soto school instructions](https://www.sotozen.com/eng/zazen/howto/) | A miss is an invitation to come back |
| Zazen isn't a means to a goal. Vows give a direction that is never finished | [Soto school](https://www.sotozen.com/eng/zazen/school/index.html), [Norman Fischer](https://www.lionsroar.com/intention-is-the-practice/) | The goal gives a direction; the practice is what someone does today |

Using these for goals is our inference, not a Zen teaching, and `/zazen/about` says so.

## Why the follow-ups

Each follow-up explains itself under "Why this question?" (`src/app/zazen/lib/tips.ts`), because Luc wants people to see the psychology behind it (2026-12-28). The text says no more than these sources do. All but Sheeran were checked at the abstract only.

| Follow-up | Asked when | Based on |
|---|---|---|
| What will you do instead? | The goal is to stop or cut down on something | Planning *not* to have a snack backfired compared with planning a replacement ([Adriaanse 2011](https://journals.sagepub.com/doi/10.1177/0146167210390523)). Snacking studies, so other habits are our inference. The text on the page is general on purpose: replacing a habit is easier than stopping one (Luc, 2026-12-28) |
| Why does that matter? | The why is under six words | People put more lasting effort into goals that fit their own interests and values ([Sheldon and Elliot 1999](https://pubmed.ncbi.nlm.nih.gov/10101878/)). That a short answer hides a deeper one is our guess |
| What could you show a friend that day? | They tap "Not really" under the target | Keeping an eye on progress helps ([Harkin 2016](https://pubmed.ncbi.nlm.nih.gov/26479070/), 138 studies) |
| When and where? | The step says neither | Plans with a time and a place did best: 0.46, against 0.25 with only a time ([Sheeran 2024](https://doi.org/10.1080/10463283.2024.2334563)) |
| How will you get back to it? | Always, once something is named | If-then plans help on average, 0.27 outside the lab (same review) |

## The flow

> **2026-12-29: two cards.** The daily card holds the plan and the dots. Friends go on to a stamp card with ten milestones, or five, stamped by a friend once each is reached. After most answers, friends get a question to talk over. Where the note and the table below differ on stamps, this is right.
>
> **2026-12-28: the flow now ends on one card.** It asks: who is planning, the goal, why, what will be true in 13 weeks, when and what they will do, what just showing up looks like, what will get in the way, and the first time. Friends who plan together also pick who will check in, what earns a stamp and how to celebrate ten. The future-self questions moved to the plan page, and the paper run below is gone. Where the table differs, this note and [specs/solo-planner.md](specs/solo-planner.md) are right.

While setting up a goal, each card asks one question, and a follow-up appears only when the answer leaves something out (Luc, 2026-12-26). The table lists everything a step can ask.

Setting up a goal has three parts, and the app names the one someone is in (Luc, 2026-12-28): **Your goal**, **Break it down** and **Look ahead**. The first time through covers one goal only. The **Whole plan** steps wait on the summary until that goal is set up (Luc, 2026-12-25), and a separate **Paper** run covers the handwritten cards and the group (Luc, 2026-12-26). After the first goal, the three parts repeat for each funded goal, one whole goal at a time, starting from Why.

How hard a goal is, and how sure someone is, isn't asked. The answers didn't help anyone break it down, and nobody knows before trying (Luc, 2026-12-28). It comes up at the first check-in on paper, below.

| Part | Step | What it asks | Borrowed from |
|---|---|---|---|
| Your goal | First goal | One thing the person wants to make happen, before anything else is asked. | UX case studies: start from the need that brought someone in |
| Your goal | Why | Why does this matter, then why does *that* matter, up to three levels, to get from the means to the meaning. | Sandeep, Ira |
| Break it down | 90-day target | Where the goal will be about 90 days out. A number if the goal has one, otherwise something to show a friend. The full form also has milestones for the rest of the year. | Ira, Sandeep, Luc |
| Break it down | Weekly steps | One to three steps. The questions lead to a SMART step without using the word: when and where, what, and how many times a week. A step with no number gets a reminder to say how much. How many times a week is picked right under each. Then when and where. The full form also asks how much, a way to make it enjoyable and a reward to earn. | Luc, Ira, Sandeep |
| Look ahead | Worst day | For each step, the same step small enough for one bad day, decided now while rested. | Sandeep, Ira |
| Look ahead | Once it is done | What is different, how it feels, and who the person has become by then, captured as "I'm someone who..." statements. Values, an optional mission line and proof (things you once doubted you could do, and did) are asked on the deck page, not here. | Lefie, Sandeep, Ira |
| Look ahead | Pre-mortem | Imagine not sticking to the plan for weeks. What got in the way, and how will you get back to it? The full form takes several reasons, each with an if-then rule, and the biggest risk becomes this month's focus habit, practiced for 30 days. | Sandeep |
| Look ahead (the year) | Pillars, then the life check | A short read about ten parts of life, then which ones are yours. Score each from 1 to 10, on gut feel. See "The look ahead" below. | Luc; Ira |
| Whole plan | Goals | Write every goal down, no filtering yet. Answers from the look ahead are offered as ideas to tap. | Ira, Sandeep, Lisa |
| Whole plan | Synergy | For each goal: which other goals would it make easier? Goals that feed each other show up as clusters, and two goals that are really one push can be merged. | Ira (life areas are connected) |
| Whole plan | Prioritize | Fund 3 to 5 goals, the way a board funds only its top priorities. The rest are parked, not deleted, and can be swapped in any time. Shows how many life areas the funded set touches. | Sandeep, Ira |
| Stamp card | Milestones | The first milestone, how to know you are halfway, then the rest, up to ten or five in all. How to celebrate a full card. | Luc; [group-rewards.md](group-rewards.md) |
| Paper | Write the cards | Copy the goal onto paper cards by hand, and how to use them after. | Luc, Lefie |
| | Summary | The whole plan, the parked shelf, and a backup export. | |

The look back at `/zazen/look-back` is optional and also waits until the first goal is set up. It suggests going through the calendar and camera roll, then asks what the person is proudest of and who helped, what was hardest and what got them through, what they learned about themselves, what they are leaving behind, and what the year would be called as a movie. Adapted from a year-planning post by Lisa (li.gorbunova on Instagram).

## The look ahead

`/zazen/look-ahead` is the other half of the look back (Luc, 2026-12-29), and just as optional. On the plan page the two lead into the list of other goals, as one path. Where the look back has an answer that fits, the look ahead quotes it above the question.

| It asks | Quotes from the look back | Where the answer goes | Borrowed from |
|---|---|---|---|
| Which of your pillars should get more of your energy (up to three), and what would make each a little better? | Nothing, but it names the lowest scores from the life check | Ideas for goals, tagged with the area; shown again while choosing | Ira's wheel; Lisa |
| At the end of the year, what one thing are you proudest of? | Proudest of last year | An idea for a goal | Lisa |
| What have you been putting off? | | An idea for a goal | Lisa |
| What will you say no to, to make room? | What they are leaving behind | Shown while choosing goals | Lisa; Sandeep on what not to fund |
| What could knock the year off course, and what will you do then? | The hardest part, and what they learned | Shown when a goal asks what will get in the way | Lisa, Sandeep |
| If the year were a movie, what would you want it to be called? | Last year's title | Above the plan | Lisa |

It starts with a two-minute read at `/zazen/look-ahead/pillars` (Luc, 2026-12-29), because people plan around the parts of life they already think about. The read describes ten parts, each with something to notice. Then people choose their pillars, the parts that matter to them, and can add their own. The life check scores only those. A pillar is not a goal: the focus on up to three comes after, as the first question.

The ten parts are our own list and words. It keeps the eight areas the life check had and adds two, Community and Meaning. What it was checked against:

| Source | What it lists | What we took |
|---|---|---|
| [The wheel of life at Minimalism.co](https://minimalism.co/articles/wheel-of-life), found by Luc | Career, financial, spiritual, physical, intellectual, family, social. Readers may replace any of them | Choosing your own, and Meaning, which our list lacked. Not taken: a goal for every area, and scoring again over time, because phase one doesn't track |
| [Personal Wellbeing Index](https://novopsych.com/assessments/well-being/personal-wellbeing-index-adult-5-pwi-a/), a survey used in wellbeing research | Standard of living, health, achieving in life, relationships, safety, community, future security. Spirituality or religion is optional | Community, and the point that no list is official |

The wheel is usually credited to Paul J. Meyer in the 1960s, but we found no primary source, so the page doesn't say so. Nothing we read shows that scoring parts of life leads to better goals.

Why it is short, and why it asks about obstacles: Lisa's own warning is that a year plan can be a way to put things off, and picturing a good future without what stands in the way seems to lower the energy to act (Kappes and Oettingen 2011, read in summary only). Putting the obstacle and an if-then answer next to the wish had a small to medium effect across 21 studies, 0.34 on average ([Wang 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8149892)). Nobody has tested these six questions.

## After planning

The site is done once the plan is on paper (Luc, 2026-12-28). Nothing below needs it.

| When | What happens | Borrowed from |
|---|---|---|
| Each session | A dot on the daily card or in a notebook, sized by how far it got. `/zazen/notebook` shows how to set up a page. | Luc, Sandeep |
| After the first few dots or stamps | The first check-in, alone or with friends: how hard does it feel? Too hard, write a smaller habit. Too easy, add a little. | Luc |
| A milestone reached | A stamp on the stamp card, from a friend, or from the person if they plan alone. A full card earns a celebration. | Luc; [group-rewards.md](group-rewards.md) |
| Two empty weeks in a row | Write a smaller habit. `/zazen/change` helps if wanted: it asks what gets in the way (no time, low energy, no cue, environment, too big, unclear, lost the why, life event) and offers a fix. | Sandeep, Ira |

The weekly, monthly, quarterly and half-year check-ins from the videos were built on 2026-12-23 and removed on 2026-12-28, because they needed people to keep coming back.

## Why these rules (and the numbers behind them)

- **Never miss twice.** Missing once is noise; missing twice starts a new habit you didn't want. Both Sandeep and Ira lean on it (Ira credits James Clear's *Atomic Habits*). It is why every habit carries a minimum version.
- **One habit a month for about 30 days.** Habit formation varies a lot between people (Sandeep cites an average around two months with a wide spread), so the month is a checkpoint, not a deadline.
- **Fresh starts help.** Ira cites Wharton research on fresh-start dates.

## The group layer (not built yet)

The IDEADUMP's community activity: people plan in person together, agree that their goals are equivalent in effort, share milestones, and the group rewards the member at the next meetup. Luc flagged the group behavior and reward part as needing research. The first pass on rewards is in [group-rewards.md](group-rewards.md). The rest is milestone M3 in [backlog.md](backlog.md), and its output will be `group-design.md` in this folder.
