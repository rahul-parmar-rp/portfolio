# Obsidian-Based Knowledge Base for AI Context Memory

## Overview

Use an Obsidian Markdown vault as a durable, human-readable long-term memory layer for AI coding and writing assistants.

## Problem

AI chat sessions forget your preferences, architecture decisions, and project history every time you start a new thread — and vendor "memory" features are opaque and non-portable.

## Core Features

- **Structured Memory Folders**: Separate `preferences/`, `projects/`, `people/`, and `decisions/` notes with YAML frontmatter.
- **Context Packer CLI**: Selects relevant notes by tag or wikilink graph and bundles them into a token-budgeted prompt or MCP resource.
- **Bidirectional Updates**: AI proposes concise summary patches to your vault that you review via Git diff.
- **100% Local & Portable**: Works with Obsidian, VS Code, Ollama, and any MCP-compatible client.

## MVP Approach

1. Define a simple vault schema with `summary` and `tags` frontmatter.
2. Build a local MCP server or Node script that searches the vault and returns top-K snippets.
3. Track every AI-assisted edit in Git so you never lose control of your notes.

## Use Cases

- Giving coding agents instant context about your preferred tech stack and past architectural decisions.

