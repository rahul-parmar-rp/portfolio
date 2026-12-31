# Zero-Friction Personal Deployment Playbook

## Overview

A practical guide and template collection for deploying personal apps cheaply (or free) across Vercel, GitHub Pages, Cloudflare Pages, Fly.io, and Docker VPS setups.

## Problem

Great side projects die on `localhost` because setting up CI/CD, environment variables, custom domains, and build caches feels tedious every time.

## Core Features

- **Platform Decision Matrix**: Static site -> GitHub Pages / Cloudflare Pages; Next.js -> Vercel; Long-running worker/DB -> Fly.io / self-hosted Docker.
- **Reusable GitHub Actions**: Copy-paste workflows for build, typecheck, lint, and deploy.
- **Pre-Flight Checklist**: Env vars, error boundaries, analytics, and rollback steps.

## MVP Approach

1. Standardize CI workflows in this repository first (align Node/pnpm versions, run checks on PRs).
2. Document copyable templates for each hosting target.

## Use Cases

- Turning weekend prototypes into live shareable URLs in under 10 minutes.

