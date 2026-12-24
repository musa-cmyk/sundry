package com.musacmyk.sundry

import android.content.ContentValues
import android.content.Context
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.webkit.MimeTypeMap
import androidx.core.content.FileProvider
import java.io.File
import java.io.IOException
import java.io.OutputStream
import java.util.UUID

/**
 * Menulis hasil sepotong-sepotong, langsung ke tujuannya, supaya berkas besar tidak memenuhi memori
 * dan tidak perlu ruang dua kali lipat.
 */
class Penyimpan(private val context: Context) {
    data class Hasil(val nama: String, val uri: Uri)
    class Galat(pesan: String) : Exception(pesan)

    private class Sesi(val nama: String, val uri: Uri, val keluar: OutputStream, val selesai: () -> Unit, val buang: () -> Unit)

    private val sesi = HashMap<String, Sesi>()
    private val folderHasil get() = File(context.cacheDir, "hasil")

    @Synchronized
    fun mulai(namaAsli: String, mimeAsli: String, ukuran: Long, unduhan: Boolean): String {
        val nama = namaAsli.replace(Regex("[\\\\/:*?\"<>|\\p{Cntrl}]"), "_").trimStart('.').ifBlank { "sundry" }.take(140)
        val tempat = if (unduhan) Environment.getExternalStorageDirectory() else context.cacheDir
        if (tempat.usableSpace in 1 until ukuran + 20L * 1024 * 1024) throw Galat(penuh())
        // MediaStore menambahkan ekstensi lain kalau jenisnya tidak cocok dengan nama berkas.
        val mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(nama.substringAfterLast('.', "").lowercase()) ?: "application/octet-stream"
        val s = try {
            when {
                !unduhan -> keCache(nama)
                Build.VERSION.SDK_INT >= 29 -> keMediaStore(nama, mime)
                else -> keFolderLama(nama, mimeAsli)
            }
        } catch (e: IOException) {
            throw terjemah(e)
        }
        val id = UUID.randomUUID().toString()
        sesi[id] = s
        return id
    }

    fun tulis(id: String, isi: ByteArray) {
        val s = synchronized(this) { sesi[id] } ?: throw Galat(umum())
        try { s.keluar.write(isi) } catch (e: IOException) { batal(id); throw terjemah(e) }
    }

    fun selesai(id: String): Hasil {
        val s = synchronized(this) { sesi.remove(id) } ?: throw Galat(umum())
        try {
            s.keluar.flush()
            s.keluar.close()
            s.selesai()
        } catch (e: IOException) {
            s.buang()
            throw terjemah(e)
        }
        return Hasil(s.nama, s.uri)
    }

    fun batal(id: String) {
        val s = synchronized(this) { sesi.remove(id) } ?: return
        runCatching { s.keluar.close() }
        runCatching { s.buang() }
    }

    fun batalSemua() = synchronized(this) { sesi.keys.toList() }.forEach(::batal)

    /** Salinan untuk dibagikan dihapus setelah sehari. */
    fun bersihkan() {
        val batas = System.currentTimeMillis() - 24 * 60 * 60 * 1000L
        folderHasil.listFiles()?.filter { it.lastModified() < batas }?.forEach { it.deleteRecursively() }
    }

    private fun keCache(nama: String): Sesi {
        val f = File(File(folderHasil, UUID.randomUUID().toString()).apply { mkdirs() }, nama)
        return Sesi(nama, FileProvider.getUriForFile(context, "${context.packageName}.files", f), f.outputStream().buffered(), {}, { f.parentFile?.deleteRecursively() })
    }

    @androidx.annotation.RequiresApi(29)
    private fun keMediaStore(nama: String, mime: String): Sesi {
        val cr = context.contentResolver
        val uri = cr.insert(
            MediaStore.Downloads.EXTERNAL_CONTENT_URI,
            ContentValues().apply {
                put(MediaStore.MediaColumns.DISPLAY_NAME, nama)
                put(MediaStore.MediaColumns.MIME_TYPE, mime)
                put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/" + FOLDER)
                put(MediaStore.MediaColumns.IS_PENDING, 1)
            },
        ) ?: throw Galat(umum())
        val akhir = cr.query(uri, arrayOf(MediaStore.MediaColumns.DISPLAY_NAME), null, null, null)?.use { if (it.moveToFirst()) it.getString(0) else null } ?: nama
        val keluar = cr.openOutputStream(uri)?.buffered() ?: throw Galat(umum())
        return Sesi(akhir, uri, keluar, {
            cr.update(uri, ContentValues().apply { put(MediaStore.MediaColumns.IS_PENDING, 0) }, null, null)
        }, { cr.delete(uri, null, null) })
    }

    /** Android 8 dan 9. */
    @Suppress("DEPRECATION")
    private fun keFolderLama(nama: String, mime: String): Sesi {
        val dir = File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), FOLDER).apply { mkdirs() }
        val dasar = nama.substringBeforeLast('.', nama)
        val ext = nama.substringAfterLast('.', "").let { if (it.isEmpty()) "" else ".$it" }
        var f = File(dir, nama)
        var n = 1
        while (f.exists()) f = File(dir, "$dasar (${n++})$ext")
        return Sesi(f.name, FileProvider.getUriForFile(context, "${context.packageName}.files", f), f.outputStream().buffered(), {
            MediaScannerConnection.scanFile(context, arrayOf(f.absolutePath), arrayOf(mime), null)
        }, { f.delete() })
    }

    private fun terjemah(e: IOException) =
        Galat(if (generateSequence<Throwable>(e) { it.cause }.any { it.message.orEmpty().contains("ENOSPC") }) penuh() else umum())

    private fun penuh() = dwi("Penyimpanan HP penuh. Hapus beberapa berkas, lalu coba lagi.", "Your phone's storage is full. Delete some files and try again.")
    private fun umum() = dwi("Berkas gagal disimpan. Coba lagi.", "The file could not be saved. Try again.")

    companion object { const val FOLDER = "Sundry" }
}
