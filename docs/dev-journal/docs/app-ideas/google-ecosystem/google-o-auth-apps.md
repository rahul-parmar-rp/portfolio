# Google OAuth Experiments & Personal API Playground

## Overview

A developer sandbox for experimenting with Google OAuth 2.0 scopes (Drive, Sheets, Photos Picker, Calendar, Gmail read-only) using least-privilege, client-side or local-server flows.

## Problem

Setting up Google Cloud OAuth consent screens, redirect URIs, refresh tokens, and restricted scopes is full of subtle pitfalls — especially when building personal tools that don't need public verification.

## Core Features

- **Scope Explorer**: Clear mapping of which APIs work in "Testing" mode (up to 100 test users) without costly Google security audits.
- **PKCE Browser Flow Demo**: Token handling without exposing client secrets in frontend code.
- **Practical Mini-Experiments**: Read Google Calendar holidays into the Leave Optimizer, or export sheets to JSON.

## MVP Approach

1. Document a clean local OAuth setup guide (`localhost` redirect URI, `.env.local` config).
2. Build one focused read-only demo (e.g., Google Calendar holiday import).

## Use Cases

- Building personal productivity tools on top of your own Google data safely.

