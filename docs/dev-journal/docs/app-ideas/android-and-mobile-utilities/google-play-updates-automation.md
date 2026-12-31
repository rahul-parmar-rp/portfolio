# Google Play Updates Automation

## Overview

An Android Accessibility-based helper that automates checking and triggering pending Google Play Store app updates on a schedule or with a single tap, while respecting Wi-Fi and battery constraints.

## Problem

Google Play's built-in auto-update frequently stalls for days or leaves dozens of apps pending until you manually open "Manage apps & device" and tap "Update all".

## Core Features

- **Wi-Fi & Charging Gate**: Only runs when connected to unmetered Wi-Fi and above a chosen battery level.
- **Accessibility Macro Flow**: Opens Play Store -> Manage apps -> taps "Update all" -> logs timestamp.
- **Exclusion List**: Skip specific apps you prefer to update manually.

## MVP Approach

1. Build on top of Android `AccessibilityService` (see `workspace/mobile-android/macro-tap-a11y`).
2. Trigger via a Quick Settings tile or scheduled WorkManager reminder.

## Use Cases

- Keeping secondary or family Android phones patched and up to date with minimal manual effort.

