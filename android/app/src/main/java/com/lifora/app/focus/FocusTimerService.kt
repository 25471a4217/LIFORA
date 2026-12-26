package com.lifora.app.focus

import android.app.Service
import android.content.Intent
import android.os.IBinder
import androidx.core.app.NotificationCompat

/**
 * Transparent foreground service that keeps a user-started Focus Timer visible
 * and allows instant termination at any time.
 */
class FocusTimerService : Service() {
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        FocusNotificationHelper.createChannels(this)
        val topic = intent?.getStringExtra("topic") ?: "LIFORA Focus Session"
        val mode = intent?.getStringExtra("mode") ?: "NORMAL"

        val notification = NotificationCompat.Builder(this, FocusNotificationHelper.CHANNEL_TIMER)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle("Smart Focus Active ($mode)")
            .setContentText(topic)
            .setOngoing(true)
            .build()

        startForeground(1001, notification)
        return START_NOT_STICKY
    }

    override fun onDestroy() {
        FocusNotificationHelper.applyFocusDnd(this, false)
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
