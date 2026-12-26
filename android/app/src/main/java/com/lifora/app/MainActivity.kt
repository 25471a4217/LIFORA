package com.lifora.app

import android.content.Context
import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.work.Constraints
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import com.lifora.app.data.LiforaApiClient
import com.lifora.app.focus.FocusNotificationHelper
import com.lifora.app.focus.FocusSyncWorker
import com.lifora.app.focus.FocusTimerService
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant

private val LiforaGradient = Brush.linearGradient(
    colors = listOf(Color(0xFF4F46E5), Color(0xFF7C3AED))
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        FocusNotificationHelper.createChannels(this)
        setContent {
            MaterialTheme(colorScheme = darkColorScheme(primary = Color(0xFF6366F1))) {
                LiforaApp()
            }
        }
    }
}

@Composable
private fun LiforaApp() {
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("lifora_prefs", Context.MODE_PRIVATE) }
    var screen by remember { mutableStateOf("splash") }
    var userName by remember { mutableStateOf(prefs.getString("user_name", "") ?: "") }
    var userEmail by remember { mutableStateOf(prefs.getString("user_email", "") ?: "") }
    var token by remember { mutableStateOf(prefs.getString("auth_token", "") ?: "") }

    LaunchedEffect(Unit) {
        delay(900)
        screen = if (token.isNotBlank()) "dashboard" else "login"
    }

    Surface(modifier = Modifier.fillMaxSize(), color = Color(0xFF0F172A)) {
        when (screen) {
            "splash" -> SplashScreen()
            "login" -> LoginScreen(
                onLoginSuccess = { jwt, name, email ->
                    token = jwt
                    userName = name
                    userEmail = email
                    prefs.edit()
                        .putString("auth_token", jwt)
                        .putString("user_name", name)
                        .putString("user_email", email)
                        .apply()
                    screen = "dashboard"
                }
            )
            else -> MainShell(
                current = screen,
                userName = userName,
                userEmail = userEmail,
                onNavigate = { screen = it },
                onLogout = {
                    prefs.edit().remove("auth_token").apply()
                    token = ""
                    screen = "login"
                }
            )
        }
    }
}

@Composable
private fun SplashScreen() {
    Box(
        modifier = Modifier.fillMaxSize().background(LiforaGradient),
        contentAlignment = Alignment.Center
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text("LIFORA", fontSize = 40.sp, fontWeight = FontWeight.ExtraBold, color = Color.White)
            Spacer(Modifier.height(8.dp))
            Text("Life Operating System", fontSize = 15.sp, color = Color(0xFFE0E7FF))
        }
    }
}

@Composable
private fun LoginScreen(onLoginSuccess: (String, String, String) -> Unit) {
    val scope = rememberCoroutineScope()
    val api = remember { LiforaApiClient() }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var error by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier.fillMaxWidth().background(LiforaGradient, RoundedCornerShape(20.dp)).padding(20.dp)
        ) {
            Column {
                Text("LIFORA Student Sign In", color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                Text("Shared authentication with your LIFORA web account", color = Color(0xFFE0E7FF), fontSize = 13.sp)
            }
        }
        Spacer(Modifier.height(20.dp))
        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text("Email") },
            modifier = Modifier.fillMaxWidth(),
            singleLine = true
        )
        Spacer(Modifier.height(12.dp))
        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text("Password") },
            visualTransformation = PasswordVisualTransformation(),
            modifier = Modifier.fillMaxWidth(),
            singleLine = true
        )
        if (error.isNotBlank()) {
            Spacer(Modifier.height(10.dp))
            Text(error, color = Color(0xFFFCA5A5), fontSize = 13.sp)
        }
        Spacer(Modifier.height(16.dp))
        Button(
            onClick = {
                if (email.isBlank() || password.isBlank()) {
                    error = "Enter your email and password."
                    return@Button
                }
                loading = true
                error = ""
                scope.launch {
                    val res = api.login(email.trim(), password)
                    loading = false
                    if (res.success) {
                        onLoginSuccess(res.token, res.userName, res.userEmail)
                    } else {
                        error = res.error
                    }
                }
            },
            enabled = !loading,
            modifier = Modifier.fillMaxWidth().height(48.dp)
        ) {
            Text(if (loading) "Signing in..." else "Sign In")
        }
    }
}

