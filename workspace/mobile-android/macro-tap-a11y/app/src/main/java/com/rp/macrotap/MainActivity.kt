package com.rp.macrotap

import android.content.Intent
import android.os.Bundle
import android.provider.Settings
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

class MainActivity : AppCompatActivity() {

    private lateinit var screenDumpView: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(40, 40, 40, 40)
        }

        val title = TextView(this).apply {
            text = "MacroTap A11y — Local Screen Automator"
            textSize = 20f
        }

        val targetPkgInput = EditText(this).apply {
            hint = "Target app package (optional, e.g. com.android.vending)"
        }

        val targetTextInput = EditText(this).apply {
            hint = "Button text to click (e.g. Update all, Skip, Next)"
        }

        val repeatInput = EditText(this).apply {
            hint = "Repeat count (default: 3)"
            setText("3")
        }

        val delayInput = EditText(this).apply {
            hint = "Delay between actions in ms (default: 1000)"
            setText("1000")
        }

        val openSettingsBtn = Button(this).apply {
            text = "1. Open Android Accessibility Settings"
            setOnClickListener {
                startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
            }
        }

        val armMacroBtn = Button(this).apply {
            text = "2. Arm Repeatable Click Macro"
            setOnClickListener {
                val targetText = targetTextInput.text.toString().trim()
                if (targetText.isEmpty()) {
                    Toast.makeText(this@MainActivity, "Enter button text first", Toast.LENGTH_SHORT).show()
                    return@setOnClickListener
                }
                val repeats = repeatInput.text.toString().toIntOrNull()?.coerceIn(1, 100) ?: 3
                val delayMs = delayInput.text.toString().toLongOrNull()?.coerceAtLeast(300L) ?: 1000L
                MacroStore.activeMacro = MacroConfig(
                    name = "Click $targetText",
                    targetPackage = targetPkgInput.text.toString().trim(),
                    steps = listOf(
                        MacroStep(MacroActionType.CLICK_TEXT, targetText, delayMs)
                    ),
                    repeatCount = repeats,
                    enabled = true
                )
                Toast.makeText(
                    this@MainActivity,
                    "Macro armed ($repeats×). Switch to the target app.",
                    Toast.LENGTH_LONG
                ).show()
            }
        }

        val stopMacroBtn = Button(this).apply {
            text = "Stop Active Macro"
            setOnClickListener {
                MacroStore.activeMacro = MacroStore.activeMacro?.copy(enabled = false)
                Toast.makeText(this@MainActivity, "Macro stopped", Toast.LENGTH_SHORT).show()
            }
        }

        val refreshDumpBtn = Button(this).apply {
            text = "Inspect Last Captured Screen Nodes"
            setOnClickListener {
                screenDumpView.text = MacroStore.lastScreenDump
            }
        }

        screenDumpView = TextView(this).apply {
            text = MacroStore.lastScreenDump
            textSize = 12f
            setPadding(0, 24, 0, 0)
        }

        listOf(
            title,
            targetPkgInput,
            targetTextInput,
            repeatInput,
            delayInput,
            openSettingsBtn,
            armMacroBtn,
            stopMacroBtn,
            refreshDumpBtn,
            screenDumpView
        ).forEach(container::addView)

        val scroll = ScrollView(this).apply {
            clipToPadding = false
            addView(container)
        }
        ViewCompat.setOnApplyWindowInsetsListener(scroll) { view, windowInsets ->
            val bars = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            windowInsets
        }
        setContentView(scroll)
    }
}
