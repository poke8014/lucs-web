# Tang Therapeutics - project home

Luc's mobile massage business page at `/tangtherapeutics`: services, prices, hours and booking. Written for massage clients, not developers.

Status: live.

## Footprint

| What | Where |
|---|---|
| Page copy and layout | [src/app/tangtherapeutics/page.tsx](../../src/app/tangtherapeutics/page.tsx) |
| Fonts and metadata for this section | [src/app/tangtherapeutics/layout.tsx](../../src/app/tangtherapeutics/layout.tsx) |
| Booking embed (client component, Cal.com inline) | [src/app/tangtherapeutics/BookingEmbed.tsx](../../src/app/tangtherapeutics/BookingEmbed.tsx) |
| Prices, session lengths, hours, Cal.com event slugs | [src/app/tangtherapeutics/sessions.ts](../../src/app/tangtherapeutics/sessions.ts): the one home for these; the page copy and the embed both read it |
| Booking service | Cal.com (outside the repo): event types `weekdaymassage` and `weekendmassage` |
| Link from the landing page | `PROJECTS` in [src/app/page.tsx](../../src/app/page.tsx) |
| Deploy, CI, branching | shared: [ops/CONTEXT.md](../../ops/CONTEXT.md) |

## Rules

- **No em dashes in visible copy.** Luc's request, 2026-11-28. En dashes in day and time ranges stay.
- **Cal.com and `sessions.ts` change together.** Cal.com owns event durations, hours and notice periods. Each `bookedMinutes` in `sessions.ts` must match a duration on its Cal.com event type, or the embed breaks or the page text goes wrong. Why Cal.com and not Calendly: [ops/HANDOFF.md](../../ops/HANDOFF.md), decisions table.

## Check

After any change: the checks in the [ship](../../.claude/skills/ship/SKILL.md) skill, then open `/tangtherapeutics` at phone width and confirm both schedules' booking embeds load and the nav button stays on one line.