@Composable
private fun MainShell(
    current: String,
    userName: String,
    userEmail: String,
    onNavigate: (String) -> Unit,
    onLogout: () -> Unit
) {
    val context = LocalContext.current
    Column(modifier = Modifier.fillMaxSize()) {
        Box(
            modifier = Modifier.fillMaxWidth().background(LiforaGradient).padding(horizontal = 20.dp, vertical = 16.dp)
        ) {
            Text("LIFORA · ${current.uppercase()}", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 18.sp)
        }

        Column(
            modifier = Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            when (current) {
                "dashboard" -> {
                    Text("Welcome back, ${userName.ifBlank { "Student" }}", color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                    DashboardButton("Smart Focus Mode", "Normal, Deep Focus & Exam Prep timer") { onNavigate("focus") }
                    DashboardButton("Focus Reports", "View real synced session history") { onNavigate("reports") }
                    DashboardButton("Learning Library", "Access shared LIFORA courses") { onNavigate("library") }
                    DashboardButton("Reminders & Contacts", "Break cues and important-call preferences") { onNavigate("reminders") }
                    DashboardButton("Profile & Privacy", "Manage DND permission & account") { onNavigate("profile") }
                }
                "focus" -> SmartFocusScreen(context)
                "reports" -> ReportsScreen(context)
                "library" -> InfoCard("Learning Library", "Synced courses load directly from your LIFORA account once connected to your Render backend.")
                "reminders" -> RemindersAndContactsScreen(context)
                "profile" -> {
                    InfoCard("Account", "${userName.ifBlank { "LIFORA Student" }}\n$userEmail")
                    InfoCard(
                        "Privacy & WhatsApp Disclosure",
                        "LIFORA never reads private WhatsApp messages, never silently blocks emergency calls, and only adjusts Do Not Disturb after you explicitly grant Notification Policy access."
                    )
                    Button(
                        onClick = { FocusNotificationHelper.openDndPermissionSettings(context) },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(if (FocusNotificationHelper.hasDndAccess(context)) "DND Access Granted (Manage)" else "Grant Do Not Disturb Access")
                    }
                    OutlinedButton(onClick = onLogout, modifier = Modifier.fillMaxWidth()) {
                        Text("Sign Out")
                    }
                }
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth().background(Color(0xFF1E293B)).padding(vertical = 8.dp),
            horizontalArrangement = Arrangement.SpaceEvenly
        ) {
            TextButton(onClick = { onNavigate("dashboard") }) { Text("Home", color = Color.White) }
            TextButton(onClick = { onNavigate("focus") }) { Text("Focus", color = Color.White) }
            TextButton(onClick = { onNavigate("reports") }) { Text("Reports", color = Color.White) }
            TextButton(onClick = { onNavigate("profile") }) { Text("Profile", color = Color.White) }
        }
    }
}

@Composable
private fun DashboardButton(title: String, subtitle: String, onClick: () -> Unit) {
    Card(
        onClick = onClick,
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B))
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(title, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 16.sp)
            Text(subtitle, color = Color(0xFF94A3B8), fontSize = 13.sp)
        }
    }
}

@Composable
private fun InfoCard(title: String, body: String) {
    Card(modifier = Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B))) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(title, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 16.sp)
            Spacer(Modifier.height(6.dp))
            Text(body, color = Color(0xFFCBD5E1), fontSize = 13.sp)
        }
    }
}

