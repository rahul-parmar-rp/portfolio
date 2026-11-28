---
title: Resources
description: Staging page for tools, demos, and documents that are still outside the Docusaurus migration.
sidebar_position: 99
slug: /resources
---

This page tracks content that still lives outside the Docusaurus docs structure.

The old `docs/micro-sites` folder has been retired. Every demo was ported to an
interactive MDX page (map below), the guide-only `.md` notes were removed as
duplicates, and the original raw HTML prototypes were published as static assets
under `static/micro-sites/` (served at `/micro-sites/<name>.html`).

## Micro-Site Migration Map

Canonical interactive destination, plus the archived original HTML:

- `/tools/android-xml-xpath-validator` (archive: `/micro-sites/android-xml-xpath-validator.html`)
- `/google/gmail-send-multi-account` (archive: `/micro-sites/gmail-send.html`)
- `/google/google-identity-services-demo` (archive: `/micro-sites/google-identity-services-demo.html`)
- `/google/google-multi-account-manager` (archive: `/micro-sites/google-multi-account-manager.html`)
- `/google/google-multi-account-manager-legacy-copy` (archive: `/micro-sites/google-multi-account-manager copy.html`)
- `/google/google-photos-api-notes` (was `google-photos-library-docs.md`)
- `/google/google-sign-in-legacy` (archive: `/micro-sites/google-sign-in.html`)
- `/tools/offline-image-organizer` (archive: `/micro-sites/offline-image-organizer.html`)
- `/google/simple-google-auth` (archive: `/micro-sites/simple-google-auth.html`)

## Other Documents Already Migrated

The original source drafts under `docs/` have been removed now that each lives in
Dev Journal; `docs/` now contains only this Docusaurus app. Historical map:

- `docs/browser-navigation-blog.md` -> blog post `/blog/2026/05/28/browser-navigation-react-apps`
- `docs/git-commands-reference.mdx` -> `/git/commands-reference`
- `docs/git-rebase-change-authors.md` -> `/git/rebase-change-authors`
- `docs/git-rebase.md` -> `/frontend/url-driven-product-fetching-with-search-params`
- `docs/helpful-links.md` and `docs/helpful-tools.md` -> `/resources/helpful-links-and-tools`
- `docs/history-replace-state-behaves-weirdly-with-nextjs.md` -> `/frontend/history-replace-state-nextjs`
- `docs/hydration-issues-react-nested-tags.md` -> `/frontend/hydration-nested-tags`
- `docs/social-automation.md` -> `/social/social-automation`
- `docs/twitter-poster-with-auto-ai.md` -> `/social/twitter-poster-ai-mvp-spec`
- `docs/technical-challenges-and-ideas.md` -> `/tooling/eslint-rules-for-new-files`
- `docs/vscode-tips-and-tricks.md` -> `/tooling/vscode-tips-and-tricks`
- `docs/next-router-client-side-vs-history-api.md` -> folded into `/frontend/history-replace-state-nextjs`
- `docs/vitest-tests.md` -> `/testing/vitest-tests`

## Standalone HTML (archived as static assets)

These two had no interactive port, so the raw HTML was published under
`static/micro-sites/` (served at `/micro-sites/<name>.html`):

- `/micro-sites/everything-apps-collection.html` (was `docs/index.html`)
- `/micro-sites/hydration-issue-checker.html` (was the hydration checker; the
  interactive version is `/frontend/hydration-nested-tags`)

## Remaining Documents To Classify

Nothing remains outside Dev Journal. `docs/` now contains only the Docusaurus
app; all drafts and prototypes have been migrated, archived, or removed.

## Migration Rule

- evergreen technical reference content belongs in docs
- dated write-ups and evolving project notes belong in the blog
- duplicate or placeholder micro-site files should be consolidated into one canonical doc page
