# Monorepo Lab for Gesture & Interaction Technologies

## Overview

A unified monorepo playground for experimenting with touch gestures, pointer events, swipe physics, webcam hand-tracking, and mobile haptics across Web and React Native.

## Problem

Gesture experiments usually live in disconnected throwaway repos, making it hard to compare libraries, share spring-physics helpers, or benchmark frame rates side by side.

## Core Features

- **Shared Math & Physics Core**: Reusable velocity, spring, and threshold utilities.
- **Web Demos**: Pointer Events, drag-and-drop cards, pinch-to-zoom, and MediaPipe hand gestures.
- **Mobile Demos**: React Native Gesture Handler + Reanimated prototypes.
- **FPS & Latency Overlay**: Measure smoothness consistently across demos.

## MVP Approach

1. Create a workspace with shared `packages/gesture-math` and small interactive demo cards.
2. Document gesture ergonomics and accessibility fallbacks (keyboard/tap alternatives).

## Use Cases

- Learning fluid UI engineering and building a reusable gesture component library.

