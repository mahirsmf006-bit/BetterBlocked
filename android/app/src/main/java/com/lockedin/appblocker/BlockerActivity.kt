package com.lockedin.appblocker

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.os.Build
import android.os.Bundle
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import java.lang.ref.WeakReference

class BlockerActivity : Activity() {

    companion object {
        private val activeInstances = mutableListOf<WeakReference<BlockerActivity>>()

        fun finishAll() {
            val snapshot = activeInstances.toList()
            activeInstances.clear()
            for (ref in snapshot) {
                ref.get()?.finishAndRemoveTask()
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        activeInstances.add(WeakReference(this))

        // Fullscreen flags
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
        } else {
            @Suppress("DEPRECATION")
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD
            )
        }

        window.statusBarColor = BG_COLOR
        window.navigationBarColor = BG_COLOR

        val quote = intent.getStringExtra("quote") ?: "Stay focused. You got this."
        setContentView(buildLayout(quote))
    }

    override fun onDestroy() {
        activeInstances.removeAll { it.get() == null || it.get() == this }
        super.onDestroy()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        goHome()
    }

    private fun goHome() {
        val homeIntent = Intent(this, Class.forName("com.lockedin.MainActivity")).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        }
        startActivity(homeIntent)
        finishAndRemoveTask()
    }

    private fun buildLayout(quote: String): View {
        val dp = { value: Int ->
            TypedValue.applyDimension(
                TypedValue.COMPLEX_UNIT_DIP, value.toFloat(), resources.displayMetrics
            ).toInt()
        }

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(BG_COLOR)
            setPadding(dp(32), dp(80), dp(32), dp(48))
        }

        // "LOCKED IN" title
        val title = TextView(this).apply {
            text = "LOCKED IN"
            setTextColor(ACID_COLOR)
            textSize = 48f
            typeface = Typeface.DEFAULT_BOLD
            gravity = Gravity.CENTER
            letterSpacing = 0.15f
        }
        root.addView(title, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { bottomMargin = dp(8) })

        // Subtitle
        val subtitle = TextView(this).apply {
            text = "// THIS APP IS BLOCKED"
            setTextColor(MUTED_COLOR)
            textSize = 11f
            typeface = Typeface.MONOSPACE
            gravity = Gravity.CENTER
            letterSpacing = 0.1f
        }
        root.addView(subtitle, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { bottomMargin = dp(48) })

        // Quote
        val quoteText = TextView(this).apply {
            text = "\"$quote\""
            setTextColor(WHITE_COLOR)
            textSize = 20f
            gravity = Gravity.CENTER
            setLineSpacing(dp(6).toFloat(), 1f)
        }
        root.addView(quoteText, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply {
            bottomMargin = dp(64)
            leftMargin = dp(8)
            rightMargin = dp(8)
        })

        // "GO BACK" button
        val button = Button(this).apply {
            text = "GO BACK"
            setTextColor(BG_COLOR)
            setBackgroundColor(ACID_COLOR)
            textSize = 16f
            typeface = Typeface.DEFAULT_BOLD
            letterSpacing = 0.1f
            setPadding(dp(24), dp(14), dp(24), dp(14))
            isAllCaps = false
            setOnClickListener { goHome() }
        }
        root.addView(button, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply {
            leftMargin = dp(16)
            rightMargin = dp(16)
        })

        return root
    }
}

// Theme colors matching the RN app
private val BG_COLOR = Color.parseColor("#0a0a0a")
private val ACID_COLOR = Color.parseColor("#c8ff00")
private val WHITE_COLOR = Color.parseColor("#f0ede6")
private val MUTED_COLOR = Color.parseColor("#555555")
