package com.rp.smartalarm

import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.os.Build
import android.os.Bundle
import android.os.VibrationEffect
import android.os.Vibrator
import android.text.InputType
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import kotlin.random.Random

class AlarmRingActivity : AppCompatActivity() {

    private var player: MediaPlayer? = null
    private var vibrator: Vibrator? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
        }

        val alarmId = intent.getIntExtra("alarm_id", 101)
        val label = intent.getStringExtra("alarm_label") ?: "Wake Up!"
        val requireMath = intent.getBooleanExtra("alarm_math", true)

        val a = Random.nextInt(12, 39)
        val b = Random.nextInt(7, 29)
        val expected = a + b

        startRinging()

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(48, 80, 48, 48)
        }

        val header = TextView(this).apply {
            text = label
            textSize = 28f
        }
        root.addView(header)

        val answerInput = EditText(this).apply {
            hint = "Solve $a + $b to dismiss"
            inputType = InputType.TYPE_CLASS_NUMBER
        }
        if (requireMath) root.addView(answerInput)

        val dismissBtn = Button(this).apply {
            text = if (requireMath) "Solve & Dismiss" else "Dismiss Alarm"
            setOnClickListener {
                if (!requireMath || answerInput.text.toString().trim().toIntOrNull() == expected) {
                    stopRinging()
                    finish()
                } else {
                    Toast.makeText(this@AlarmRingActivity, "Try again!", Toast.LENGTH_SHORT).show()
                }
            }
        }

        val snoozeBtn = Button(this).apply {
            text = "Snooze 5 Minutes"
            setOnClickListener {
                stopRinging()
                AlarmScheduler.scheduleSnooze(
                    this@AlarmRingActivity,
                    AlarmItem(alarmId, 0, 0, label, requireMath),
                    minutes = 5
                )
                Toast.makeText(this@AlarmRingActivity, "Snoozed for 5 minutes", Toast.LENGTH_SHORT).show()
                finish()
            }
        }

        root.addView(dismissBtn)
        root.addView(snoozeBtn)
        ViewCompat.setOnApplyWindowInsetsListener(root) { view, windowInsets ->
            val bars = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(48 + bars.left, 80 + bars.top, 48 + bars.right, 48 + bars.bottom)
            windowInsets
        }
        setContentView(root)
    }

    private fun startRinging() {
        val uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
            ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
        player = MediaPlayer().apply {
            setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build()
            )
            setDataSource(this@AlarmRingActivity, uri)
            isLooping = true
            prepare()
            start()
        }

        @Suppress("DEPRECATION")
        vibrator = getSystemService(VIBRATOR_SERVICE) as? Vibrator
        vibrator?.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 500, 500), 0))
    }

    private fun stopRinging() {
        player?.stop()
        player?.release()
        player = null
        vibrator?.cancel()
    }

    override fun onDestroy() {
        stopRinging()
        super.onDestroy()
    }
}
