# Peer-to-Peer Local Dating / Social Discovery App

## Overview

An offline-capable, proximity-based P2P social discovery concept (using Bluetooth LE / Wi-Fi Direct) where people at the same event, café, or conference can opt in to exchange profiles without a central server tracking their location.

## Problem

Location-based dating apps continuously log your GPS coordinates on centralized servers and often match you with people miles away rather than someone in the same real-world venue.

## Core Features

- **Opt-In Local Broadcast**: Temporarily advertise a minimal public card (first name, interests, icebreaker) only while the app is open.
- **Mutual Handshake**: Full profile or chat unlocks only when both peers accept locally.
- **Ephemeral & Private**: No central location database; data stays on-device.

## MVP Approach

1. Reuse the Android Wi-Fi Direct / Nearby P2P skeleton (`workspace/mobile-android/p2p-mesh-chat`).
2. Exchange small JSON profile cards and ephemeral chat messages over local sockets.

## Use Cases

- Real-world mixers, tech conferences, college campuses, and community events.

