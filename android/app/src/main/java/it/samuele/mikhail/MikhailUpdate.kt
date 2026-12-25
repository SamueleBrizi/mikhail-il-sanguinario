package it.samuele.mikhail

import android.app.DownloadManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.webkit.WebResourceResponse
import androidx.core.content.FileProvider
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject
import java.io.File
import java.io.FileInputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.zip.ZipInputStream
import kotlin.concurrent.thread

/**
 * Aggiornamenti automatici dall'ultima release di GitHub.
 *  - Livelli, storia, grafica (tutto il gioco, in assets/web) si aggiornano senza reinstallare:
 *    l'app scarica mikhail-web.zip, lo prepara in disparte e lo attiva quando il giocatore tocca
 *    "Aggiornamento pronto" (o al prossimo avvio). I salvataggi restano.
 *  - Se cambia la parte Android (questo codice Kotlin), serve il nuovo APK: l'app lo scarica e Android chiede "Installa".
 *
 * REGOLA: ogni volta che si modifica il codice Kotlin o il ponte MikhailApp, aumentare NATIVE_API.
 */
object MikhailUpdate {
    const val NATIVE_API = 1
    private const val BASE = "https://github.com/SamueleBrizi/mikhail-il-sanguinario/releases/latest/download/"
    private const val PREFS = "mikhail_update"
    private const val CHECK_EVERY = 30 * 60_000L

    private val main = Handler(Looper.getMainLooper())
    @Volatile private var checking = false
    var listener: ((String) -> Unit)? = null

    private fun prefs(ctx: Context) = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    private fun curDir(ctx: Context) = File(ctx.filesDir, "webupd/current")
    private fun nextDir(ctx: Context) = File(ctx.filesDir, "webupd/next")

    fun appVersion(ctx: Context): Long = try {
        val p = ctx.packageManager.getPackageInfo(ctx.packageName, 0)
        if (Build.VERSION.SDK_INT >= 28) p.longVersionCode else @Suppress("DEPRECATION") p.versionCode.toLong()
    } catch (e: Exception) { 0L }

    /** Versione del gioco in uso: quella scaricata se più nuova dell'app installata, altrimenti quella interna. */
    fun webVersion(ctx: Context): Long {
        val v = prefs(ctx).getLong("web", 0)
        return if (v > appVersion(ctx) && File(curDir(ctx), "web/index.html").exists()) v else appVersion(ctx)
    }
    private fun useDownloaded(ctx: Context) = webVersion(ctx) > appVersion(ctx)

    /** Attiva la versione scaricata e messa da parte (se c'è). */
    @Synchronized fun activateStaged(ctx: Context) {
        val p = prefs(ctx); val nv = p.getLong("next", 0); val next = nextDir(ctx)
        if (nv <= 0 || !File(next, "web/index.html").exists()) return
        val cur = curDir(ctx)
        cur.deleteRecursively(); cur.parentFile?.mkdirs()
        if (next.renameTo(cur)) p.edit().putLong("web", nv).putLong("next", 0).apply()
    }

    fun pending(ctx: Context): String {
        val p = prefs(ctx)
        return when {
            p.getBoolean("apkNeeded", false) -> "apk"
            p.getLong("next", 0) > webVersion(ctx) -> "web"
            else -> ""
        }
    }

    /** Serve i file del gioco: prima quelli aggiornati, poi quelli interni all'app. */
    fun pathHandler(ctx: Context): WebViewAssetLoader.PathHandler {
        val assets = WebViewAssetLoader.AssetsPathHandler(ctx)
        return WebViewAssetLoader.PathHandler { path ->
            if (useDownloaded(ctx)) {
                val base = curDir(ctx); val f = File(base, path)
                if (f.isFile && f.canonicalPath.startsWith(base.canonicalPath)) return@PathHandler WebResourceResponse(mime(path), if (text(path)) "utf-8" else null, FileInputStream(f))
            }
            assets.handle(path)
        }
    }
    private fun text(p: String) = p.substringAfterLast('.').lowercase() in setOf("html", "js", "css", "json", "webmanifest", "txt", "svg")
    private fun mime(p: String) = when (p.substringAfterLast('.').lowercase()) {
        "html" -> "text/html"
        "js" -> "text/javascript"
        "css" -> "text/css"
        "json", "webmanifest" -> "application/json"
        "svg" -> "image/svg+xml"
        "png" -> "image/png"
        "woff2" -> "font/woff2"
        "txt" -> "text/plain"
        else -> "application/octet-stream"
    }

