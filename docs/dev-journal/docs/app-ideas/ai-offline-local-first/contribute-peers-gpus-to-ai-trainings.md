# Contribute Peers' GPUs to AI Training

## Overview

A peer-to-peer distributed compute network where friends, communities, or open-source contributors lend idle GPU cycles to collaboratively fine-tune or run inference on open-weight AI models.

## Problem

Training or fine-tuning modern open-weight models requires expensive cloud GPUs, while thousands of gaming laptops and desktops sit idle overnight.

## Core Features

- **Opt-In Worker Agent**: Lightweight daemon that only runs when the machine is idle, plugged in, and below thermal thresholds.
- **Task Sharding & Verification**: Splits LoRA fine-tuning or batch inference jobs into small verifiable chunks.
- **Credit / Quota Ledger**: Contributors earn compute credits proportional to verified FLOPs contributed.
- **Privacy & Sandboxing**: Containerized execution so host files are never exposed to remote jobs.

## MVP Approach

1. Prototype a coordinator + 2-node worker setup over LAN using Python + PyTorch / llama.cpp RPC.
2. Start with distributed inference or evaluation benchmarks before tackling gradient synchronization.
3. Add a simple web dashboard showing connected peers, GPU utilization, and completed tasks.

## Use Cases

- University labs or indie developer groups pooling consumer GPUs for LoRA fine-tuning.
- Running community-hosted open-source model benchmarks without cloud bills.

