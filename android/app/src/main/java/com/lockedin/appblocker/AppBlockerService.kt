package com.lockedin.appblocker

import android.app.*
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import androidx.core.app.NotificationCompat
import org.json.JSONArray

class AppBlockerService : Service() {

    companion object {
        private const val CHANNEL_ID = "app_blocker_channel"
        private const val NOTIFICATION_ID = 1001
        private const val POLL_INTERVAL_MS = 750L
    }

    private val handler = Handler(Looper.getMainLooper())
    private var blockedPackages = setOf<String>()
    private var quote = "Stay focused. You got this."
    private var durationMs = 0L
    private var startTime = 0L
    private var isRunning = false

    private val pollRunnable = object : Runnable {
        override fun run() {
            if (!isRunning) return
            checkForegroundApp()
            handler.postDelayed(this, POLL_INTERVAL_MS)
        }
    }

    private val autoStopRunnable = Runnable {
        stopSelf()
    }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        // Read config from SharedPreferences
        val prefs = getSharedPreferences("lockedin_blocker", MODE_PRIVATE)
        val pkgJson = prefs.getString("blocked_packages", "[]") ?: "[]"
        quote = prefs.getString("quote", "Stay focused. You got this.") ?: "Stay focused. You got this."
        durationMs = prefs.getLong("duration_ms", 0)
        startTime = prefs.getLong("start_time", System.currentTimeMillis())

        val pkgArray = JSONArray(pkgJson)
        val pkgs = mutableSetOf<String>()
        for (i in 0 until pkgArray.length()) {
            pkgs.add(pkgArray.getString(i))
        }
        blockedPackages = pkgs

        // Start foreground with notification
        val notification = buildNotification()
        startForeground(NOTIFICATION_ID, notification)

        // Start polling
        isRunning = true
        handler.post(pollRunnable)

        // Schedule auto-stop if duration is set
        if (durationMs > 0) {
            val elapsed = System.currentTimeMillis() - startTime
            val remaining = durationMs - elapsed
            if (remaining > 0) {
                handler.postDelayed(autoStopRunnable, remaining)
            } else {
                stopSelf()
                return START_NOT_STICKY
            }
        }

        return START_STICKY
    }

    override fun onDestroy() {
        isRunning = false
        handler.removeCallbacks(pollRunnable)
        handler.removeCallbacks(autoStopRunnable)
        BlockerActivity.finishAll()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun checkForegroundApp() {
        val usm = getSystemService(Context.USAGE_STATS_SERVICE) as? UsageStatsManager ?: return
        val now = System.currentTimeMillis()
        val events = usm.queryEvents(now - 2000, now)
        val event = UsageEvents.Event()
        var lastForegroundPackage: String? = null

        while (events.hasNextEvent()) {
            events.getNextEvent(event)
            if (event.eventType == UsageEvents.Event.MOVE_TO_FOREGROUND) {
                lastForegroundPackage = event.packageName
            }
        }

        if (lastForegroundPackage != null
            && lastForegroundPackage != packageName
            && blockedPackages.contains(lastForegroundPackage)
        ) {
            launchBlockerActivity()
        }
    }

    private fun launchBlockerActivity() {
        val intent = Intent(this, BlockerActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            putExtra("quote", quote)
        }
        startActivity(intent)
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "App Blocker",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Shows when LockedIn is actively blocking apps"
                setShowBadge(false)
            }
            val nm = getSystemService(NotificationManager::class.java)
            nm.createNotificationChannel(channel)
        }
    }

    private fun buildNotification(): Notification {
        val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
        val pendingIntent = PendingIntent.getActivity(
            this, 0, launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("LockedIn Active")
            .setContentText("App blocker is running")
            .setSmallIcon(android.R.drawable.ic_lock_lock)
            .setOngoing(true)
            .setContentIntent(pendingIntent)
            .build()
    }
}
