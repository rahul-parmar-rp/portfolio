# Screenshots Manager

## Overview

An offline Android/web organizer dedicated specifically to screenshots — separating temporary clutter (OTPs, receipts, memes, error messages) from permanent camera photos.

## Problem

Screenshots pollute camera rolls, waste Google Photos 15 GB quota, and make it impossible to find that one payment receipt or booking confirmation when you need it.

## Core Features

- **Auto-Expiry Buckets**: Tag screenshots as *Keep*, *7-Day Temp*, or *Delete*.
- **On-Device OCR Search**: Find screenshots by text inside them (UPI ID, order number, flight code) without cloud uploads.
- **App / Date Clustering**: Group screenshots by date or filename app prefix (`Screenshot_..._WhatsApp.jpg`).
- **Bulk Archive / Clean**: Free gigabytes of storage in minutes.

## MVP Approach

1. Start with a local folder scanner (building on the Offline Image Organizer) that detects screenshot filename patterns and dimensions.
2. Add local OCR via Tesseract.js or Android ML Kit Text Recognition.

## Use Cases

- Keeping Google Photos strictly for real memories while managing utility screenshots separately.

