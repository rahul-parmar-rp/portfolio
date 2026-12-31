# Home Loan Calculator with Part-Payment & Prepayment Simulator

## Overview

An interactive Indian home loan calculator that models EMI schedules, floating interest rate changes, and one-time or recurring annual part-payments — showing exact interest saved and months shaved off the tenure.

## Problem

Standard bank EMI calculators only show the initial EMI; they don't let you simulate "What if I prepay ₹2,00,000 every Diwali or increase my EMI by 5% every year?"

## Core Features

- **Amortization Schedule**: Month-by-month Principal vs. Interest breakdown in INR.
- **Part-Payment Scenarios**: Add lump-sum prepayments (specific month/year) or recurring yearly extra EMIs.
- **Reduce Tenure vs. Reduce EMI Comparison**: Visual side-by-side showing how much more interest is saved by keeping EMI constant.
- **Rate Hike Stress Test**: Simulate +0.5% / +1% RBI repo rate changes.

## MVP Approach

1. Implement a pure TypeScript monthly amortization engine.
2. Render interactive sliders, summary KPI cards (Total Interest Saved, New End Date), and a CSV exportable schedule.

## Use Cases

- Planning smart home loan prepayments and comparing refinancing offers.

