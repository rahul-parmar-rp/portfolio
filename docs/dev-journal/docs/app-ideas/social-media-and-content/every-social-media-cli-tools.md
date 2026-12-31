# Social Media CLI Tools Directory & Unified Wrapper

## Overview

A curated reference and thin local CLI wrapper for posting, scheduling, and archiving content across X/Twitter, Bluesky, Mastodon, LinkedIn, and Dev.to from the terminal.

## Problem

Publishing the same technical write-up across 4 platforms means logging into 4 distracting web feeds, re-formatting links, and losing focus.

## Core Features

- **Write Once in Markdown**: Draft a post locally with platform-specific character-limit checks.
- **Dry-Run Preview**: See exact rendered output for X (280 chars), Bluesky (300 chars), and LinkedIn before posting.
- **Local Post Archive**: Every published post is appended to a local JSON/Markdown log.
- **Zero-Feed Publishing**: Ship your update without getting sucked into algorithmic timelines.

## MVP Approach

1. Document existing official APIs and open-source CLIs per platform.
2. Extend the repo's existing `workspace/projects/twitter-poster/` scripts with a unified dry-run formatter.

## Use Cases

- Sharing Dev Journal articles and open-source releases consistently from the command line.

