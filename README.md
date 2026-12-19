# Luc's Web

Personal site at lucttang.dev: a landing page plus side projects, each a section of one Next.js app.

| Project | Route | What it is |
|---|---|---|
| Landing | `/` | About me + index of projects |
| Tang Therapeutics | `/tangtherapeutics` | Mobile massage: services, pricing, Cal.com booking |
| Sunshower | `/sunshower` | Native California pollinator garden planner, in progress |

Full route list: [src/CONTEXT.md](src/CONTEXT.md).

## Tech stack

- **Framework**: Next.js 16 (App Router) + TypeScript
- **Styling**: Tailwind CSS 4
- **3D**: three.js via react-three-fiber (Sunshower scene)
- **Tests**: vitest
- **Hosting**: Vercel, auto-deploys from `main`
- **CI**: GitHub Actions (lint, typecheck, tests, doc link check)

## Getting started

```bash
npm install
cp .env.example .env   # fill in only the keys you need; see comments in the file
npm run dev            # http://localhost:3000
```

## Working in this repo

Agents and contributors start at [AGENTS.md](AGENTS.md): it routes by project and by task.
