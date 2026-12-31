# Offline-First Rule-Based Expense Tracker (SMS / Notification Parser)

## Overview

A privacy-first Android expense tracker that parses bank debit/UPI SMS messages and notifications locally on-device using deterministic regex rules — no cloud sync, no bank logins, and zero SMS data leaving your phone.

## Problem

Most automated expense trackers upload your private bank SMS history to cloud servers to sell loans or analytics, while manual expense apps get abandoned after two weeks.

## Core Features

- **Local Regex Rule Engine**: Extracts amount, merchant, bank/card last 4 digits, and UPI/IMPS/Card mode directly on device.
- **Auto-Categorization Rules**: Map merchants (Swiggy, Uber, Electricity, SIP) to custom categories automatically.
- **Monthly Budget & Cashflow View**: Simple charts of spend by category and account.
- **CSV / JSON Backup**: Full ownership of your financial history.

## MVP Approach

1. Reuse the local parsing architecture from `otp-shield/` with a rule table for major Indian banks and UPI alerts.
2. Start with a paste-SMS web tester + Android NotificationListenerService prototype.

## Use Cases

- Effortless personal expense tracking with 100% financial privacy.

