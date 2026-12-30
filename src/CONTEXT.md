# src - application code and the route list

All application code. This file is the one home for the route list and the shared app shell; each project's own rules live in its home file (see the Projects table in [../AGENTS.md](../AGENTS.md)).

## Layout

```
src/
  app/
    layout.tsx, globals.css, favicon.ico   shared shell: <html>, root fonts, root metadata
    page.tsx                               / landing page; PROJECTS lists every project link
    tangtherapeutics/                      Tang Therapeutics (home: planning/tangtherapeutics/)
    sunshower/                             Sunshower (home: planning/sunshower/)
      cleanup-plan/  site-inventory/  plant-selector/  bed-planner/  care/
    zazen/                                 Zazen (home: planning/zazen/)
      lib/  plan/  deck/  check-in/
  data/
    plants.json                            DERIVED by `node ops/build-plant-data.mjs`; never hand-edit
```

Each project is a regular App Router segment with its own `layout.tsx`, which scopes fonts and metadata to that section. There are no route groups.

## Routes

| Route | What it is |
|---|---|
| `/` | Landing page: about Luc + project index |
| `/tangtherapeutics` | Tang Therapeutics massage business |
| `/sunshower` | Sunshower hub: yard-state router into the phases |
| `/sunshower/cleanup-plan` | Phase 1: weed identification and removal planner |
| `/sunshower/site-inventory` | Guided site-inventory walkthrough (bare-dirt entry point) |
| `/sunshower/plant-selector` | M4 per-section native plant selector |
| `/sunshower/bed-planner` | M3 bed planner: base map, paths, sections, placement, sun/shade timelapse |
| `/sunshower/care` | Phase 4 care interstitial (established-yard entry point) |
| `/zazen` | Zazen: start screen, or the deck once there is one |
| `/zazen/plan` | The goal-planning wizard, then the deck of index cards |
| `/zazen/deck` | How the deck works |
| `/zazen/backup` | Save the plan to a file, load one, or start over |
| `/zazen/change` | Change a habit that stopped fitting |
| `/zazen/notebook` | How to track with dots in a notebook |
| `/zazen/look-back` | Questions about the year behind |
| `/zazen/look-ahead` | Questions about the year ahead, after `/pillars`, `/ideal-self` and `/life-check` |
| `/zazen/hard-moments` | Flash cards for the thoughts that stop people |
| `/zazen/about` | What zazen is, and what the planner borrows |

## Tests and scripts

Unit tests are vitest, colocated as `*.test.ts` beside the code they cover. The npm scripts (dev, build, lint, typecheck, test) are in [../package.json](../package.json); which ones to run before merging is in the [ship](../.claude/skills/ship/SKILL.md) skill.
