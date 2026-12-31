package com.rp.macrotap

enum class MacroActionType {
    CLICK_TEXT,
    CLICK_VIEW_ID,
    SCROLL_FORWARD,
    WAIT_MS
}

data class MacroStep(
    val type: MacroActionType,
    val target: String = "",
    val delayAfterMs: Long = 800L
)

data class MacroConfig(
    val name: String,
    val targetPackage: String = "",
    val steps: List<MacroStep>,
    val repeatCount: Int = 1,
    val enabled: Boolean = false
)

object MacroStore {
    @Volatile
    var activeMacro: MacroConfig? = null

    @Volatile
    var lastScreenDump: String = "No screen captured yet. Enable the Accessibility Service and switch to an app."
}
