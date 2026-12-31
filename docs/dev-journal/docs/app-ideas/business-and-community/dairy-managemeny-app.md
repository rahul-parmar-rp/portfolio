# Local Dairy Management App

## Overview

An offline-first mobile and web ledger for local milk suppliers and households to track daily milk delivery quantities (morning/evening), fat-based pricing, pauses/vacations, and monthly billing.

## Problem

Local dairy vendors and customers still rely on paper cards or error-prone WhatsApp messages, leading to end-of-month billing disputes when deliveries are paused or quantities change.

## Core Features

- **Daily Delivery Grid**: One-tap morning/evening entry (0.5L, 1L, 1.5L, 2L, or Pause).
- **Rate History Support**: Handles mid-month milk price changes accurately without recalculating old days wrongly.
- **Monthly Bill & UPI Summary**: Generates a clean WhatsApp-ready bill breakdown with total liters and amount due.
- **Offline-First Storage**: Works reliably in low-connectivity areas.

## MVP Approach

1. Build a single-household / small-vendor web prototype using `localStorage` and a monthly calendar grid.
2. Add WhatsApp bill text export and CSV backup.

## Use Cases

- Indian households tracking daily milkman deliveries.
- Small local dairy distributors managing 20–200 daily customers.

