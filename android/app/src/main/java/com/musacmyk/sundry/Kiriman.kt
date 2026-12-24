package com.musacmyk.sundry

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.OpenableColumns
import android.webkit.MimeTypeMap
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

/** Berkas atau teks dari menu Bagikan aplikasi lain. Isinya dibaca langsung dari aplikasi pengirim, tidak disalin. */
object Kiriman {
    data class Berkas(val id: String, val uri: Uri, val nama: String, val mime: String, val ukuran: Long)

    private var berkas: List<Berkas> = emptyList()
    private var teks: String? = null
    private var baru = false

    @Synchronized
    fun cari(id: String) = berkas.firstOrNull { it.id == id }

    /** true kalau intent memang membawa sesuatu. */
    @Synchronized
    fun terima(context: Context, intent: Intent?): Boolean {
        if (intent?.action != Intent.ACTION_SEND && intent?.action != Intent.ACTION_SEND_MULTIPLE) return false
        val daftar = if (intent.action == Intent.ACTION_SEND_MULTIPLE) banyak(intent) else listOfNotNull(satu(intent))
        val sah = daftar.filter { it.scheme == "content" && it.authority != "${context.packageName}.files" }.take(50)
        berkas = sah.map { baca(context, it, intent.type) }
        teks = if (berkas.isEmpty()) intent.getCharSequenceExtra(Intent.EXTRA_TEXT)?.toString()?.take(2_000_000) else null
        baru = berkas.isNotEmpty() || !teks.isNullOrEmpty()
        return baru
    }

    /** Pesan untuk halaman web, sekali saja. */
    @Synchronized
    fun ambil(): JSONObject? {
        if (!baru) return null
        baru = false
        val a = JSONArray()
        berkas.forEach {
            a.put(JSONObject().put("url", "${Aset.ASAL}/${Aset.KIRIMAN}${it.id}").put("nama", it.nama).put("mime", it.mime).put("ukuran", it.ukuran))
        }
        return JSONObject().put("ev", "masuk").put("berkas", a).apply { teks?.let { put("teks", it) } }
    }

    @Suppress("DEPRECATION")
    private fun satu(i: Intent): Uri? =
        if (Build.VERSION.SDK_INT >= 33) i.getParcelableExtra(Intent.EXTRA_STREAM, Uri::class.java) else i.getParcelableExtra(Intent.EXTRA_STREAM)

    @Suppress("DEPRECATION")
    private fun banyak(i: Intent): List<Uri> =
        (if (Build.VERSION.SDK_INT >= 33) i.getParcelableArrayListExtra(Intent.EXTRA_STREAM, Uri::class.java) else i.getParcelableArrayListExtra(Intent.EXTRA_STREAM)).orEmpty()

    private fun baca(context: Context, uri: Uri, jenisIntent: String?): Berkas {
        var nama: String? = null
        var ukuran = 0L
        runCatching {
            context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE), null, null, null)?.use { c ->
                if (c.moveToFirst()) {
                    nama = c.getString(0)
                    if (!c.isNull(1)) ukuran = c.getLong(1)
                }
            }
        }
        val dariNama = nama?.substringAfterLast('.', "")?.lowercase()?.let { MimeTypeMap.getSingleton().getMimeTypeFromExtension(it) }
        val mime = (runCatching { context.contentResolver.getType(uri) }.getOrNull() ?: jenisIntent)
            ?.takeIf { !it.contains('*') && it != "application/octet-stream" } ?: dariNama ?: "application/octet-stream"
        val akhir = nama ?: ("berkas." + (MimeTypeMap.getSingleton().getExtensionFromMimeType(mime) ?: "bin"))
        return Berkas(UUID.randomUUID().toString(), uri, akhir, mime, ukuran)
    }
}
