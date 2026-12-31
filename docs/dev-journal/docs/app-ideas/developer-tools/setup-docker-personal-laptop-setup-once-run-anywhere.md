# Personal Laptop Setup Once, Run Anywhere (Docker + Dotfiles)

## Overview

A reproducible developer environment combining a minimal dotfiles bootstrap script and preconfigured Docker / DevContainer images so a brand-new laptop is ready to code in minutes.

## Problem

Setting up a new machine (Node, pnpm, Python, Git, SSH, VS Code extensions, shell aliases, local databases) easily burns an entire day and still drifts from your old setup.

## Core Features

- **Idempotent Bootstrap Script**: Installs Homebrew packages, Node/pnpm via `.nvmrc`, `gh`, and shell config safely.
- **Project DevContainers**: Spin up consistent Linux toolchains (Android SDK, Python ML, Postgres) without polluting macOS.
- **Zero Secrets in Git**: Clear separation between tracked templates (`.env.example`) and local credentials.

## MVP Approach

1. Export current CLI tools into a `Brewfile` and a clean `Dockerfile` / `devcontainer.json`.
2. Test the setup from scratch inside a clean container.

## Use Cases

- Fast onboarding onto a fresh Mac/Linux laptop or switching between work and personal machines.

