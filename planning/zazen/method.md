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

## The flow

While setting up a goal, each card asks one question, and a follow-up appears only when the answer leaves something out (Luc, 2026-12-26). The table lists everything a step can ask.

Setting up a goal has three parts, and the app names the one someone is in (Luc, 2026-12-28): **Your goal**, **Break it down** and **Look ahead**. The first time through covers one goal only. The **Whole plan** steps wait on the summary until that goal is set up (Luc, 2026-12-25), and a separate **Paper** run covers the handwritten cards and the group (Luc, 2026-12-26). After the first goal, the three parts repeat for each funded goal, one whole goal at a time, starting from Why.

How hard a goal is isn't asked. The answer didn't help anyone break it down, and nobody knows before trying (Luc, 2026-12-28). It comes up at the first check-in on paper, below.

| Part | Step | What it asks | Borrowed from |
|---|---|---|---|
| Your goal | First goal | One thing the person wants to make happen, before anything else is asked. | UX case studies: start from the need that brought someone in |
| Your goal | Why | Why does this matter, then why does *that* matter, up to three levels, to get from the means to the meaning. | Sandeep, Ira |
| Break it down | 90-day target | Where the goal will be about 90 days out. A number if the goal has one, otherwise something to show a friend. The full form also has milestones for the rest of the year. | Ira, Sandeep, Luc |
| Break it down | Weekly steps | One to three steps, each SMART: specific, measurable, achievable, relevant to the target, and time-bound by it. How many times a week is picked right under each. Then when and where, and the 80% check: looking at your calendar, budget and energy, how sure are you? Below 80%, the step offers smaller versions and rescales the target to match. The full form also asks how much, a way to make it enjoyable and a reward to earn. | Luc, Ira, Sandeep |
| Look ahead | Worst day | For each step, the smallest version that still counts on a terrible day, decided now while rested. | Sandeep, Ira |
| Look ahead | Pre-mortem | Imagine the target date has passed and the goal fell apart. List why. Each reason gets an if-then rule. The biggest risk becomes this month's focus habit, practiced for 30 days. | Sandeep |
| Look ahead | Once it is done | What is different, how it feels, and who the person has become by then, captured as "I'm someone who..." statements. Values, an optional mission line and proof (things you once doubted you could do, and did) are asked on the deck page, not here. | Lefie, Sandeep, Ira |
| Whole plan | Life check (optional) | Rate each area of life 1 to 10, on gut feel. The lopsided shape shows where the year's energy might go. | Ira |
| Whole plan | Goals | Write every goal down, no filtering yet. The lowest-rated areas are offered as prompts. | Ira, Sandeep |
| Whole plan | Synergy | For each goal: which other goals would it make easier? Goals that feed each other show up as clusters, and two goals that are really one push can be merged. | Ira (life areas are connected) |
| Whole plan | Prioritize | Fund 3 to 5 goals, the way a board funds only its top priorities. The rest are parked, not deleted, and can be swapped in any time. Shows how many life areas the funded set touches. | Sandeep, Ira |
| Paper | Stamp card | Which one-off steps earn a stamp. Unnamed spots go to weeks the habits were kept. How to celebrate ten stamps. | Luc; [group-rewards.md](group-rewards.md) |
| Paper | Write the cards | Copy the goal onto paper cards by hand, and how to use them after. | Luc, Lefie |
| | Summary | The whole plan, the parked shelf, and a backup export. | |

The look back at `/zazen/look-back` is optional and also waits until the first goal is set up. It suggests going through the calendar and camera roll, then asks what the person is proudest of and who helped, what was hardest and what got them through, what they learned about themselves, what they are leaving behind, and what the year would be called as a movie. Adapted from a year-planning post by Lisa (li.gorbunova on Instagram).

## After planning

The site is done once the plan is on paper (Luc, 2026-12-28). Nothing below needs it.

| When | What happens | Borrowed from |
|---|---|---|
| Each session | A dot on the habit card or in a notebook, sized by how far it got. `/zazen/notebook` shows how to set up a page. | Luc, Sandeep |
| After the first few dots or stamps | The first check-in, alone or with friends: how hard does it feel? Too hard, write a smaller habit. Too easy, add a little. | Luc |
| A step done or a week kept | A stamp on the card, from the person or a friend. Ten earn a celebration. | Luc; [group-rewards.md](group-rewards.md) |
| Two empty weeks in a row | Write a smaller habit. `/zazen/change` helps if wanted: it asks what gets in the way (no time, low energy, no cue, environment, too big, unclear, lost the why, life event) and offers a fix. | Sandeep, Ira |

The weekly, monthly, quarterly and half-year check-ins from the videos were built on 2026-12-23 and removed on 2026-12-28, because they needed people to keep coming back.

## Why these rules (and the numbers behind them)

- **80% confidence before committing.** Ira borrows this from a learning study (a "best when you succeed about 85% of the time" result) and rounds down for real life. The app uses 80 as its line. Tunable in `src/app/zazen/lib/rules.ts`.
- **Never miss twice.** Missing once is noise; missing twice starts a new habit you didn't want. Both Sandeep and Ira lean on it (Ira credits James Clear's *Atomic Habits*). It is why every habit carries a minimum version.
- **One habit a month for about 30 days.** Habit formation varies a lot between people (Sandeep cites an average around two months with a wide spread), so the month is a checkpoint, not a deadline.
- **Fresh starts help.** Ira cites Wharton research on fresh-start dates.

## The group layer (not built yet)

The IDEADUMP's community activity: people plan in person together, agree that their goals are equivalent in effort, share milestones, and the group rewards the member at the next meetup. Luc flagged the group behavior and reward part as needing research. The first pass on rewards is in [group-rewards.md](group-rewards.md). The rest is milestone M3 in [backlog.md](backlog.md), and its output will be `group-design.md` in this folder.
