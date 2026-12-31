# APK & Installed App Category Analyzer

## Overview

An offline Android/desktop inspector that analyzes installed apps or APK files to show SDK targets, trackers/libraries, permissions, size breakdown, and functional categories.

## Problem

Users and developers have little visibility into why an app is 250 MB, which ad/analytics SDKs it bundles, or how their installed apps break down by category.

## Core Features

- **APK Size Breakdown**: Native libs (`.so`), DEX bytecode, resources, and assets.
- **Manifest & Component Inspector**: Exported Activities, Services, BroadcastReceivers, and targetSdkVersion.
- **Category Tagging**: Automatically clusters apps (Finance, Social, Tools, Games) for cleanup and launcher organization.

## MVP Approach

1. Inspect `AndroidManifest.xml` and ZIP entries of local APKs using Kotlin or a Node CLI.
2. Display a clean summary table with size and permission badges.

## Use Cases

- Auditing app bloat before installing or updating apps.
- Learning how well-built Android apps structure their manifests and splits.

