package com.musacmyk.sundry

import android.Manifest
import android.content.ClipData
import android.content.ClipboardManager
import android.content.ComponentName
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.PersistableBundle
import android.util.Base64
import android.webkit.WebView
import androidx.lifecycle.lifecycleScope
import androidx.webkit.JavaScriptReplyProxy
import androidx.webkit.WebViewCompat
import com.musacmyk.sundry.standar.Diagnostik
import com.musacmyk.sundry.standar.Standar
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject

/**
 * Perintah dari halaman web. Android hanya menyuntikkan jembatan ini ke halaman yang berasal dari APK
 * (daftar asal di [pasang]), dan pesan dari bingkai lain diabaikan.
 */
class Jembatan(private val act: MainActivity) {
    private var proxy: JavaScriptReplyProxy? = null
    val penyimpan = Penyimpan(act)

    /** Halaman sudah siap menerima kejadian. */
    val siap get() = proxy != null

    fun pasang(web: WebView) {
        proxy = null
        WebViewCompat.addWebMessageListener(web, "SundryBridge", setOf(Aset.ASAL)) { _, pesan, asal, utama, balas ->
            if (!utama || asal.toString() != Aset.ASAL) return@addWebMessageListener
            val p = runCatching { JSONObject(pesan.data.orEmpty()) }.getOrNull() ?: return@addWebMessageListener
            act.lifecycleScope.launch {
                val jawab = try {
                    kerjakan(p, balas)
                } catch (e: Penyimpan.Galat) {
                    JSONObject().put("galat", e.message)
                } catch (e: Throwable) {
                    Diagnostik.log("JEMBATAN", "${p.optString("cmd")}: ${e.message}", e)
                    JSONObject().put("galat", dwi("Tindakan ini gagal. Coba lagi.", "That did not work. Try again."))
                }
                runCatching { balas.postMessage(jawab.put("id", p.optInt("id")).toString()) }
            }
        }
    }

    fun kabarkan(kejadian: JSONObject) {
        runCatching { proxy?.postMessage(kejadian.toString()) }
    }

    fun lencana(jumlah: Int) = kabarkan(JSONObject().put("ev", "lencana").put("jumlah", jumlah))
    fun tema(gelap: Boolean) = kabarkan(JSONObject().put("ev", "tema").put("gelap", gelap))

    private suspend fun kerjakan(p: JSONObject, balas: JavaScriptReplyProxy): JSONObject {
        val ok = JSONObject()
        when (p.optString("cmd")) {
            "siap" -> {
                proxy = balas
                act.halamanSiap()
            }
            "layar" -> act.bukaLayar(p.optString("layar"))
            "tema" -> Pengaturan.aturGelap(p.optBoolean("gelap"))
            "bahasa" -> Pengaturan.aturBahasa(p.optString("bahasa"))
            "sukses" -> Standar.recordSuccess()
            "sibuk" -> act.jagaLayar(p.optBoolean("ya"))
            "keluar" -> act.keluar()
            "tetap" -> act.tetap()
            "simpanMulai" -> {
                val unduhan = p.optString("tujuan") == "unduhan"
                if (unduhan && Build.VERSION.SDK_INT < 29 && !act.mintaIzin(Manifest.permission.WRITE_EXTERNAL_STORAGE)) {
                    throw Penyimpan.Galat(dwi("Izinkan akses penyimpanan supaya hasilnya bisa disimpan.", "Allow storage access so the result can be saved."))
                }
                val sid = withContext(Dispatchers.IO) { penyimpan.mulai(p.getString("nama"), p.optString("mime"), p.optLong("ukuran"), unduhan) }
                ok.put("sid", sid)
            }
            "simpanPotong" -> withContext(Dispatchers.IO) { penyimpan.tulis(p.getString("sid"), Base64.decode(p.getString("isi"), Base64.DEFAULT)) }
            "simpanSelesai" -> {
                val h = withContext(Dispatchers.IO) { penyimpan.selesai(p.getString("sid")) }
                ok.put("nama", h.nama).put("uri", h.uri.toString())
            }
            "simpanBatal" -> withContext(Dispatchers.IO) { penyimpan.batal(p.getString("sid")) }
            "bukaBerkas" -> {
                val uri = milikSendiri(p.getString("uri"))
                val i = Intent(Intent.ACTION_VIEW).setDataAndType(uri, act.contentResolver.getType(uri) ?: p.optString("mime"))
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                if (runCatching { act.startActivity(i) }.isFailure) {
                    throw Penyimpan.Galat(dwi("Belum ada aplikasi untuk membuka berkas ini. Berkasnya tetap tersimpan di Download/Olahin.", "No app can open this file. It is still saved in Download/Olahin."))
                }
            }
            "bagikan" -> {
                val uri = milikSendiri(p.getString("uri"))
                val i = Intent(Intent.ACTION_SEND).setType(act.contentResolver.getType(uri) ?: p.optString("mime")).putExtra(Intent.EXTRA_STREAM, uri)
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                i.clipData = ClipData.newRawUri(null, uri)
                act.startActivity(
                    Intent.createChooser(i, null).putExtra(Intent.EXTRA_EXCLUDE_COMPONENTS, arrayOf(ComponentName(act, MainActivity::class.java))),
                )
            }
            "salinTeks" -> {
                val teks = p.getString("teks")
                // Lewat batas ini Android menutup aplikasinya, jadi arahkan ke Simpan.
                if (teks.length > 400_000) throw Penyimpan.Galat(dwi("Teksnya terlalu panjang untuk disalin. Pakai Simpan.", "The text is too long to copy. Use Save."))
                val isi = ClipData.newPlainText("Olahin", teks)
                if (p.optBoolean("rahasia")) {
                    // Android 13 ke atas menyembunyikan isinya di pratinjau papan klip.
                    isi.description.extras = PersistableBundle().apply { putBoolean("android.content.extra.IS_SENSITIVE", true) }
                }
                klip().setPrimaryClip(isi)
            }
            "salinBerkas" -> klip().setPrimaryClip(ClipData.newUri(act.contentResolver, "Olahin", milikSendiri(p.getString("uri"))))
            "tempel" -> ok.put("teks", klip().primaryClip?.takeIf { it.itemCount > 0 }?.getItemAt(0)?.coerceToText(act)?.toString().orEmpty().take(2_000_000))
        }
        return ok
    }

    private fun klip() = act.getSystemService(ClipboardManager::class.java)

    /** Hanya berkas yang ditulis Olahin sendiri yang boleh dibuka atau dibagikan dari halaman. */
    private fun milikSendiri(s: String): Uri {
        val u = Uri.parse(s)
        require(u.scheme == "content" && (u.authority == "${act.packageName}.files" || u.authority == "media")) { "uri" }
        return u
    }
}
