# Android App Permission Review

## Overview

A privacy-focused Android utility that audits every installed app's granted permissions (Camera, Mic, Location, SMS, Accessibility, Background Activity) and flags risky combinations.

## Problem

Android's built-in permission manager buries risky grants across dozens of menus, making it easy to forget which old app still has "Always Allow Location" or "Read SMS" access.

## Core Features

- **Risk Score Matrix**: Highlights apps combining sensitive permissions (e.g., Internet + SMS + Accessibility).
- **Unused App Audit**: Flags apps with dangerous permissions that haven't been opened in 30+ days.
- **One-Tap Settings Deep-Link**: Jumps straight to each app's Android system permission screen to revoke access.
- **Exportable Privacy Report**: Local Markdown/JSON snapshot to compare before and after cleanup.

## MVP Approach

1. Use Android `PackageManager.getInstalledPackages(GET_PERMISSIONS)` in Kotlin.
2. Group results by dangerous permission category and provide a direct `ACTION_APPLICATION_DETAILS_SETTINGS` button.

## Use Cases

- Monthly personal privacy hygiene on Android phones.
- Helping family members audit suspicious or ad-heavy apps.

