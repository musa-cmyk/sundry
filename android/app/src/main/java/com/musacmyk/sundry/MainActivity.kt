package com.musacmyk.sundry

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.net.Uri
import android.os.Bundle
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.MimeTypeMap
import android.webkit.RenderProcessGoneDetail
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import com.musacmyk.sundry.standar.Diagnostik
import com.musacmyk.sundry.standar.Standar
import com.musacmyk.sundry.standar.ui.AboutDialog
import com.musacmyk.sundry.standar.ui.BagikanDialog
import com.musacmyk.sundry.standar.ui.CrashOfferDialog
import com.musacmyk.sundry.standar.ui.ImportantDialog
import com.musacmyk.sundry.standar.ui.NotifPanel
import com.musacmyk.sundry.standar.ui.NudgeDialog
import com.musacmyk.sundry.standar.ui.ReportDialog
import com.musacmyk.sundry.standar.ui.SupportDialog
import com.musacmyk.sundry.ui.LayarLisensi
import com.musacmyk.sundry.ui.Pembuka
import com.musacmyk.sundry.ui.TemaSundry
import kotlinx.coroutines.CompletableDeferred
import org.json.JSONObject

class MainActivity : ComponentActivity() {
    private lateinit var jembatan: Jembatan
    private val aset by lazy { Aset(applicationContext) }
    private var web: WebView? = null

    /** Naik satu setiap kali WebView harus dibuat ulang (misalnya setelah kehabisan memori). */
    private var generasi by mutableIntStateOf(0)
    private var siap by mutableStateOf(false)
    private var layar by mutableStateOf<String?>(null)