    private fun get(url: String, limit: Int = 40_000_000): ByteArray? = try {
        var conn = (URL(url).openConnection() as HttpURLConnection).apply {
            connectTimeout = 10000; readTimeout = 30000; instanceFollowRedirects = true; setRequestProperty("User-Agent", "Mikhail")
        }
        // GitHub reindirizza su un altro dominio: seguo a mano fino a 5 salti
        repeat(5) {
            if (conn.responseCode in 300..399) {
                val loc = conn.getHeaderField("Location") ?: return null
                conn.disconnect()
                conn = (URL(URL(conn.url, loc).toString()).openConnection() as HttpURLConnection).apply {
                    connectTimeout = 10000; readTimeout = 30000; setRequestProperty("User-Agent", "Mikhail")
                }
            }
        }
        if (conn.responseCode != 200) null else conn.inputStream.use { it.readBytes().takeIf { b -> b.size <= limit } }
    } catch (e: Exception) { null }

    fun status(ctx: Context): JSONObject {
        val p = prefs(ctx)
        return JSONObject().put("app", appVersion(ctx)).put("web", webVersion(ctx)).put("native", NATIVE_API)
            .put("latest", p.getLong("latest", 0)).put("pending", pending(ctx))
    }

    /** Controlla se c'è un aggiornamento (al massimo ogni 30 minuti, se non forzato). */
    fun check(ctx: Context, force: Boolean) {
        val app = ctx.applicationContext; val p = prefs(app)
        if (checking || (!force && System.currentTimeMillis() - p.getLong("lastCheck", 0) < CHECK_EVERY)) return
        checking = true
        thread {
            val r = try { doCheck(app) } catch (e: Exception) { "error" }
            checking = false
            if (r == "web" || r == "apk") main.post { listener?.invoke(r) }
        }
    }

    private fun doCheck(ctx: Context): String {
        val p = prefs(ctx)
        val info = get(BASE + "update.json", 100_000)?.let { JSONObject(String(it)) } ?: return "error"
        p.edit().putLong("lastCheck", System.currentTimeMillis()).apply()
        val latest = info.optLong("version", 0)
        val needNative = info.optInt("native", 0)
        p.edit().putLong("latest", latest).apply()
        if (needNative > NATIVE_API) {
            val need = latest > appVersion(ctx)
            p.edit().putBoolean("apkNeeded", need).apply()
            return if (need) "apk" else "none"
        }
        p.edit().putBoolean("apkNeeded", false).apply()
        if (latest <= webVersion(ctx) || latest <= p.getLong("next", 0)) return if (p.getLong("next", 0) > webVersion(ctx)) "web" else "none"
        val zip = get(BASE + "mikhail-web.zip") ?: return "error"
        val tmp = File(ctx.filesDir, "webupd/tmp")
        tmp.deleteRecursively(); tmp.mkdirs()
        ZipInputStream(zip.inputStream()).use { zis ->
            var e = zis.nextEntry
            while (e != null) {
                val out = File(tmp, e.name)
                if (!out.canonicalPath.startsWith(tmp.canonicalPath)) throw SecurityException("zip non valido")
                if (e.isDirectory) out.mkdirs() else { out.parentFile?.mkdirs(); out.outputStream().use { zis.copyTo(it) } }
                e = zis.nextEntry
            }
        }
        if (!File(tmp, "web/index.html").exists()) return "error"
        synchronized(this) {
            val next = nextDir(ctx); next.deleteRecursively(); next.parentFile?.mkdirs()
            if (!tmp.renameTo(next)) return "error"
            p.edit().putLong("next", latest).apply()
        }
        return "web"
    }

    /** Scarica il nuovo APK e apre l'installazione (Android chiede conferma). */
    fun installApk(ctx: Context): String {
        if (Build.VERSION.SDK_INT >= 26 && !ctx.packageManager.canRequestPackageInstalls()) {
            ctx.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + ctx.packageName)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            return "need_permission"
        }
        val dir = ctx.getExternalFilesDir(null) ?: return "error"
        val file = File(dir, "Mikhail-update.apk"); file.delete()
        val dm = ctx.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
        val id = dm.enqueue(
            DownloadManager.Request(Uri.parse(BASE + "Mikhail.apk"))
                .setTitle("Aggiornamento Mikhail il Sanguinario")
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE)
                .setDestinationUri(Uri.fromFile(file))
        )
        val app = ctx.applicationContext
        val rx = object : BroadcastReceiver() {
            override fun onReceive(c: Context, i: Intent) {
                if (i.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1) != id) return
                try { app.unregisterReceiver(this) } catch (e: Exception) { }
                if (!file.exists() || file.length() < 200_000) return
                val uri = FileProvider.getUriForFile(app, app.packageName + ".files", file)
                app.startActivity(Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/vnd.android.package-archive")
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK))
            }
        }
        val f = IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE)
        if (Build.VERSION.SDK_INT >= 33) app.registerReceiver(rx, f, Context.RECEIVER_EXPORTED) else app.registerReceiver(rx, f)
        return "downloading"
    }
}
