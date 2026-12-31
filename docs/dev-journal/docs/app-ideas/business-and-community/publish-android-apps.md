# Android App Publishing Playbook

## Overview

A step-by-step operational guide and release checklist for taking an indie Kotlin/React Native Android app from local APK to Google Play Store, F-Droid, and GitHub Releases.

## Problem

First-time Android publishers get tripped up by Play Console's 14-day closed testing requirement, keystore backups, privacy policy URLs, Data Safety forms, and target API bumps.

## Core Features

- **Keystore & Signing Hygiene**: Safe backup checklist so you never lose update keys.
- **Play Console Compliance Checklist**: Privacy policy, Data Safety declaration, Accessibility API disclosure video, and content ratings.
- **Alternative Distribution**: Publishing unsigned/reproducible builds to F-Droid and signed APKs to GitHub Releases.

## MVP Approach

1. Document the complete checklist from `bundleRelease` to production rollout.
2. Add a GitHub Actions workflow template for automated APK/AAB builds on version tags.

## Use Cases

- Shipping personal Android utilities cleanly without repeated Play Store rejections.

