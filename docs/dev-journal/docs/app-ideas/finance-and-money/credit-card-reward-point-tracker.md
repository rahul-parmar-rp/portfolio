# Credit Card Reward Point Tracker

## Overview

An offline personal finance tool for tracking Indian credit card reward points, milestone spend targets, point expiry dates, and best-value redemption partners (flights, hotels, vouchers, statement credit).

## Problem

Managing 3–5 credit cards means forgetting quarterly milestone thresholds, letting points expire silently, or redeeming points at ₹0.25/pt when a transfer partner yields ₹1.00/pt.

## Core Features

- **Card & Wallet Inventory**: Track card name, annual fee waiver threshold, billing cycle, and current point balance.
- **Rupee Value Calculator**: Compare redemption options by effective ₹ per point and return rate (%).
- **Milestone Progress Bars**: See how close you are to fee waivers or bonus point tiers.
- **Expiry Alerts**: Highlight points expiring within the next 60 days.

## MVP Approach

1. Build a client-side React + `localStorage` dashboard with INR formatting and JSON export.
2. Preload common Indian redemption conversion presets (editable by the user).

## Use Cases

- Maximizing travel and cashback value across family credit cards without linking bank credentials.

