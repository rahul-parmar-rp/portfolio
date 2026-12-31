# Indie Technical Book & Guide Publishing Pipeline

## Overview

A Markdown-to-book publishing pipeline that turns structured Dev Journal guides into downloadable EPUB, PDF, and print-ready books (Gumroad, Leanpub, Amazon KDP).

## Problem

Valuable technical notes and tutorials sit scattered across blog posts instead of being packaged into cohesive, readable guides people can read offline on Kindle or tablets.

## Core Features

- **Single-Source Markdown**: Write once in Git, publish simultaneously to Docusaurus web docs, PDF, and EPUB.
- **Automated Build Pipeline**: Pandoc / mdBook / Typst script for clean typography, table of contents, and syntax-highlighted code blocks.
- **Versioned Editions**: Tag releases (`v1.0`, `v1.1`) just like software.

## MVP Approach

1. Select one deep topic from the Dev Journal (e.g., Local-First Tools or Git Playbook).
2. Add a Pandoc build script that compiles chapters into a styled PDF and EPUB.

## Use Cases

- Self-publishing concise engineering handbooks and field guides.

