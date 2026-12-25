package it.samuele.mikhail

import android.annotation.SuppressLint
import android.app.Activity
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject

/**
 * Schermata unica dell'app: il gioco (HTML/JS in assets/web, o la versione aggiornata scaricata)
 * a tutto schermo. Il ponte "MikhailApp" permette al gioco di mostrare e installare gli aggiornamenti.
 */
class MainActivity : Activity() {

    private lateinit var web: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // se all'ultimo avvio era stato scaricato un aggiornamento, lo attivo ora (prima di caricare la pagina)
        MikhailUpdate.activateStaged(this)

        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        val bg = Color.parseColor("#07101D")
        val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", MikhailUpdate.pathHandler(this))
            .build()

        web = WebView(this)
        web.setBackgroundColor(bg)
        with(web.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true          // salvataggi del gioco (localStorage)
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            cacheMode = WebSettings.LOAD_NO_CACHE
        }
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                loader.shouldInterceptRequest(request.url)
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                request.url.host != "appassets.androidplatform.net"
        }
        web.webChromeClient = WebChromeClient()
        web.addJavascriptInterface(Bridge(), "MikhailApp")
        setContentView(web)
        immersive()

        // quando un controllo trova un aggiornamento, il gioco mostra "Aggiornamento pronto"
        MikhailUpdate.listener = { kind -> js("window.onMikhailUpdate&&onMikhailUpdate(" + JSONObject.quote(kind) + ")") }
        web.loadUrl("https://appassets.androidplatform.net/assets/web/index.html")
    }

    override fun onResume() {
        super.onResume()
        immersive()
        if (::web.isInitialized) web.onResume()
        MikhailUpdate.check(this, force = false)
    }

    override fun onPause() {
        if (::web.isInitialized) { js("window.G&&G.Game&&G.Game.state==='play'&&G.Game.pause()"); web.onPause() }
        super.onPause()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) immersive()
    }

    /** Tasto Indietro: lo gestisce il gioco (pausa, torna alla schermata iniziale); se non serve, l'app va in secondo piano. */
    @Deprecated("Gestito a mano per compatibilità con tutte le versioni di Android")
    override fun onBackPressed() {
        web.evaluateJavascript("(window.MikhailBack?MikhailBack():false)") { r -> if (r != "true") moveTaskToBack(true) }
    }

    @Suppress("DEPRECATION")
    private fun immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            window.setDecorFitsSystemWindows(false)
            window.insetsController?.let {
                it.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                it.systemBarsBehavior = WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            window.decorView.systemUiVisibility = (View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or View.SYSTEM_UI_FLAG_FULLSCREEN
                or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN)
        }
    }

    private fun js(code: String) = runOnUiThread { if (::web.isInitialized) web.evaluateJavascript(code, null) }

    /** Funzioni chiamabili dal gioco (window.MikhailApp). */
    inner class Bridge {
        @JavascriptInterface fun info(): String = MikhailUpdate.status(this@MainActivity).toString()
        /** "web" = nuova versione del gioco pronta, "apk" = serve la nuova app, "" = niente */
        @JavascriptInterface fun pending(): String = MikhailUpdate.pending(this@MainActivity)
        @JavascriptInterface fun applyUpdate() = runOnUiThread {
            MikhailUpdate.activateStaged(this@MainActivity)
            web.clearCache(true)
            web.reload()
        }
        @JavascriptInterface fun installApk(): String = MikhailUpdate.installApk(this@MainActivity)
        @JavascriptInterface fun checkNow() = MikhailUpdate.check(this@MainActivity, force = true)
    }
}
