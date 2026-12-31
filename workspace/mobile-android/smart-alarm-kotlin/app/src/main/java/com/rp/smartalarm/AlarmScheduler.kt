package com.rp.smartalarm

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import java.util.Calendar

data class AlarmItem(
    val id: Int,
    val hour: Int,
    val minute: Int,
    val label: String,
    val mathChallenge: Boolean = true
)

object AlarmScheduler {

    private const val PREFS = "smart_alarm_prefs"

    fun schedule(context: Context, item: AlarmItem): Long {
        val cal = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, item.hour)
            set(Calendar.MINUTE, item.minute)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            if (timeInMillis <= System.currentTimeMillis()) {
                add(Calendar.DAY_OF_YEAR, 1)
            }
        }
        scheduleAtMillis(context, item, cal.timeInMillis)
        saveLastAlarm(context, item)
        return cal.timeInMillis
    }

    fun scheduleSnooze(context: Context, item: AlarmItem, minutes: Int = 5) {
        val triggerAt = System.currentTimeMillis() + minutes * 60_000L
        scheduleAtMillis(context, item, triggerAt)
    }

    private fun scheduleAtMillis(context: Context, item: AlarmItem, triggerAtMillis: Long) {
        val manager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, AlarmReceiver::class.java).apply {
            putExtra("alarm_id", item.id)
            putExtra("alarm_label", item.label)
            putExtra("alarm_math", item.mathChallenge)
        }
        val pi = PendingIntent.getBroadcast(
            context,
            item.id,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !manager.canScheduleExactAlarms()) {
            manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMillis, pi)
        } else {
            manager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMillis, pi)
        }
    }

    fun cancel(context: Context, alarmId: Int) {
        val manager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, AlarmReceiver::class.java)
        val pi = PendingIntent.getBroadcast(
            context,
            alarmId,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        manager.cancel(pi)
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().clear().apply()
    }

    private fun saveLastAlarm(context: Context, item: AlarmItem) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putInt("id", item.id)
            .putInt("hour", item.hour)
            .putInt("minute", item.minute)
            .putString("label", item.label)
            .putBoolean("math", item.mathChallenge)
            .apply()
    }

    fun loadLastAlarm(context: Context): AlarmItem? {
        val p = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        if (!p.contains("hour")) return null
        return AlarmItem(
            id = p.getInt("id", 101),
            hour = p.getInt("hour", 6),
            minute = p.getInt("minute", 30),
            label = p.getString("label", "Morning Alarm").orEmpty(),
            mathChallenge = p.getBoolean("math", true)
        )
    }
}