@Composable
private fun SmartFocusScreen(context: Context) {
    var mode by remember { mutableStateOf("NORMAL") }
    var topic by remember { mutableStateOf("Focused Study") }
    var running by remember { mutableStateOf(false) }
    var secondsLeft by remember { mutableStateOf(25 * 60) }
    var startedAt by remember { mutableStateOf("") }

    LaunchedEffect(running) {
        while (running && secondsLeft > 0) {
            delay(1000)
            secondsLeft -= 1
        }
        if (running && secondsLeft <= 0) {
            running = false
            queueOfflineSessionAndSync(context, topic, mode, 25, startedAt)
            context.stopService(Intent(context, FocusTimerService::class.java))
        }
    }

    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        listOf("NORMAL" to 25, "DEEP" to 50, "EXAM" to 90).forEach { (m, mins) ->
            FilterChip(
                selected = mode == m,
                onClick = {
                    if (!running) {
                        mode = m
                        secondsLeft = mins * 60
                    }
                },
                label = { Text("$m (${mins}m)") }
            )
        }
    }

    OutlinedTextField(
        value = topic,
        onValueChange = { topic = it },
        label = { Text("Study Topic") },
        modifier = Modifier.fillMaxWidth()
    )

    Card(modifier = Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = Color(0xFF1E293B))) {
        Column(modifier = Modifier.padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            val mm = secondsLeft / 60
            val ss = secondsLeft % 60
            Text("%02d:%02d".format(mm, ss), color = Color(0xFF67E8F9), fontSize = 44.sp, fontWeight = FontWeight.ExtraBold)
            Spacer(Modifier.height(14.dp))
            Button(onClick = {
                if (!running) {
                    running = true
                    startedAt = Instant.now().toString()
                    FocusNotificationHelper.applyFocusDnd(context, mode != "NORMAL")
                    val intent = Intent(context, FocusTimerService::class.java)
                        .putExtra("topic", topic)
                        .putExtra("mode", mode)
                    ContextCompat.startForegroundService(context, intent)
                } else {
                    running = false
                    context.stopService(Intent(context, FocusTimerService::class.java))
                    queueOfflineSessionAndSync(context, topic, mode, maxOf(1, (25 * 60 - secondsLeft) / 60), startedAt)
                }
            }) {
                Text(if (running) "End & Save Session" else "Start Smart Focus")
            }
        }
    }
}

@Composable
private fun ReportsScreen(context: Context) {
    val prefs = remember { context.getSharedPreferences("lifora_prefs", Context.MODE_PRIVATE) }
    val arr = remember { JSONArray(prefs.getString("offline_sessions", "[]") ?: "[]") }
    if (arr.length() == 0) {
        InfoCard("Focus Reports", "No Android sessions queued locally yet. Completed sessions sync automatically via WorkManager.")
    } else {
        for (i in 0 until arr.length()) {
            val o = arr.getJSONObject(i)
            InfoCard(o.optString("topic"), "Mode: ${o.optString("mode")} · ${o.optInt("actualMinutes")} min · Pending sync")
        }
    }
}

@Composable
private fun RemindersAndContactsScreen(context: Context) {
    val prefs = remember { context.getSharedPreferences("lifora_prefs", Context.MODE_PRIVATE) }
    var contactName by remember { mutableStateOf(prefs.getString("vip_contact", "") ?: "") }
    InfoCard("Important Contact Preference", "Emergency calls are always permitted by Android. Add a preferred contact name to remind you to star them in your system DND settings.")
    OutlinedTextField(
        value = contactName,
        onValueChange = {
            contactName = it
            prefs.edit().putString("vip_contact", it).apply()
        },
        label = { Text("Important Contact Name") },
        modifier = Modifier.fillMaxWidth()
    )
}

private fun queueOfflineSessionAndSync(
    context: Context,
    topic: String,
    mode: String,
    actualMinutes: Int,
    startedAt: String
) {
    val prefs = context.getSharedPreferences("lifora_prefs", Context.MODE_PRIVATE)
    val arr = JSONArray(prefs.getString("offline_sessions", "[]") ?: "[]")
    arr.put(
        JSONObject()
            .put("clientSessionId", "android-${System.currentTimeMillis()}")
            .put("topic", topic)
            .put("subject", "General")
            .put("mode", mode)
            .put("plannedMinutes", actualMinutes)
            .put("actualMinutes", actualMinutes)
            .put("status", "COMPLETED")
            .put("startedAt", startedAt.ifBlank { Instant.now().toString() })
    )
    prefs.edit().putString("offline_sessions", arr.toString()).apply()

    val syncWork = OneTimeWorkRequestBuilder<FocusSyncWorker>()
        .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
        .build()
    WorkManager.getInstance(context).enqueue(syncWork)
}
