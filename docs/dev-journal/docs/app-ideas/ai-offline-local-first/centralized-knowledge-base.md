# Centralized Knowledge Base

## Overview

A single, local-first personal knowledge hub that unifies notes, bookmarks, code snippets, PDFs, and AI chat exports into one searchable Markdown repository.

## Problem

Useful knowledge gets scattered across browser bookmarks, WhatsApp self-chats, Notion pages, Apple Notes, and local folders. Finding a note from six months ago takes longer than re-searching Google.

## Core Features

- **Unified Markdown Vault**: Plain-text files stored in Git so nothing is locked into a proprietary SaaS format.
- **Fast Local Full-Text & Tag Search**: Instant lookup across titles, headings, code blocks, and tags.
- **Zero-Friction Capture**: Quick inbox for links, quotes, screenshots, and voice transcripts.
- **Offline-First Sync**: Works without internet and syncs across devices via Git or Syncthing.

## MVP Approach

1. Standardize frontmatter (`title`, `tags`, `created`, `source`) across all notes.
2. Add a local CLI or browser bookmarklet that appends captured notes into an `inbox/` folder.
3. Index files with SQLite FTS5 or Lunr/Pagefind for millisecond search.

## Use Cases

- Personal engineering handbook and debugging playbooks.
- Feeding clean, structured context into local LLMs (Ollama).

