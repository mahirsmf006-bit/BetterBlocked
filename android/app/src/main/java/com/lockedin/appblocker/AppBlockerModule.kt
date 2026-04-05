package com.lockedin.appblocker

import android.app.AppOpsManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.Drawable
import android.net.Uri
import android.os.Build
import android.os.Process
import android.provider.Settings
import android.util.Base64
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.*
import org.json.JSONArray
import java.io.ByteArrayOutputStream

class AppBlockerModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "AppBlockerModule"

    @ReactMethod
    fun checkPermissions(promise: Promise) {
        try {
            val ctx = reactApplicationContext
            val result = Arguments.createMap()
            result.putBoolean("usageStats", hasUsageStatsPermission(ctx))
            result.putBoolean("overlay", Settings.canDrawOverlays(ctx))
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("ERR_CHECK_PERMS", e.message, e)
        }
    }

    @ReactMethod
    fun requestUsageStatsPermission(promise: Promise) {
        try {
            val intent = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            reactApplicationContext.startActivity(intent)
            promise.resolve(null)
        } catch (e: Exception) {
            promise.reject("ERR_USAGE_STATS", e.message, e)
        }
    }

    @ReactMethod
    fun requestOverlayPermission(promise: Promise) {
        try {
            val intent = Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:${reactApplicationContext.packageName}")
            ).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            reactApplicationContext.startActivity(intent)
            promise.resolve(null)
        } catch (e: Exception) {
            promise.reject("ERR_OVERLAY", e.message, e)
        }
    }

    @ReactMethod
    fun getInstalledApps(promise: Promise) {
        try {
            val ctx = reactApplicationContext
            val pm = ctx.packageManager
            val mainIntent = Intent(Intent.ACTION_MAIN, null).apply {
                addCategory(Intent.CATEGORY_LAUNCHER)
            }
            val resolveInfos = pm.queryIntentActivities(mainIntent, 0)
            val myPackage = ctx.packageName
            val apps = Arguments.createArray()

            for (info in resolveInfos) {
                val pkgName = info.activityInfo.packageName
                if (pkgName == myPackage) continue

                val appName = info.loadLabel(pm).toString()
                val iconBase64 = drawableToBase64(info.loadIcon(pm))

                val appMap = Arguments.createMap()
                appMap.putString("packageName", pkgName)
                appMap.putString("appName", appName)
                appMap.putString("icon", iconBase64)
                apps.pushMap(appMap)
            }

            promise.resolve(apps)
        } catch (e: Exception) {
            promise.reject("ERR_GET_APPS", e.message, e)
        }
    }

    @ReactMethod
    fun startBlocking(packageNames: ReadableArray, durationMs: Double, quote: String, promise: Promise) {
        try {
            val ctx = reactApplicationContext

            // Save to SharedPreferences
            val prefs = ctx.getSharedPreferences("lockedin_blocker", Context.MODE_PRIVATE)
            val pkgList = JSONArray()
            for (i in 0 until packageNames.size()) {
                pkgList.put(packageNames.getString(i))
            }
            prefs.edit()
                .putString("blocked_packages", pkgList.toString())
                .putLong("duration_ms", durationMs.toLong())
                .putString("quote", quote)
                .putLong("start_time", System.currentTimeMillis())
                .apply()

            // Start foreground service
            val serviceIntent = Intent(ctx, AppBlockerService::class.java)
            ContextCompat.startForegroundService(ctx, serviceIntent)

            promise.resolve(null)
        } catch (e: Exception) {
            promise.reject("ERR_START_BLOCKING", e.message, e)
        }
    }

    @ReactMethod
    fun stopBlocking(promise: Promise) {
        try {
            val ctx = reactApplicationContext

            // Clear SharedPreferences
            val prefs = ctx.getSharedPreferences("lockedin_blocker", Context.MODE_PRIVATE)
            prefs.edit().clear().apply()

            // Stop service
            val serviceIntent = Intent(ctx, AppBlockerService::class.java)
            ctx.stopService(serviceIntent)

            // Dismiss any visible shield
            BlockerActivity.finishAll()

            promise.resolve(null)
        } catch (e: Exception) {
            promise.reject("ERR_STOP_BLOCKING", e.message, e)
        }
    }

    private fun hasUsageStatsPermission(ctx: Context): Boolean {
        val appOps = ctx.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = appOps.checkOpNoThrow(
            AppOpsManager.OPSTR_GET_USAGE_STATS,
            Process.myUid(),
            ctx.packageName
        )
        return mode == AppOpsManager.MODE_ALLOWED
    }

    private fun drawableToBase64(drawable: Drawable): String {
        val bitmap = if (drawable is BitmapDrawable) {
            drawable.bitmap
        } else {
            val bmp = Bitmap.createBitmap(
                drawable.intrinsicWidth.coerceAtLeast(1),
                drawable.intrinsicHeight.coerceAtLeast(1),
                Bitmap.Config.ARGB_8888
            )
            val canvas = Canvas(bmp)
            drawable.setBounds(0, 0, canvas.width, canvas.height)
            drawable.draw(canvas)
            bmp
        }

        val scaled = Bitmap.createScaledBitmap(bitmap, 64, 64, true)
        val stream = ByteArrayOutputStream()
        scaled.compress(Bitmap.CompressFormat.PNG, 80, stream)
        return Base64.encodeToString(stream.toByteArray(), Base64.NO_WRAP)
    }
}
