# Isha Online Volunteering Coordination Tools

## Overview

A set of lightweight, privacy-friendly web utilities to support online volunteers — shift scheduling, timezone conversion, session countdown bells, formatted WhatsApp reminders, and newcomer onboarding checklists.

## Problem

Volunteer teams coordinate across timezones using scattered spreadsheets and manual WhatsApp copy-pasting, which leads to missed reminders, timezone confusion, and extra admin work.

## Core Features

- **Timezone-Aware Shift Planner**: Displays session times in IST alongside local participant timezones.
- **Practice & Session Timer**: Bell-based cues (building on the existing Yoga Practice Scheduler).
- **One-Click Message Templates**: Pre-formatted WhatsApp/Email reminders with placeholders for date, Zoom link, and instructions.
- **Offline Checklist**: Pre-session audio/video/slide verification steps.

## MVP Approach

1. Reuse the Dev Journal's Yoga Practice Scheduler (`/docs/tools/yoga-scheduler`) for audio cues.
2. Add a local template generator + IST timezone converter widget.

## Use Cases

- Reducing coordination overhead so volunteers can spend more time supporting participants.

