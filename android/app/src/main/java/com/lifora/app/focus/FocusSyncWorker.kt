package com.lifora.app.focus

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import com.lifora.app.data.FocusSessionPayload
import com.lifora.app.data.LiforaApiClient
import org.json.JSONArray

/**
 * WorkManager worker that synchronizes offline Android focus sessions to the
 * shared Node.js backend whenever connectivity returns.
 */
class FocusSyncWorker(
    context: Context,
    params: WorkerParameters
) : CoroutineWorker(context, params) {

    override suspend fun doWork(): Result {
        val prefs = applicationContext.getSharedPreferences("lifora_prefs", Context.MODE_PRIVATE)
        val token = prefs.getString("auth_token", "").orEmpty()
        val rawQueue = prefs.getString("offline_sessions", "[]").orEmpty()
        if (token.isBlank()) return Result.success()

        val arr = JSONArray(rawQueue)
        if (arr.length() == 0) return Result.success()

        val payloads = mutableListOf<FocusSessionPayload>()
        for (i in 0 until arr.length()) {
            val o = arr.getJSONObject(i)
            payloads.add(
                FocusSessionPayload(
                    clientSessionId = o.getString("clientSessionId"),
                    topic = o.getString("topic"),
                    subject = o.optString("subject", "General"),
                    mode = o.optString("mode", "NORMAL"),
                    plannedMinutes = o.optInt("plannedMinutes", 25),
                    actualMinutes = o.optInt("actualMinutes", 25),
                    status = o.optString("status", "COMPLETED"),
                    startedAt = o.getString("startedAt")
                )
            )
        }

        val ok = LiforaApiClient().syncOfflineSessions(token, payloads)
        return if (ok) {
            prefs.edit().putString("offline_sessions", "[]").apply()
            Result.success()
        } else {
            Result.retry()
        }
    }
}
