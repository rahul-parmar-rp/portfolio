package com.rp.macrotap

import android.accessibilityservice.AccessibilityService
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo

/**
 * Local AccessibilityService that inspects the active window's UI hierarchy
 * and runs repeatable user-defined click/scroll macros.
 */
class ScreenAutomationService : AccessibilityService() {

    private val handler = Handler(Looper.getMainLooper())
    private var isRunningMacro = false

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        val root = rootInActiveWindow ?: return
        MacroStore.lastScreenDump = dumpVisibleNodes(root)

        val macro = MacroStore.activeMacro ?: return
        if (!macro.enabled || isRunningMacro) return

        val pkg = event?.packageName?.toString().orEmpty()
        if (macro.targetPackage.isNotBlank() && pkg != macro.targetPackage) return

        runMacro(macro)
    }

    override fun onInterrupt() {
        stopMacro()
    }

    private fun runMacro(macro: MacroConfig) {
        isRunningMacro = true
        val maxRepeats = macro.repeatCount.coerceIn(1, 100)
        executeCycle(macro, cycle = 0, maxRepeats = maxRepeats, stepIndex = 0)
    }

    private fun executeCycle(macro: MacroConfig, cycle: Int, maxRepeats: Int, stepIndex: Int) {
        if (MacroStore.activeMacro?.enabled != true || cycle >= maxRepeats) {
            stopMacro()
            return
        }

        if (stepIndex >= macro.steps.size) {
            executeCycle(macro, cycle + 1, maxRepeats, 0)
            return
        }

        val step = macro.steps[stepIndex]
        val root = rootInActiveWindow
        if (root != null) {
            performStep(root, step)
        }

        val delay = step.delayAfterMs.coerceAtLeast(250L)
        handler.postDelayed(
            { executeCycle(macro, cycle, maxRepeats, stepIndex + 1) },
            delay
        )
    }

    private fun performStep(root: AccessibilityNodeInfo, step: MacroStep): Boolean {
        return when (step.type) {
            MacroActionType.CLICK_TEXT -> {
                val matches = root.findAccessibilityNodeInfosByText(step.target)
                matches.firstOrNull()?.let { clickNearestClickable(it) } ?: false
            }
            MacroActionType.CLICK_VIEW_ID -> {
                val matches = root.findAccessibilityNodeInfosByViewId(step.target)
                matches.firstOrNull()?.let { clickNearestClickable(it) } ?: false
            }
            MacroActionType.SCROLL_FORWARD -> {
                findScrollable(root)?.performAction(AccessibilityNodeInfo.ACTION_SCROLL_FORWARD) ?: false
            }
            MacroActionType.WAIT_MS -> true
        }.also { ok ->
            Log.d(TAG, "Step ${step.type}(${step.target}) -> $ok")
        }
    }

    private fun clickNearestClickable(node: AccessibilityNodeInfo): Boolean {
        var current: AccessibilityNodeInfo? = node
        var depth = 0
        while (current != null && depth < 6) {
            if (current.isClickable) {
                return current.performAction(AccessibilityNodeInfo.ACTION_CLICK)
            }
            current = current.parent
            depth++
        }
        return node.performAction(AccessibilityNodeInfo.ACTION_CLICK)
    }

    private fun findScrollable(node: AccessibilityNodeInfo): AccessibilityNodeInfo? {
        if (node.isScrollable) return node
        for (i in 0 until node.childCount) {
            val child = node.getChild(i) ?: continue
            findScrollable(child)?.let { return it }
        }
        return null
    }

    private fun dumpVisibleNodes(root: AccessibilityNodeInfo): String {
        val lines = mutableListOf<String>()
        fun walk(node: AccessibilityNodeInfo?, depth: Int) {
            if (node == null || lines.size >= 40) return
            val label = node.text?.toString()?.takeIf { it.isNotBlank() }
                ?: node.contentDescription?.toString()?.takeIf { it.isNotBlank() }
            val viewId = node.viewIdResourceName?.substringAfterLast("/")
            if (label != null || (node.isClickable && viewId != null)) {
                lines.add("${"  ".repeat(depth.coerceAtMost(4))}• [${if (node.isClickable) "CLICK" else "VIEW"}] text=\"${label.orEmpty()}\" id=${viewId ?: "-"}")
            }
            for (i in 0 until node.childCount) walk(node.getChild(i), depth + 1)
        }
        walk(root, 0)
        return if (lines.isEmpty()) "No readable nodes on current screen." else lines.joinToString("\n")
    }

    private fun stopMacro() {
        handler.removeCallbacksAndMessages(null)
        isRunningMacro = false
        MacroStore.activeMacro = MacroStore.activeMacro?.copy(enabled = false)
    }

    companion object {
        private const val TAG = "MacroTapA11y"
    }
}
