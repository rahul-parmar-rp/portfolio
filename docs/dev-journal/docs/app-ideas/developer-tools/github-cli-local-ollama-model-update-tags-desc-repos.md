# GitHub CLI + Local Ollama Repo Metadata Updater

## Overview

A local Node/CLI tool that reads your GitHub repositories via `gh`, inspects each repo's `README.md` and `package.json`, asks a local Ollama LLM to draft a concise description and topic tags, and applies approved updates via `gh repo edit`.

## Problem

Developers accumulate dozens of repositories with missing descriptions and zero topics, making their GitHub profile look disorganized and hard to navigate.

## Core Features

- **Dry-Run Preview**: Shows current vs. proposed description and topics side by side before touching GitHub.
- **100% Local LLM Inference**: Uses Ollama (`llama3`, `qwen2.5-coder`) so private repo READMEs never leave your laptop.
- **Batch & Interactive Approval**: Approve all, skip, or edit individual repos.
- **Integrates with `repos.json`**: Builds directly on `workspace/scripts/repos/repos.json`.

## MVP Approach

1. Fetch repo list + README via `gh api`.
2. Prompt local Ollama with a strict JSON schema (`{ description, topics }`).
3. Apply changes with `gh repo edit <owner/repo> --description ... --add-topic ...`.

## Use Cases

- Polishing an entire GitHub portfolio of 50+ repos in one sitting.

