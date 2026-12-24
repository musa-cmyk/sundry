package com.musacmyk.sundry

import android.content.Context
import android.net.Uri
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream
import java.io.IOException
import java.io.InputStream

/**
 * Menyajikan halaman dan mesin alat dari dalam APK di alamat khusus yang disediakan Android untuk itu.
 * Semua alamat lain ditolak, jadi halaman alat tidak bisa menghubungi internet sama sekali.
 */
class Aset(private val context: Context) {
    private val csp: String by lazy { context.assets.open("web/csp.txt").bufferedReader().use { it.readText().trim() } }

    fun jawab(uri: Uri): WebResourceResponse? {
        if (uri.scheme == "blob" || uri.scheme == "data") return null
        if (uri.scheme != "https" || uri.host != HOST) return tolak(403)
        val jalur = uri.path.orEmpty().trimStart('/')
        if (jalur.startsWith(KIRIMAN)) return kiriman(jalur.removePrefix(KIRIMAN))
        if (jalur.split('/').any { it == ".." }) return tolak(400)
        val ada = buka(jalur)
        // Alamat alat (misalnya /pdf/merge-pdf) dibuka oleh index.html; berkas yang tidak ada tetap 404.
        if (ada == null && jalur.substringAfterLast('/').contains('.')) return tolak(404)
        val nama = if (ada == null) "index.html" else jalur
        val isi = ada ?: buka("index.html") ?: return tolak(404)
        return balas(isi, mime(nama), abadi = nama.startsWith("assets/"))
    }

    private fun buka(jalur: String): InputStream? =
        if (jalur.isEmpty()) null else try { context.assets.open("web/$jalur") } catch (_: IOException) { null }

    private fun kiriman(id: String): WebResourceResponse {
        val b = Kiriman.cari(id) ?: return tolak(404)
        val isi = runCatching { context.contentResolver.openInputStream(b.uri) }.getOrNull() ?: return tolak(404)
        return balas(isi, b.mime, abadi = false)
    }

    private fun balas(isi: InputStream, mime: String, abadi: Boolean) = WebResourceResponse(
        mime, if (mime.startsWith("text/") || mime.endsWith("json")) "utf-8" else null, 200, "OK",
        mapOf(
            "Content-Security-Policy" to csp,
            "X-Content-Type-Options" to "nosniff",
            "Cache-Control" to if (abadi) "max-age=31536000, immutable" else "no-cache",
        ),
        isi,
    )

    private fun tolak(kode: Int) =
        WebResourceResponse("text/plain", "utf-8", kode, "Ditolak", emptyMap(), ByteArrayInputStream(ByteArray(0)))

    private fun mime(nama: String) = when (nama.substringAfterLast('.').lowercase()) {
        "html" -> "text/html"
        "js", "mjs" -> "text/javascript"
        "css" -> "text/css"
        "json" -> "application/json"
        "wasm" -> "application/wasm"
        "txt" -> "text/plain"
        "svg" -> "image/svg+xml"
        "png" -> "image/png"
        "woff2" -> "font/woff2"
        "ttf" -> "font/ttf"
        else -> "application/octet-stream"
    }

    companion object {
        const val HOST = "appassets.androidplatform.net"
        const val ASAL = "https://$HOST"
        const val KIRIMAN = "kiriman/"
    }
}
