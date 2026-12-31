# Micro-Libraries & Reusable npm Packages

## Overview

A blueprint for extracting battle-tested helper modules from personal projects into small, zero-dependency, strictly typed TypeScript libraries.

## Problem

Developers repeatedly copy-paste the same date math, INR currency formatting, bin-packing, and localStorage hooks across projects, letting bug fixes drift out of sync.

## Core Features

- **Zero-Dependency Core**: Pure TypeScript modules with full ESM + type declarations (`.d.ts`).
- **Automated Testing & Release**: Vitest unit tests + GitHub Actions CI + Changesets for semantic versioning.
- **Interactive Docs**: Live browser demos right inside the Dev Journal.

## MVP Approach

1. Identify 2–3 high-reuse modules already in this repo (e.g., Indian IPO UPI engine, holiday bridge optimizer, INR formatter).
2. Extract into a clean package template with `tsup` / `tsc` and unit tests.

## Use Cases

- Sharing logic cleanly between the Next.js portfolio and Docusaurus dev journal without duplication.

