package com.lifora.app.data

import com.lifora.app.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject

data class AuthResult(
    val success: Boolean,
    val token: String = "",
    val userName: String = "",
    val userEmail: String = "",
    val error: String = ""
)

data class FocusSessionPayload(
    val clientSessionId: String,
    val topic: String,
    val subject: String,
    val mode: String,
    val plannedMinutes: Int,
    val actualMinutes: Int,
    val status: String,
    val startedAt: String
)

class LiforaApiClient {
    private val client = OkHttpClient()
    private val jsonType = "application/json; charset=utf-8".toMediaType()
    private val baseUrl = BuildConfig.API_BASE_URL.trimEnd('/')

    suspend fun login(email: String, password: String): AuthResult = withContext(Dispatchers.IO) {
        try {
            val body = JSONObject().put("email", email).put("password", password)
            val req = Request.Builder()
                .url("$baseUrl/auth/login")
                .post(body.toString().toRequestBody(jsonType))
                .build()
            client.newCall(req).execute().use { res ->
                val raw = res.body?.string().orEmpty()
                val json = JSONObject(raw.ifBlank { "{}" })
                if (!res.isSuccessful) {
                    val msg = json.optJSONObject("error")?.optString("message") ?: "Login failed"
                    return@withContext AuthResult(false, error = msg)
                }
                val data = json.optJSONObject("data") ?: JSONObject()
                val user = data.optJSONObject("user") ?: JSONObject()
                AuthResult(
                    success = true,
                    token = data.optString("accessToken"),
                    userName = user.optString("name"),
                    userEmail = user.optString("email")
                )
            }
        } catch (e: Exception) {
            AuthResult(false, error = e.message ?: "Network error")
        }
    }

    suspend fun syncOfflineSessions(token: String, sessions: List<FocusSessionPayload>): Boolean =
        withContext(Dispatchers.IO) {
            if (token.isBlank() || sessions.isEmpty()) return@withContext false
            try {
                val arr = JSONArray()
                sessions.forEach { s ->
                    arr.put(
                        JSONObject()
                            .put("clientSessionId", s.clientSessionId)
                            .put("topic", s.topic)
                            .put("subject", s.subject)
                            .put("mode", s.mode)
                            .put("platform", "ANDROID")
                            .put("plannedMinutes", s.plannedMinutes)
                            .put("actualMinutes", s.actualMinutes)
                            .put("status", s.status)
                            .put("startedAt", s.startedAt)
                    )
                }
                val body = JSONObject().put("sessions", arr)
                val req = Request.Builder()
                    .url("$baseUrl/focus/sessions/sync")
                    .header("Authorization", "Bearer $token")
                    .post(body.toString().toRequestBody(jsonType))
                    .build()
                client.newCall(req).execute().use { it.isSuccessful }
            } catch (_: Exception) {
                false
            }
        }

    suspend fun registerDevice(token: String, deviceId: String, deviceName: String): Boolean =
        withContext(Dispatchers.IO) {
            if (token.isBlank()) return@withContext false
            try {
                val body = JSONObject()
                    .put("deviceId", deviceId)
                    .put("platform", "ANDROID")
                    .put("deviceName", deviceName)
                    .put("appVersion", BuildConfig.VERSION_NAME)
                val req = Request.Builder()
                    .url("$baseUrl/focus/devices/register")
                    .header("Authorization", "Bearer $token")
                    .post(body.toString().toRequestBody(jsonType))
                    .build()
                client.newCall(req).execute().use { it.isSuccessful }
            } catch (_: Exception) {
                false
            }
        }
}
