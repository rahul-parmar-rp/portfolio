# Local Hotspot Card Games (Solitaire & Co-op/Versus Modes)

## Overview

An offline-first card game suite playable solo (Klondike Solitaire) or over a phone's local Wi-Fi hotspot / LAN with friends — requiring zero mobile data, zero accounts, and zero ads.

## Problem

On flights, train journeys, or family gatherings with poor internet, most mobile card games refuse to load or bombard players with full-screen video ads.

## Core Features

- **Instant Solo Solitaire**: Clean touch-friendly Klondike with undo, hint, and local best-time tracking.
- **Hotspot Multiplayer Mode**: One phone hosts a local WebSocket/HTTP server (or Wi-Fi Direct group) so nearby players join via browser or app.
- **Zero-Lag Local State**: Deterministic deck shuffling and instant turn sync over LAN.

## MVP Approach

1. Build a responsive HTML5/React Solitaire engine playable offline in the browser.
2. Layer local P2P room discovery using the Android Wi-Fi Direct skeleton for multiplayer variants.

## Use Cases

- Offline travel entertainment and family game nights without internet or ads.

