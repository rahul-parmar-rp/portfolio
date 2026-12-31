package com.rp.smartalarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class AlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val ringIntent = Intent(context, AlarmRingActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            putExtra("alarm_id", intent.getIntExtra("alarm_id", 101))
            putExtra("alarm_label", intent.getStringExtra("alarm_label") ?: "Wake Up!")
            putExtra("alarm_math", intent.getBooleanExtra("alarm_math", true))
        }
        context.startActivity(ringIntent)
    }
}
