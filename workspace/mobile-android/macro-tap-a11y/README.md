# MacroTap A11y (Kotlin Android Prototype)

A lightweight, MacroDroid-inspired Android Accessibility automation prototype built in Kotlin.

## What It Does

- **Reads the active screen** via `AccessibilityService.rootInActiveWindow` and dumps visible text labels + clickable view IDs so you can inspect target buttons.
- **Clicks buttons by text or view ID** (automatically walking up to the nearest clickable parent node).
- **Runs repeatable multi-step macros** (`CLICK_TEXT`, `CLICK_VIEW_ID`, `SCROLL_FORWARD`, `WAIT_MS`) with configurable delay and max repeat count (capped at 100 for safety).
- **100% local on device** — no internet permission, no telemetry.

## How to Run

1. Open `workspace/mobile-android/macro-tap-a11y` in Android Studio (AGP 8.7+, JDK 17).
2. Run on a physical Android device or emulator (API 26+).
3. Tap **Open Android Accessibility Settings** and enable **MacroTap Screen Automator**.
4. Enter a target button text (e.g. `Update all` or `Next`), repeat count, and delay, tap **Arm Repeatable Click Macro**, and switch to your target app.
