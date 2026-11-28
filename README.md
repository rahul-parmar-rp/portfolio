# Portfolio Hub

[![Build Status](https://github.com/rahul-parmar-rp/portfolio/actions/workflows/build.yml/badge.svg)](https://github.com/rahul-parmar-rp/portfolio/actions/workflows/build.yml)

A single repository that acts as a **hub** for a personal portfolio, a public
dev journal, and the scripts/experiments that support them.

This README is the one central document for the whole repo. It replaces the
earlier scattered `PLAN.md`, `CLEANUP.md`, and `PROJECT_PORTFOLIO_DECISION.md`.

---

## What's inside

| Surface             | Location                                 | Purpose                                                                                     |
| ------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------- |
| **Next.js app**     | `src/` (root `package.json`)             | Personal portfolio, CV, curated blog posts, and interactive tools (`/twitter-poster`, `/ipo-planner`). |
| **Docusaurus site** | `docs/dev-journal/` (own `package.json`) | Public dev journal: knowledge base, app ideas, and interactive demos. Deployed to GitHub Pages. |

The two apps are **independent** (separate `package.json` / build), kept in one
repo so a new machine needs only one clone.

The Next.js app is built on the Vercel portfolio blog starter: MDX/Markdown,
SEO (sitemap, robots, JSON-LD), RSS, dynamic OG images, syntax highlighting,
Tailwind v4, Vercel Analytics, and the Geist font.

---

## Repository structure

```text
portfolio/
  src/                     # Next.js app (App Router)
    app/                   # pages, API routes, components
    lib/                   # shared modules for the Next.js API (ollama.ts, twitter.ts)
  docs/
    dev-journal/           # standalone Docusaurus site (GitHub Pages)
  workspace/               # everything that is not the two apps
    scripts/repos/         # GitHub repo-management scripts + data (see below)
    tools/                 # misc local CLI utilities (ollama-chat, shell helpers)
    projects/              # twitter-poster, ollama tests, agentic-loop, etc.
    chrome-extensions/     # browser extension prototypes
    mobile/ vscode-extensions/ local-ai-ml-lab/
    git-submodules-example-repo/   # real git submodule
  .github/workflows/       # CI: build, dev-journal-pages, daily-tweet, medium-post
```

**Where new work goes** — each kind of thing has one canonical home (portfolio
app in `src/app/`, shared API modules in `src/lib/`, public docs/demos in
`docs/dev-journal/`, and everything non-app under `workspace/` (repo scripts in
`workspace/scripts/`, local utilities in `workspace/tools/`, experiments in
`workspace/projects/`). The full rules — one source per concept,
no duplicate copies — are in [`AGENTS.md`](AGENTS.md#repository-organization-where-things-live).

---

## Getting started

Requires [pnpm](https://pnpm.io/installation) (see `packageManager` in
`package.json`) and Node `>=20` (see `.nvmrc`).

```bash
pnpm install
```

### Common commands (run from the repo root)

```bash
# Next.js app
pnpm dev             # start the portfolio app (http://localhost:3000)
pnpm build           # typecheck + lint + production build
pnpm lint            # lint the root app
pnpm typecheck       # type-check the root app

# Docusaurus dev journal
pnpm docs:dev        # start the dev journal
pnpm docs:build      # build the dev journal
pnpm docs:serve      # serve the built dev journal
pnpm docs:typecheck  # type-check the dev journal

# Repo-management scripts (see below)
pnpm setup:repos:all # clone the core repos listed in workspace/scripts/repos/setup.sh
pnpm repos:fetch     # export your GitHub repos to workspace/scripts/repos/repos.json
pnpm repos:prepare   # add a kebab-case "renameWith" field to each repo
pnpm repos:rename:dry# preview renames (no changes)
pnpm repos:rename    # rename GitHub repos via gh CLI

# Submodules
pnpm submodule:init  # initialize + fetch submodules after clone
pnpm submodule:status
pnpm submodule:sync
```

---

## Repo-management scripts (`workspace/scripts/repos/`)

Small utilities for bulk-managing GitHub repositories. All read/write
`workspace/scripts/repos/repos.json` (resolved relative to the script, so they
work from any working directory).

| File                          | Purpose                                                            |
| ----------------------------- | ----------------------------------------------------------------- |
| `setup.sh`                    | Clone the core repos for a fresh machine.                         |
| `rename-repos-create-json.js` | Read `repos.json` and add a normalized kebab-case `renameWith`.   |
| `rename-repos.mjs`            | Rename repos on GitHub using `gh repo rename` (supports `--dry-run`). |
| `repos.json`                  | Generated snapshot of your repos (input/output for the scripts).  |

Typical flow:

```bash
pnpm repos:fetch      # 1. snapshot repos -> workspace/scripts/repos/repos.json
pnpm repos:prepare    # 2. compute renameWith names
pnpm repos:rename:dry # 3. review what would change
pnpm repos:rename     # 4. apply
```

---

## Twitter poster

The Next.js app includes a Twitter posting tool that uses a local Ollama LLM to
draft tweets and posts them via the Twitter API v2.

1. **Ollama (macOS):**

   ```bash
   curl -fsSL https://ollama.ai/install.sh | sh
   ollama pull llama3
   ollama serve
   ```

2. **Configure credentials:**

   ```bash
   cp .env.example .env.local
   ```

   Add your Twitter API credentials to `.env.local`:
   `TWITTER_API_KEY`, `TWITTER_API_SECRET`, `TWITTER_ACCESS_TOKEN`,
   `TWITTER_ACCESS_SECRET` (from <https://developer.twitter.com/>).

3. **Run:** `pnpm dev`, then open <http://localhost:3000/twitter-poster>.
   - Single tweet: enter a topic -> generate -> edit -> post.
   - Bulk: upload a CSV (`tweet,url,hashtags`) to post with rate limiting. A
     sample lives at `workspace/projects/twitter-poster/test-tweets.csv`.

Related standalone scripts live in `workspace/projects/twitter-poster/scripts/`
and are wired to `pnpm twitter:post-time`, `twitter:post-csv`, and `tweet-date`.

---

## Git submodule workflow

The repo includes one real submodule at
[`workspace/git-submodules-example-repo`](workspace/git-submodules-example-repo).

Add a repo as a submodule from the repo root:

```bash
git submodule add <repo-url> workspace/<folder-name>
git commit -m "Add <folder-name> submodule"
```

Changing files **inside** a submodule needs two commits — one in the child repo,
one in the parent to record the new pointer:

```bash
# inside the submodule
git -C workspace/git-submodules-example-repo add -A
git -C workspace/git-submodules-example-repo commit -m "child change"
git -C workspace/git-submodules-example-repo push

# then in the parent repo
git add workspace/git-submodules-example-repo .gitmodules
git commit -m "Update submodule pointer"
git push
```

Convenience scripts: `pnpm submodule:example:status|commit|push` and
`pnpm submodule:parent:stage|commit|push` (pass `MSG="..."` for commit scripts).

---

## Which app should I build in?

**Decision: keep both apps, with non-overlapping roles.** They are not
redundant — the Next.js app has a server, Docusaurus is static.

| | **Next.js** (`src/app/`) | **Docusaurus** (`docs/dev-journal/`) |
| --- | --- | --- |
| Role | Front door: portfolio/CV + published work | Lab notebook: documented experiments |
| Build here when it... | needs a server/API (Ollama, Twitter, dynamic OG), or is a polished article | is a documented experiment, note, app idea, or browser-only demo |
| Blog | polished personal articles + future automated pipeline | dated experiment / journal logs |
| Hosting | Vercel (server) | GitHub Pages (static — no API routes) |

Rule of thumb: **needs a server or is a polished article → Next.js; everything
else (experiments, notes, client-only demos) → Docusaurus.** Keep one copy of
each piece of content, and share logic through a single module rather than
duplicating a feature across both apps. The same guidance is in
[`AGENTS.md`](AGENTS.md) so agents pick the right app by default.

## Project / workspace policy

Decisions that keep this hub lean:

- **Keep one hub repo.** Next.js app + Docusaurus journal live here; a fresh
  machine needs a single clone.
- **Keep both apps, split by role** (see "Which app should I build in?" above):
  Next.js for server-powered features and polished articles, Docusaurus for
  documented experiments and client-only demos.
- **Submodules only for active work** — a project that is used regularly, is
  revenue-relevant, or is on the current roadmap. Archival/reference repos stay
  in `workspace/scripts/repos/repos.json`, not as submodules.
- **Triage old repos** instead of reviving everything: keep & modernize the
  high-signal ones, freeze & document the rest, archive the low-value ones.

---

## Deployment

- **Next.js app** — deploy to [Vercel](https://vercel.com/templates). Live demo:
  <https://portfolio-blog-starter.vercel.app>.
- **Docusaurus dev journal** — auto-deployed to GitHub Pages via
  `.github/workflows/dev-journal-pages.yml` at
  `https://rahul-parmar-rp.github.io/portfolio/`.

---

## Maintenance notes

- **`.env` is no longer tracked.** It is in `.gitignore`; keep secrets only in
  your local `.env` / `.env.local`. Use `.env.example` as the tracked template.
- **AI agent tooling** (`.agent/`, `.agents/`, `.codex/`, `.gemini/`,
  `.github/skills/`) is local-only and gitignored.
- Before committing larger changes, run `pnpm typecheck && pnpm lint` and, for
  the journal, `pnpm docs:typecheck` / `pnpm docs:build` (the journal uses
  `onBrokenLinks: "throw"`, so broken links fail the build).