    private var pilihan: ValueCallback<Array<Uri>>? = null
    private val pemilih = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { r ->
        val d = r.data?.takeIf { r.resultCode == Activity.RESULT_OK }
        val clip = d?.clipData
        val uris = if (clip != null) (0 until clip.itemCount).mapNotNull { clip.getItemAt(it).uri } else listOfNotNull(d?.data)
        // Hanya content://, supaya aplikasi lain tidak bisa menyodorkan berkas dalam Olahin sendiri.
        pilihan?.onReceiveValue(uris.filter { it.scheme == "content" }.toTypedArray())
        pilihan = null
    }
    private var izin: CompletableDeferred<Boolean>? = null
    private val pemintaIzin = registerForActivityResult(ActivityResultContracts.RequestPermission()) { izin?.complete(it); izin = null }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Pengaturan.init(this)
        Diagnostik.init(this) { mapOf("WebView" to (WebViewCompat.getCurrentWebViewPackage(this)?.versionName ?: "?")) }
        Standar.init(this)
        jembatan = Jembatan(this)
        Thread { jembatan.penyimpan.bersihkan() }.start()
        val dariBagikan = savedInstanceState == null && Kiriman.terima(this, intent)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() = mundur()
        })

        val didukung = WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER) &&
            (WebViewCompat.getCurrentWebViewPackage(this)?.versionName?.substringBefore('.')?.toIntOrNull() ?: 0) >= 100

        setContent {
            val gelap = Pengaturan.gelap(LocalConfiguration.current)
            var pembuka by rememberSaveable { mutableStateOf(!dariBagikan) }
            LaunchedEffect(gelap, pembuka) {
                val t = android.graphics.Color.TRANSPARENT
                val gaya = if (gelap || pembuka) SystemBarStyle.dark(t) else SystemBarStyle.light(t, t)
                enableEdgeToEdge(gaya, gaya)
            }
            LaunchedEffect(gelap) { jembatan.tema(gelap) }
            val s by Standar.state.collectAsState()
            LaunchedEffect(s.unread, siap) { if (siap) jembatan.lencana(s.unread) }
            val macet by Diagnostik.crashed.collectAsState()

            TemaSundry(gelap) {
                Box(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
                    if (didukung) {
                        key(generasi) {
                            AndroidView(factory = { web ?: buatWeb(gelap).also { web = it } }, modifier = Modifier.fillMaxSize().safeDrawingPadding())
                        }
                    } else WebViewLama()

                    when (layar) {
                        "notif" -> NotifPanel(s) { layar = null }
                        "dukung" -> SupportDialog(s.donation) { layar = null }
                        "bagikan" -> BagikanDialog(s.installedVersion) { layar = null }
                        "lapor" -> ReportDialog { layar = null }
                        "lisensi" -> LayarLisensi { layar = "tentang" }
                        "tentang" -> AboutDialog(s.installedVersion, onSupport = { layar = "dukung" }, onLicenses = { layar = "lisensi" }, onReport = { layar = "lapor" }) { layar = null }
                        null -> if (!pembuka) {
                            val penting = s.important
                            when {
                                macet -> CrashOfferDialog { layar = "lapor" }
                                penting != null -> ImportantDialog(penting)
                                s.showNudge -> NudgeDialog { layar = "dukung" }
                            }
                        }
                    }
                    if (pembuka) Pembuka(siap || !didukung) { pembuka = false }
                }
            }
        }
    }

    @androidx.compose.runtime.Composable
    private fun WebViewLama() {
        Column(Modifier.fillMaxSize().safeDrawingPadding().padding(24.dp), verticalArrangement = Arrangement.spacedBy(16.dp, androidx.compose.ui.Alignment.CenterVertically)) {
            Text(dwi("Perbarui Android System WebView", "Update Android System WebView"), style = MaterialTheme.typography.headlineLarge, color = MaterialTheme.colorScheme.onBackground)
            Text(
                dwi("Olahin memakai komponen ini untuk menjalankan alat-alatnya, dan versi di HP ini sudah terlalu lama. Perbarui, lalu buka Olahin lagi.",
                    "Olahin uses this component to run its tools, and the version on this phone is too old. Update it, then open Olahin again."),
                color = MaterialTheme.colorScheme.onBackground,
            )
            Button(onClick = {
                val paket = WebViewCompat.getCurrentWebViewPackage(this@MainActivity)?.packageName ?: "com.google.android.webview"
                bukaLuar(Uri.parse("https://play.google.com/store/apps/details?id=$paket"))
            }) { Text(dwi("Buka Play Store", "Open Play Store")) }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun buatWeb(gelap: Boolean): WebView {
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
        return WebView(this).apply {
            layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
            setBackgroundColor(if (gelap) 0xFF0E121B.toInt() else 0xFFF5F6F8.toInt())
            overScrollMode = WebView.OVER_SCROLL_NEVER
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                mediaPlaybackRequiresUserGesture = false
                allowFileAccess = false
                allowContentAccess = false
                setGeolocationEnabled(false)
                setSupportMultipleWindows(false)
                @Suppress("DEPRECATION")
                saveFormData = false
            }
            jembatan.pasang(this)
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest) = aset.jawab(request.url)

                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                    val u = request.url
                    if (u.scheme == "https" && u.host == Aset.HOST) return false
                    if (request.hasGesture() && u.scheme in setOf("https", "http", "mailto")) bukaLuar(u)
                    return true
                }

                override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                    Diagnostik.log("WEBVIEW", "Proses halaman berhenti (crash=${detail.didCrash()})")
                    jembatan.penyimpan.batalSemua()
                    pilihan?.onReceiveValue(null)
                    pilihan = null
                    jagaLayar(false)
                    (view.parent as? ViewGroup)?.removeView(view)
                    view.destroy()
                    web = null
                    siap = false
                    generasi++
                    Toast.makeText(this@MainActivity, dwi("Memori HP tidak cukup untuk pekerjaan tadi. Coba berkas yang lebih kecil.", "Not enough memory for that job. Try a smaller file."), Toast.LENGTH_LONG).show()
                    return true
                }
            }
            webChromeClient = object : WebChromeClient() {
                override fun onShowFileChooser(v: WebView, cb: ValueCallback<Array<Uri>>, p: FileChooserParams): Boolean {
                    pilihan?.onReceiveValue(null)
                    pilihan = cb
                    // Bukan GET_CONTENT: pemilih foto Android mengganti nama berkas menjadi angka, padahal nama itu dipakai untuk hasilnya.
                    val i = Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.mode == FileChooserParams.MODE_OPEN_MULTIPLE)
                    val jenis = jenisBerkas(p.acceptTypes)
                    i.type = jenis.singleOrNull() ?: "*/*"
                    if (jenis.size > 1) i.putExtra(Intent.EXTRA_MIME_TYPES, jenis.toTypedArray())
                    return runCatching { pemilih.launch(i) }.onFailure {
                        pilihan = null
                        cb.onReceiveValue(null)
                        Toast.makeText(this@MainActivity, dwi("Pemilih berkas tidak ditemukan di HP ini.", "No file picker found on this phone."), Toast.LENGTH_LONG).show()
                    }.isSuccess
                }
            }
            loadUrl("${Aset.ASAL}/?tema=${if (gelap) "gelap" else "terang"}&bahasa=${Pengaturan.bahasa}")
        }
    }

    /** "image/ *,.mkv" -> jenis MIME yang dipahami pemilih berkas. Kosong berarti semua berkas. */
    private fun jenisBerkas(terima: Array<String>?): List<String> {
        val semua = terima.orEmpty().flatMap { it.split(',') }.map { it.trim().lowercase() }.filter { it.isNotEmpty() }
        val mime = semua.mapNotNull { a ->
            when {
                a.startsWith(".") -> MimeTypeMap.getSingleton().getMimeTypeFromExtension(a.drop(1))
                a.contains('/') -> a
                else -> return emptyList()
            }
        }.distinct()
        val luas = mime.filter { it.endsWith("/*") }.map { it.removeSuffix("*") }
        return mime.filter { m -> m.endsWith("/*") || luas.none { m.startsWith(it) } }
    }

    // ------------------------------------------------------------ dipanggil Jembatan
    fun halamanSiap() {
        siap = true
        jembatan.tema(Pengaturan.gelap(resources.configuration))
        jembatan.lencana(Standar.state.value.unread)
        Kiriman.ambil()?.let(jembatan::kabarkan)
    }

    fun bukaLayar(nama: String) {
        if (nama in setOf("notif", "dukung", "tentang", "bagikan")) layar = nama
    }

    fun jagaLayar(ya: Boolean) {
        if (ya) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    }

    suspend fun mintaIzin(nama: String): Boolean {
        if (ContextCompat.checkSelfPermission(this, nama) == PackageManager.PERMISSION_GRANTED) return true
        val d = CompletableDeferred<Boolean>()
        izin?.complete(false)
        izin = d
        pemintaIzin.launch(nama)
        return d.await()
    }

    private val paksaKeluar = Runnable { keluar() }

    private fun mundur() {
        val w = web
        if (w == null || !siap) return keluar()
        // Halaman yang menentukan: alat -> daftar -> keluar. Kalau macet, tetap bisa keluar.
        w.removeCallbacks(paksaKeluar)
        w.postDelayed(paksaKeluar, 1500)
        jembatan.kabarkan(JSONObject().put("ev", "kembali"))
    }

    fun tetap() { web?.removeCallbacks(paksaKeluar) }

    /** Seperti tombol beranda, supaya pekerjaan masih ada kalau Olahin dibuka lagi. */
    fun keluar() {
        tetap()
        moveTaskToBack(true)
    }

    private fun bukaLuar(u: Uri) {
        runCatching { startActivity(Intent(Intent.ACTION_VIEW, u)) }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (Kiriman.terima(this, intent) && siap) Kiriman.ambil()?.let(jembatan::kabarkan)
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        jembatan.tema(Pengaturan.gelap(newConfig))
    }

    override fun onDestroy() {
        jembatan.penyimpan.batalSemua()
        pilihan?.onReceiveValue(null)
        web?.destroy()
        web = null
        super.onDestroy()
    }
}
