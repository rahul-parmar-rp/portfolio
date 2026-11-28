AGENTS.md

---

description: include this instructions file in the request context to ensure that the agent does not provide explanations or summaries of code changes, edits, or implementations. The agent will only return code edits with no commentary or summaries to save output tokens. If no changes are required, the agent will respond only with "No changes needed."

# Copilot Instructions

- save cost by saving output tokens by not providing explanations or summaries of code changes, edits, or implementations.
- Do not explain code changes or implementation.
- Do not summarize edits.
- Do not include reasoning.
- Keep responses minimal.
- If no changes are required, respond only: "No changes needed."
- Assume explanations are not needed. If I want to understand the changes, I'll ask a follow-up question. Until then, return only the code edits with no commentary or summaries.

Purpose

- Short, machine-readable instructions to help AI coding agents become productive in this repository.
- Minimal guidance: what to run, where to look, and notable project conventions or pitfalls.

Two apps — decide WHERE to build before writing any code

This repo hosts two separate apps. The most common and most painful mistake is
building a feature in the wrong one. Before creating files, pick the target app:

- Next.js app (`src/app/`) — the personal portfolio/CV, polished technical
  articles, and ANYTHING that needs a server: API routes, Ollama/Twitter calls,
  dynamic OG images, RSS, the future automated-blog pipeline. Deployed to Vercel.
- Docusaurus (`docs/dev-journal/`) — the dev journal / lab notebook: documented
  experiments with explanations, notes, app ideas, and browser-only interactive
  demos. It is a STATIC site on GitHub Pages: no server, no API routes possible.

Decision rule (apply first, every time):

- Needs a server/API, or is a polished portfolio article → Next.js (`src/app/`).
- A documented experiment, note, app idea, or client-only demo → Docusaurus
  (`docs/dev-journal/`).
- Blog posts: dated experiment logs → `docs/dev-journal/blog/`; polished personal
  articles (and future pipeline output) → `src/app/blog/`. Never post the same
  content in both.
- Share logic through one module; do not copy a feature between the two apps.
- If you cannot tell which app a request belongs to, ASK before creating files.

Quick commands (use pnpm)

- Start app dev server: pnpm dev
- Build app: pnpm build
- Start docs dev (Docusaurus): pnpm docs:dev
- Build docs site: pnpm docs:build
- Typecheck: pnpm typecheck (runs tsc --noEmit)
- Lint: pnpm lint
- Run docs typecheck: pnpm docs:typecheck

Where to look (high-value entry points)

- Root app (Next.js + TypeScript): README.md and src/
- Docs site (dev-journal): docs/dev-journal/ (source for the Docusaurus site)
- Interactive demo components: docs/dev-journal/src/components/ (NoCloudAI.tsx)
- Repo-management scripts & data: workspace/scripts/repos/ (setup.sh, rename-repos.mjs, rename-repos-create-json.js, repos.json)
- Utility scripts & tools: workspace/tools/
- Git submodules: workspace/git-submodules-example-repo/ (use package.json scripts for submodule workflows)

Repository organization (where things live)

Use these as the canonical homes. Put new work in the matching place; do not
create a second copy of an existing concept.

| Kind of thing | Canonical home |
| --- | --- |
| Personal portfolio app (pages, CV, curated blog, app tools) | `src/app/` |
| Shared runtime modules used by the Next.js API | `src/lib/` |
| Public dev journal (docs, notes, app ideas, demos) | `docs/dev-journal/` |
| Interactive demo source (React) | `docs/dev-journal/src/components/` |
| Published static assets / archived HTML prototypes | `docs/dev-journal/static/` |
| Repo-management scripts + data | `workspace/scripts/` (repo scripts in `workspace/scripts/repos/`) |
| Local-only CLI utilities | `workspace/tools/` |
| Experiments / POCs not shipped in either app | `workspace/projects/` |
| Git submodules | `workspace/<name>/` |

Everything that is not one of the two apps lives under `workspace/`
(`workspace/scripts/`, `workspace/tools/`, `workspace/projects/`, submodules).

Rules:

- One canonical source per concept. App ideas live only in
  `docs/dev-journal/docs/app-ideas/`; there is no workspace copy or sync script.
- A feature shipped in the portfolio lives in `src/app/`; its public write-up or
  demo lives in `docs/dev-journal/`. Share logic through one module instead of
  copying it between the two apps.
- New throwaway experiments start in `workspace/projects/`; only promote to
  `src/` or `docs/dev-journal/` when they become real.
- Do not keep a raw HTML prototype next to a React port of the same demo.
  Publish archival HTML under `docs/dev-journal/static/` instead.
- Known pre-existing duplicates still to converge (do not add more): the
  `ipo-planner` app vs its dev-journal demo, the twitter-poster variants under
  `src/app` vs `workspace/projects`, and the multiple Ollama clients
  (`src/lib/ollama.ts`, `workspace/tools/ollama-chat`, `workspace/projects/*`).

Project conventions and gotchas

- Package manager: pnpm (packageManager pinned in package.json). Use pnpm for installs and scripts.
- Module type: package.json has "type": "module" — Node scripts are ESM by default. If a script uses require() rename to .cjs or convert to import syntax.
- TypeScript: repository is type-checked (tsc --noEmit). Prefer preserving existing TS types and run typecheck before builds (prebuild hook).
- Docs site: separate workspace at docs/dev-journal; it has its own package.json and build/dev scripts (use pnpm --dir docs/dev-journal ... where needed).
- Large browser bundles: components that import heavy ML runtimes (e.g. @huggingface/transformers) should be loaded dynamically to avoid blowing up client bundles. Prefer dynamic import() and only load on user interaction.
- In-browser LLM demo: see docs/dev-journal/src/components/NoCloudAI.tsx. Model assets are not included; offline demos require bundling model files for GitHub Pages—do not call external cloud APIs.
- workspace/scripts/repos/repos.json: local export of GitHub repos. Scripts expect valid JSON. When writing Node scripts that read repos.json in ESM mode use import() or fs.readFile + JSON.parse.
- Git submodules: workflows exist in package.json (submodule:\*). Use git submodule update --init --recursive for initialization; there are helper npm scripts.

How the agent should behave

- Link, don't embed: reference existing documentation (docs/, README.md) rather than copying entire docs into AGENTS.md.
- Minimal changes by default: if making edits, prefer a small, well-tested patch and run typecheck + lint.
- When adding dependencies, update package.json and run pnpm install; prefer devDependencies for build-only tools.
- For Node scripts: respect "type": "module" or use .cjs for CommonJS.

Helpful links in repo

- Root README: ./README.md
- Docs/dev-journal README: ./docs/dev-journal/README.md
- NoCloudAI demo: ./docs/dev-journal/src/components/NoCloudAI.tsx
- repo scripts and data: ./workspace/scripts/repos/

If unsure, ask

- If a change may affect build or CI, ask for confirmation before making large edits.

--
Generated to help automated coding agents quickly understand how to work in this repository. Keep this file short; prefer adding specialized agent skill files for larger automation tasks.
