# Local Data Cleanup Utilities

## Overview

A collection of small, privacy-preserving browser and CLI utilities for cleaning messy CSVs, JSON exports, duplicate rows, phone numbers, and inconsistent dates — completely offline.

## Problem

Everyday tasks like cleaning a contact export, deduplicating a CSV, or normalizing JSON require either uploading private data to sketchy online converters or writing throwaway scripts from scratch.

## Core Features

- **CSV / JSON Deduplicator**: Remove duplicate rows by chosen key columns.
- **Text & Whitespace Normalizer**: Trim, normalize casing, strip tracking URLs, and fix broken encodings.
- **Schema Validator & Diff**: Compare two JSON/CSV snapshots and highlight added, removed, or changed records.
- **100% Local Processing**: Files never leave your machine.

## MVP Approach

1. Build pure TypeScript transformation functions with unit tests.
2. Expose both a Node CLI and a drag-and-drop browser tool in the Dev Journal.

## Use Cases

- Cleaning bank statements, contact lists, bookmark exports, and repo metadata safely offline.

