package com.rp.smartalarm

import android.os.Bundle
import android.widget.Button
import android.widget.CheckBox
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.TimePicker
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

class MainActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(40, 40, 40, 40)
        }

        val title = TextView(this).apply {
            text = "Smart Alarm (Kotlin)"
            textSize = 22f
        }

        val timePicker = TimePicker(this).apply {
            setIs24HourView(false)
        }

        val labelInput = EditText(this).apply {
            hint = "Alarm label (e.g. Morning Yoga)"
            setText("Morning Practice")
        }

        val mathCheckbox = CheckBox(this).apply {
            text = "Require math challenge to dismiss"
            isChecked = true
        }

        val statusView = TextView(this).apply {
            text = AlarmScheduler.loadLastAlarm(this@MainActivity)?.let {
                "Saved alarm: %02d:%02d — %s".format(it.hour, it.minute, it.label)
            } ?: "No alarm scheduled."
            setPadding(0, 16, 0, 16)
        }

        val setBtn = Button(this).apply {
            text = "Schedule Exact Alarm"
            setOnClickListener {
                val item = AlarmItem(
                    id = 101,
                    hour = timePicker.hour,
                    minute = timePicker.minute,
                    label = labelInput.text.toString().ifBlank { "Alarm" },
                    mathChallenge = mathCheckbox.isChecked
                )
                AlarmScheduler.schedule(this@MainActivity, item)
                statusView.text = "Scheduled: %02d:%02d — %s".format(item.hour, item.minute, item.label)
                Toast.makeText(this@MainActivity, "Alarm scheduled!", Toast.LENGTH_SHORT).show()
            }
        }

        val cancelBtn = Button(this).apply {
            text = "Cancel Alarm"
            setOnClickListener {
                AlarmScheduler.cancel(this@MainActivity, 101)
                statusView.text = "Alarm cancelled."
            }
        }

        listOf(title, timePicker, labelInput, mathCheckbox, setBtn, cancelBtn, statusView)
            .forEach(root::addView)

        val scroll = ScrollView(this).apply {
            clipToPadding = false
            addView(root)
        }
        ViewCompat.setOnApplyWindowInsetsListener(scroll) { view, windowInsets ->
            val bars = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            windowInsets
        }
        setContentView(scroll)
    }
}
