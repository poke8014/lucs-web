# Sunshower - project home

Status: active build. Current state, in-flight and next work: the **Current state** paragraph of [the backlog](backlog.md).

## Footprint

| What | Where |
|---|---|
| Pages | [src/app/sunshower/](../../src/app/sunshower/): hub + cleanup-plan, site-inventory, plant-selector, bed-planner, care (route list in [src/CONTEXT.md](../../src/CONTEXT.md)) |
| Plant data the app reads | `src/data/plants.json`, derived by [ops/build-plant-data.mjs](../../ops/build-plant-data.mjs) from vault plant frontmatter; never hand-edited |
| Knowledge base | [vault/](../../vault/): schema and workflows in [vault/CLAUDE.md](../../vault/CLAUDE.md) |
| Scrape and build pipelines | [vault/scripts/](../../vault/scripts/); scratch in `.firecrawl/` (gitignored) |
| Plans | this folder: [backlog.md](backlog.md), [backlog-archive.md](backlog-archive.md), build specs in [specs/](specs/); full list in [CLAUDE.md](CLAUDE.md) |
| Workflows | skills [vault-ingest](../../.claude/skills/vault-ingest/SKILL.md), [vault-lint](../../.claude/skills/vault-lint/SKILL.md), [sunshower-scrape](../../.claude/skills/sunshower-scrape/SKILL.md) |
| Outside services | Firecrawl (scrapes, paid credits), iNaturalist (CC display photos), Mapbox (optional satellite tiles; keyless USGS NAIP fallback) |
| Env vars | `FIRECRAWL_API_KEY`, `NEXT_PUBLIC_MAPBOX_TOKEN` in [.env.example](../../.env.example) |
| Rules | [CLAUDE.md](CLAUDE.md) (this project) + [ops/HANDOFF.md](../../ops/HANDOFF.md) invariants 2-9 |

**Check** after any change: the [ship](../../.claude/skills/ship/SKILL.md) skill's checks for what you touched (plant frontmatter means regenerating `plants.json`; vault content means `lint_vault.py`), then close out the backlog item.

## What we are building

Sunshower is a guide-and-tool for new gardeners to plan, prepare, plant, and maintain a native California pollinator garden. Audience: **any starting yard state** (overgrown weedy lot, bare dirt, existing-but-tired garden) and **any experience level** (first-time gardeners through experienced ones new to natives). The thesis is "right plant, right place" interpreted ecologically — native plants supporting the native pollinators that co-evolved with them ([vault/concepts/right-plant-right-place.md](../../vault/concepts/right-plant-right-place.md)).

**User-zero:** Luc, gardening on his own yard in the San Jose foothills (Santa Clara County, near the Santa Cruz Mountains). The wiki and the app must immediately help his real journey, with other users joining in as the knowledge base grows.

**Scope (v1):** Native pollinator garden only. Fruits, vegetables, pest/disease ID, watering trackers, and community features come later.

## What good looks like

A successful Sunshower experience:

- A user lands on `/sunshower` and **sees the journey** — a literal trail (stepping stones / waypoint markers) across Cleanup → Selection → Planning → Care, all inside one persistent three.js scene.
- They can **traverse linearly** (the obvious flow for first-timers) **or jump straight to a step** (advanced users skipping ahead).
- The reference experience is [persepolis.getty.edu](https://persepolis.getty.edu/) — single-canvas, scroll-driven WebGL with a chapter overlay for direct jumps. See [REFERENCES.md](REFERENCES.md) for the full breakdown.
- Each phase reads as **content-rich and trustworthy**, sourced from authoritative CA-native references (Cal-IPC, Calscape, UC ANR, WRIC), with citations back to wiki pages.
- Recommendations are **regional, not generic** — Bay Area zone 9b should not get the same advice as Sacramento Valley.

## Phases (one-line summary)

The app is organized around the sequence a gardener actually moves through, not by feature taxonomy. Detailed phase content lives in [phases.md](phases.md).

| Phase | Goal |
|---|---|
| **1. Cleanup & prep** | Identify what's in the yard, decide keep/remove, prep beds for planting. |
| **2. Plant selection & sourcing** | Choose natives for the user's site; find them at nurseries. |
| **3. Garden planning tools** | Lay out beds, place plants, design for bloom succession. |
| **4. Ongoing care** | Seasonal calendar, lifecycle care, alerts. |

Where each phase stands: the milestone table in the [backlog → Roadmap](backlog.md).

Phases overlap in research and content — but the **content order and UX entry point** mirror this sequence.

**Per-section, not whole-yard (direction set 2026-07-03):** the phase sequence applies to a *section* of the yard, not the yard as a whole. A user who can't tackle everything at once runs Cleanup → Selection → Planning → Care per section, and different sections can sit at different phases simultaneously. See [direction.md → Direction set 2026-07-03](direction.md#direction-set-2026-07-03--density-sectioning-saved-plans).

## Tech stack (one-line summary)

Next.js (App Router) + Tailwind + Vercel; Obsidian-managed markdown vault (`vault/`) feeds Supabase (Postgres) on build; three.js + react-three-fiber drives the `/sunshower` scene with a persistent canvas at the route layout. Detail in [tech-stack.md](tech-stack.md).

## What to avoid

- **Generic gardening advice that fails for CA natives.** "Amend with compost" and "1 inch of water per week" are dangerously wrong for drought-adapted natives. Default to CA-native sources over generic horticulture sources.
- **Coarse regionalization.** "California native" is a 12-ecoregion oversimplification. Surface ecoregion-level when the data supports it (Central West, Sierra Nevada foothills, etc.).
- **Forcing finalized layouts.** Phase 3's UX should encourage iteration — "5 to 20 bubble drawings" not "one committed layout" ([vault/concepts/bubble-drawing.md](../../vault/concepts/bubble-drawing.md)).
- **Locking the journey to one direction.** Some users land mid-flow. Always provide a jump-to-step affordance alongside linear traversal — the Persepolis chapter overlay is the model.
- **Pre-creating empty taxonomy in `vault/`** — folders appear as sources justify them, not preemptively.
- **Pre-emptive multi-state generalization.** v1 is CA-only; resist data-model decisions made "for other states later." Detail in [tech-stack.md](tech-stack.md).
- **Personal yard observations in `vault/`** — those are future blog content. Luc's user-zero notes go elsewhere.

## Related documents

Every document in this folder is listed once, in [CLAUDE.md → Documents in this folder](CLAUDE.md#documents-in-this-folder).

---

*Last updated: 2026-12-18 (dated direction moved to [direction.md](direction.md))*
