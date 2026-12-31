# Syncthing Companion & Local Sync Playbook

## Overview

A practical setup and lightweight companion utility around [Syncthing](https://syncthing.net/) for keeping notes, photos, and project files synced across Android, macOS, and Linux without cloud storage fees.

## Problem

Cloud drives charge recurring fees, throttle uploads, and store private files on third-party servers — yet setting up Syncthing ignore patterns and conflict recovery across multiple devices can feel intimidating.

## Core Features

- **Curated `.stignore` Presets**: Ready-to-use ignore templates for Node (`node_modules`), Android (`DCIM/.thumbnails`), and Obsidian vaults.
- **Sync Health Checklist**: Quick verification of folder state, conflict files (`sync-conflict`), and LAN relay status.
- **One-Way Backup Mode**: Safely offload Android camera photos to a home laptop without accidental deletions syncing back.

## MVP Approach

1. Document repeatable folder topologies (Phone -> Laptop -> External SSD).
2. Add a small local script to detect and summarize `*.sync-conflict-*` files for fast resolution.

## Use Cases

- Zero-cost photo offloading from Android to macOS/Linux.
- Keeping an Obsidian vault or offline app data synced across personal devices.

