# Smart Alarm (Kotlin Android Prototype)

A minimal, offline Kotlin alarm app for Android with exact wake scheduling, reboot persistence, and a math-challenge dismiss screen.

## Features

- **Exact Alarm Scheduling**: Uses `AlarmManager.setExactAndAllowWhileIdle` so Doze mode does not delay morning alarms.
- **Reboot Persistence**: `BootReceiver` automatically reschedules your saved alarm after device restart.
- **Lock-Screen Wake & Audio**: `AlarmRingActivity` wakes the screen over the lock screen, loops the system alarm ringtone via `AudioAttributes.USAGE_ALARM`, and vibrates.
- **Math Challenge + 5-Min Snooze**: Optional arithmetic puzzle prevents half-asleep accidental dismissals.

## How to Run

1. Open `workspace/mobile-android/smart-alarm-kotlin` in Android Studio (AGP 8.7+, JDK 17).
2. Run on an Android device or emulator (API 26+).
3. Pick a time, optionally enable **Require math challenge to dismiss**, and tap **Schedule Exact Alarm**.
