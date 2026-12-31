package com.rp.smartalarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED) {
            AlarmScheduler.loadLastAlarm(context)?.let { saved ->
                AlarmScheduler.schedule(context, saved)
            }
        }
    }
}
