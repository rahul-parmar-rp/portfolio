# Small-Patch Feature Builder Skill for Human-in-the-Loop Reviews

## Overview

An AI agent skill/workflow that breaks any feature request into tiny, reviewable, self-contained patches (under ~150 lines each) with explicit human checkpoints between steps.

## Problem

Autonomous coding agents often generate 1,500-line multi-file diffs in one shot — making code review painful, hiding subtle bugs, and making partial rollbacks hard.

## Core Features

- **Patch Decomposition Plan**: Splits work into vertical slices: *types/data -> pure logic + unit tests -> UI wiring -> docs*.
- **Per-Patch Verification**: Runs typecheck, lint, and targeted tests after every small slice.
- **Human Checkpoint Prompts**: Pauses at architectural decisions or risky edits for quick approve/adjust feedback.
- **Clean Commit History**: Each approved slice maps cleanly to one atomic Git commit.

## MVP Approach

1. Author a reusable `SKILL.md` instructing the agent to propose a numbered patch plan and execute one slice at a time.
2. Enforce a soft diff-size budget per patch and automated verification before moving to the next slice.

## Use Cases

- Collaborating safely with AI coding assistants on production repositories.

