# Architect's Handoff

The judgment layer for any agent working in this repo: the *why* behind the rules the other docs state. Read it before your first edit. Where to go for a given task is in [AGENTS.md](../AGENTS.md); project status lives in each project's backlog, not here. Where this file and a newer dated doc disagree, trust the newer one and fix this file.

The recurring workflows in [.claude/skills/](../.claude/skills/) encode the failure modes below. Use them.

## Invariants — do not break these

1. **`main` is always shippable.** Vercel auto-deploys it. Every task gets a fresh branch off `main`; no direct commits ([ops/CONTEXT.md](CONTEXT.md)).
2. **`vault/raw/` is immutable.** Read, never write — not even typo fixes. It's the evidence tier; wiki pages cite into it.
3. **Plant-page frontmatter is the canonical schema.** `src/data/plants.json` is *derived* (`node ops/build-plant-data.mjs`) and the future Supabase tables will be derived the same way. Never hand-edit `plants.json`; regenerate it whenever plant frontmatter changes — **one command, no post-steps** (since 2026-07-06). Historical: the cleanup-plan removal fields used to be a post-build overlay from four Python appliers, and a bare build run silently wiped them; that data now lives in each weed page's `removal:` frontmatter block (schema in vault/CLAUDE.md) and the appliers are deleted. If you see applier references in older docs/log entries, they're historical record, not instructions.
4. **No preemptive taxonomy.** Vault folders and region/concept pages appear when a source justifies them, never "for later."
5. **Scraped prose is input, not content.** Bulk-scraped editorial text (e.g. Calscape's Wikipedia-derived "About") stays in gitignored `.firecrawl/` scratch; wiki pages get hand-authored re-expressions. Photos are two-tier: research (rights unclear, wiki-only) vs display (permissive license + attribution, app-facing).
6. **Firecrawl credits are money.** Estimate request count, prefer structured exports over page scrapes, confirm with Luc above ~20 requests (**sunshower-scrape** skill).
7. **Luc's personal yard notes never enter `vault/`.** They're future blog material.
8. **v1 is CA-only, data is South Bay-scoped.** Resist "for other states later" data-model decisions and statewide ingest completionism ("RPRP scoping").
9. **Nothing machine-readable about location ever persists (bed planner 2026-07-07; satellite underlay 2026-07-11).** The planner's address path and sun simulation never store an address, lat/lng, parcel id, or tile coords — nothing machine-readable about location ever persists. Raster imagery the user explicitly chose to keep (path-2 uploads, kept satellite photos) is allowed, geo-metadata stripped — pixels and an attribution string only. Saved `GardenPlan`s otherwise carry de-identified feet-space geometry; solar math stays on the fixed regional latitude constant (South Bay v1). Don't "improve" sun accuracy by persisting user coordinates. The privacy contract is a hard requirement; full detail in [planning/sunshower/specs/bed-planner.md](../planning/sunshower/specs/bed-planner.md) and [planning/sunshower/specs/satellite-underlay.md](../planning/sunshower/specs/satellite-underlay.md).

## Decisions and why

| Decision | Why | Detail |
|---|---|---|
| Weed scope = *all* plants a gardener wants out, not just Cal-IPC invasives | The average gardener doesn't sort by invasive-rated vs not; the tool must meet them where they are (2026-05-14) | backlog → *Common weed ingest* |
| Tone: friendly-to-natives, not aggressive-to-weeds | The classification (invasive / common weed / native) is the lever; a harmless weed must not carry Cal-IPC-High urgency language | [planning/sunshower/CONTEXT.md](../planning/sunshower/CONTEXT.md) |
| "Right plant, right place" read *ecologically* | Native plants supporting co-evolved native pollinators — not just horticultural fit. This is the project thesis | [vault/concepts/right-plant-right-place.md](../vault/concepts/right-plant-right-place.md) |
| Dataset sources get one meta-page, not per-record summaries | 150 per-record source pages would be noise; the meta-page carries methodology + scoring vocab once | [vault/CLAUDE.md](../vault/CLAUDE.md) → file naming |
| `native:` / `invasive:` as parallel frontmatter blocks, flat fields as coarse convenience | The Phase-2 selector queries the structured block; flat `sun`/`water` stay simple for casual filtering. Approved by Luc 2026-05-17 | [vault/CLAUDE.md](../vault/CLAUDE.md) schema; [vault/sources/calscape.md](../vault/sources/calscape.md) |
| Cultivars: `native.is_cultivar` flag, species page canonical | Cultivars often have reduced pollinator value; they must be distinguishable without page-count explosion | [vault/sources/calscape.md](../vault/sources/calscape.md) |
| Stub-first programmatic pages, then enrichment passes | 150 consistent stubs from one export beat 150 hand-written pages; enrichment upgrades stub→draft in bulk | vault/log.md 2026-05-17 entries |
| Disturbed-soil weeds are a *pattern*, not 6 separate facts | Knotweed, puncturevine, Russian thistle etc. signal compaction/disturbance; the upstream fix is structural, not herbicide. Queued as a future concepts page | backlog → *Common weed ingest* 🧊 |
| Scripts: committed pipelines in `vault/scripts/`, scratch in `.firecrawl/` | Pipelines must be re-runnable by successors; raw scrape output and job files must never bloat the repo | **sunshower-scrape** skill |
| Site profile: versioned localStorage (`sunshower.siteProfile.v1`), no auth dependency | The walkthrough must work before Supabase exists; `version` gates migrations and the shape maps 1:1 to a future `site_profiles` table (2026-07-04) | [planning/sunshower/specs/site-inventory.md](../planning/sunshower/specs/site-inventory.md) |
| Unit tests via vitest (`npm test`), colocated `*.test.ts`, in CI | First test runner in the repo (2026-07-04); pure-logic modules (profile helpers) get tests, UI verification stays manual for now | `src/app/sunshower/site-inventory/site-inventory.test.ts` |
| Tang Therapeutics booking is Cal.com, not Calendly | Calendly would not sync with Apple Calendar (2026-11-28). Event slugs, durations, hours and notice periods live in Cal.com; changing them there can break the embed or make the page text wrong | `src/app/tangtherapeutics/sessions.ts` + `page.tsx` |
| Zazen suggestions are guided rules, not an LLM | Goals, whys and identity statements are personal; deterministic rules (follow-up questions, shrink/grow/swap) keep them on the device and cost nothing per use. Luc, 2026-12-23 | `src/app/zazen/lib/rules.ts`; [planning/zazen/CONTEXT.md](../planning/zazen/CONTEXT.md) |
| Zazen plans, it doesn't track (phase one) | Nobody should have to return to the site to benefit. No ticks, check-ins or reminders; dots are drawn in a notebook. Anything between people on the site is phase two. Luc, 2026-12-28 | [planning/zazen/CONTEXT.md](../planning/zazen/CONTEXT.md) |
| Zazen is local-first; Supabase arrives with groups | The solo planner must be usable before any backend exists (same call as Sunshower's site profile). The `zazen.plan.v1` shape maps onto future tables; accounts come with the group milestone (M4). Luc, 2026-12-23 | [planning/zazen/backlog.md](../planning/zazen/backlog.md) |

## Gotchas that bit us

- **The Calscape enrichment applier doesn't exist yet.** `vault/scripts/scrape_calscape_enrichment.py` (scrape + parse, ~283 credits budgeted, pilot before `--all`) emits `_extracted.json`; the *applier* stage it feeds, and the hand-authored `_prose.json` it consumes, are **not written yet**. Don't go hunting for them. The 150 natives' region cross-link and the removal of the stale `# PROPOSED schema block` comment ride the same regeneration. Tracked in the Sunshower backlog under *Native plant ingest*.
- **Pilot runs don't catch everything.** The Calscape `--all` rollout hit a lone-`.` float-parse crash at ~130/150 and an unmapped `Fern` plant type *after* a clean 6-taxon pilot. Keep pipelines resumable so a mid-run abort costs nothing.
- **`vault/index.md`'s natives catalog is regenerated programmatically** by `build_calscape_plant_pages.py` — don't hand-sync those sections; re-run the script.
- **Backgrounded jobs:** one layer only, harness-tracked. Nesting `nohup`/`&` inside a backgrounded call orphans the process, and its gitignored scratch dies with the sandbox.
- **`lint_vault.py` exits non-zero on hard defects** — safe to wire into CI later; don't "fix" that behavior.
- **Schema enums are closed.** `plant_type` has no `fern` — Calscape's `Fern` maps to `perennial` with the truth kept in `native.plant_type_raw`. Extend enums deliberately (schema doc + build script + lint), not ad hoc.
- **Known lint debt is tracked, not news:** ~285 plant graph-orphans + `regions: []` on the 150 natives (see **vault-lint** skill baseline). Report deltas.
- **The removal-overlay regen chain is gone (2026-07-06).** The 61 cleanup-plan removal records used to be injected by four post-build Python appliers, and a bare `build-plant-data.mjs` run wiped them. They were migrated into `removal:` frontmatter blocks the same week the footgun was found (migration verified byte-identical against the applied overlay); `lint_vault.py` §6 now validates block shape. One build command is the whole regen.
