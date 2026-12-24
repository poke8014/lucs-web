# Zazen - the method

The content spine of the app: what each part of the flow asks, which technique it borrows, and where the technique came from. Written in our own words. The three source videos are linked below; their transcripts stay local in `research/` (gitignored).

## Sources

| Short name | Video | What it contributes |
|---|---|---|
| Sandeep | [18 Minutes To Plan Your Entire 2027](https://www.youtube.com/watch?v=pHnTFbcfPTg) (Sandeep Swadia, 2026) | Five time horizons (year, quarter, month, week, day); goal cards; difficulty sorting; fund only 3 to 5 goals; the quarterly pre-mortem with if-then rules; one 30-day habit a month; earn-it rewards and making a habit enjoyable; the Sunday review; never miss twice; a worst-day version planned in advance |
| Ira | [I Achieved 22 Goals In a Year](https://www.youtube.com/watch?v=RZlEVwMW1zY) (life by ira, 2026) | The Wheel of Life; focusing on 2 or 3 areas; writing the end result as a feeling; shrinking to 90 days; a weekly process of only controllable actions; the 80% confidence check; a minimum version; the 6-month re-rating with keep, shrink or swap |
| Lefie | [Better than a vision board!](https://www.youtube.com/watch?v=3mVpSqBpvBA) (Lefie, 2021) | A private, portable index-card deck reviewed daily; values that stay while goal cards rotate; why cards; the ideal future self; proof cards for things already achieved; daily cards |

## The flow

The wizard has four chapters plus a summary. Steps in **Why** and **Build** repeat for each funded goal.

| Chapter | Step | What it asks | Borrowed from |
|---|---|---|---|
| Gather | Life check (optional) | Rate each area of life 1 to 10, on gut feel. The lopsided shape shows where the year's energy might go. | Ira |
| Gather | Goals | Write every goal down, no filtering yet. The lowest-rated areas are offered as prompts. | Ira, Sandeep |
| Choose | Difficulty | Easy (nothing has to change), hard (something has to change) or out of reach (depends on others or needs more than a year). Easy goals get stretched until they force one change. Out-of-reach goals become a moonshot, and the step asks for the first milestone that could land this year. | Sandeep |
| Choose | Synergy | For each goal: which other goals would it make easier? Goals that feed each other show up as clusters, and two goals that are really one push can be merged. | Ira (life areas are connected) |
| Choose | Prioritize | Fund 3 to 5 goals, the way a board funds only its top priorities. The rest are parked, not deleted, and can be swapped in at a check-in. Shows how many life areas the funded set touches. | Sandeep, Ira |
| Why | Why | Why does this matter, then why does *that* matter, up to three levels, to get from the means to the meaning. How you hope to feel. The finish line described in the present tense. | Sandeep, Ira |
| Why | Future self | Picture the person who already lives this goal: what they do, and how they treat the things you already do. Captured as "I'm someone who..." statements. Once for the whole deck: values, an optional mission line, and proof (things you once doubted you could do, and did). | Lefie |
| Build | 90-day target | A measurable target about 90 days out, plus milestones for the rest of the year. | Ira, Sandeep |
| Build | Weekly habits | Only actions fully in your control: what, how much, how many times a week, the cue, a way to make it enjoyable, a reward to earn. Then the 80% check: looking at your calendar, budget and energy, how sure are you? Below 80%, the step offers smaller versions and rescales the target to match. | Ira, Sandeep |
| Build | Worst day | For each habit, the smallest version that still counts on a terrible day, decided now while rested. | Sandeep, Ira |
| Build | Pre-mortem | Imagine the target date has passed and the goal fell apart. List why. Each reason gets an if-then rule. The biggest risk becomes this month's focus habit, practiced for 30 days. | Sandeep |
| | Summary | The whole plan, the parked shelf, the check-in schedule as a calendar file, and a backup export. | |

## After planning

| Rhythm | What happens | Borrowed from |
|---|---|---|
| Daily | The dashboard shows this week's habits with one-tap ticks (full or minimum). If a daily habit was missed yesterday, it says today is the day that counts and the minimum version is fine. The deck holds the cards to reread. | Sandeep, Lefie |
| Weekly | A short review: what did I commit to, what did I miss twice, what needs to change. Habits that keep missing get a friction question (no time, low energy, no cue, environment, too big, unclear, lost the why, life event) and a matching fix. Habits that were easy three weeks running get a bigger version. Long-horizon goals get a reminder that results lag effort. | Sandeep, Ira |
| Monthly | The focus habit: keep, adjust or replace. Then pick next month's focus from the pre-mortem risks. | Sandeep |
| Quarterly | Score the 90-day target, set the next one, run a fresh pre-mortem. | Sandeep, Ira |
| Half-year | Re-rate the life areas against the baseline: what grew, what dropped, is the focus still right. Each goal gets keep, shrink or swap. | Ira |

## Why these rules (and the numbers behind them)

- **80% confidence before committing.** Ira borrows this from a learning study (a "best when you succeed about 85% of the time" result) and rounds down for real life. The app uses 80 as its line and treats 100% for three straight easy weeks as a sign the step is too small. Tunable in `src/app/zazen/lib/rules.ts`.
- **Never miss twice.** Missing once is noise; missing twice starts a new habit you didn't want. Both Sandeep and Ira lean on it (Ira credits James Clear's *Atomic Habits*). It is why every habit carries a minimum version.
- **One habit a month for about 30 days.** Habit formation varies a lot between people (Sandeep cites an average around two months with a wide spread), so the month is a checkpoint, not a deadline.
- **Fresh starts help.** Ira cites Wharton research on fresh-start dates. The new year, a new month and a new quarter are all built into the rhythm.

## The group layer (not built yet)

The IDEADUMP's community activity: people plan in person together, agree that their goals are equivalent in effort, share milestones, and the group rewards the member at the next meetup. Luc flagged the group behavior and reward part as needing research. That research is milestone M3 in [backlog.md](backlog.md), and its output will be `group-design.md` in this folder.
