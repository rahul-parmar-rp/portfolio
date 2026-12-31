# Google Takeout & Multi-Account Backup Client

## Overview

A local desktop/web companion for organizing, verifying, and browsing **Google Takeout** archives across multiple Google accounts (Photos, Drive, Gmail, Contacts, Bookmarks).

## Problem

Google Takeout exports arrive as dozens of split `.zip` files with separated JSON metadata sidecars (e.g., `IMG_1234.jpg.json`), making it painful to verify completeness or restore EXIF dates.

## Core Features

- **Archive Integrity Checker**: Verifies extracted folders, counts files by type, and flags missing or corrupted archives.
- **EXIF Date Merger**: Matches Google Photos JSON sidecars back to image timestamps.
- **Multi-Account Backup Ledger**: Tracks when each Google account was last backed up and where the cold copy lives (external HDD / NAS).

## MVP Approach

1. Build a local Node CLI to inspect a Takeout folder, summarize size by service, and verify JSON-to-photo pairs.
2. Pair it with a local backup schedule checklist.

## Use Cases

- Periodic 3-2-1 backups of personal Google accounts without paying for third-party cloud backup SaaS.

