# Bookmark Cleaner App

## Overview

A local-first web and mobile tool that imports browser bookmark HTML/JSON exports, removes duplicates, detects dead links, and organizes bookmarks into clean folders.

## Problem

Years of browsing leave thousands of duplicate, broken, or uncategorized bookmarks across Chrome, Brave, and mobile browsers.

## Core Features

- **Duplicate URL Detector**: Normalizes trailing slashes, UTM tracking params, and `http`/`https` to merge duplicates.
- **Domain Grouping**: Clusters bookmarks by domain (GitHub, YouTube, Docs, Blogs) for bulk archiving.
- **Dead-Link Checker (Optional Local CLI)**: Flags 404s and redirects.
- **Clean Export**: Outputs standard Netscape Bookmark HTML ready to re-import into any browser.

## MVP Approach

1. Parse standard browser `bookmarks.html` completely client-side in JavaScript.
2. Show duplicate counts, UTM-cleaned URLs, and domain clusters with one-click export.

## Use Cases

- Yearly browser cleanup without granting a third-party extension access to your browsing history.

