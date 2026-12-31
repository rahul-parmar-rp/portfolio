# Keep Multiple Google Profiles & Photos Synced

## Overview

A workflow and local planner for managing photo backups across multiple free 15 GB Google accounts — using Partner Sharing, Shared Albums, and structured year/event buckets so no single account overflows.

## Problem

When you manage photos across 2–4 Google accounts (personal, archive-2023, archive-2024, family), it is easy to lose track of which year lives in which account, duplicate uploads, or hit the 15 GB wall mid-trip.

## Core Features

- **15 GB Bucket Allocation Planner**: Pack photo folders/years into 15 GB account slots with a safety buffer (implemented locally in `/docs/tools/google-photos-15gb-organizer`).
- **Account-to-Year Index**: Quick searchable index of which Google account holds which events and shared album links.
- **Sync Checklist**: Repeatable steps for Partner Sharing, "Save to Account", and verifying storage before freeing device space.

## MVP Approach

1. Ship the interactive **Google Photos 15 GB Slot Organizer** web tool inside the Dev Journal.
2. Pair it with the **Account Manager** tool to track which Google email owns each archive bucket.

## Use Cases

- Stretching free 15 GB Google Photos tiers cleanly across organized yearly archive accounts.

