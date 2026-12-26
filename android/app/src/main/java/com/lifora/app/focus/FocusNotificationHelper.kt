package com.lifora.app.focus

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.provider.Settings

/**
 * Official Android Notification Channels & DND Policy helper.
 * - Never silently blocks emergency calls.
 * - Requests explicit user consent before opening DND policy settings.
 * - Does not read or filter private WhatsApp messages.
 */
object FocusNotificationHelper {
    const val CHANNEL_TIMER = "lifora_focus_timer"
    const val CHANNEL_REMINDERS = "lifora_focus_reminders"

    fun createChannels(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val timerChannel = NotificationChannel(
                CHANNEL_TIMER,
                "Active Focus Timer",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Displays your active LIFORA Smart Focus countdown."
            }
            val reminderChannel = NotificationChannel(
                CHANNEL_REMINDERS,
                "Study & Break Reminders",
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = "User-configured break and scheduled study reminders."
            }
            nm.createNotificationChannel(timerChannel)
            nm.createNotificationChannel(reminderChannel)
        }
    }

    fun hasDndAccess(context: Context): Boolean {
        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        return nm.isNotificationPolicyAccessGranted
    }

    fun openDndPermissionSettings(context: Context) {
        val intent = Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
    }

    /**
     * Enables priority-only DND while keeping alarms and emergency/priority callers allowed.
     */
    fun applyFocusDnd(context: Context, enable: Boolean): Boolean {
        if (!hasDndAccess(context)) return false
        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        return try {
            nm.setInterruptionFilter(
                if (enable) NotificationManager.INTERRUPTION_FILTER_PRIORITY
                else NotificationManager.INTERRUPTION_FILTER_ALL
            )
            true
        } catch (_: SecurityException) {
            false
        }
    }
}
