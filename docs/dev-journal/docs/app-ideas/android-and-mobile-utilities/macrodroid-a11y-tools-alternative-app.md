# Open-Source MacroDroid / Accessibility Automation Alternative

## Overview

A lightweight, open-source Kotlin Android automation app powered by `AccessibilityService` that reads on-screen UI elements and executes repeatable taps, text inputs, and multi-step macros — without ads or closed-source subscriptions.

## Problem

Commercial automation apps like MacroDroid or AutoInput lock basic repeatable screen actions behind paywalls or require heavy configuration for simple repetitive UI flows.

## Core Features

- **Live Screen Node Inspector**: Reads `rootInActiveWindow` to list visible text labels, view IDs, and clickable bounds.
- **Action Builder**: Chain steps such as *Find by Text -> Click*, *Wait N ms*, *Scroll Forward*, and *Repeat K times*.
- **Safety Stop Controls**: Instant floating stop trigger / notification action and max-iteration guard so a macro can never loop forever.
- **Zero Cloud Dependency**: All macros stored locally in SharedPreferences / JSON.

## MVP Approach

1. Implement a working Kotlin prototype in `workspace/mobile-android/macro-tap-a11y/`.
2. Support single-target click macros and multi-step repeatable sequences with configurable delay.
3. Add a debug screen-tree dumper so users can discover exact button text or resource IDs.

## Use Cases

- Automating repetitive button clicks, form fills, or daily check-in flows on Android.
- Accessibility assistance for users with repetitive strain or motor fatigue.

