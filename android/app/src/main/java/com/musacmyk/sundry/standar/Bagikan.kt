package com.musacmyk.sundry.standar

import android.content.ClipData
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import androidx.core.content.FileProvider
import com.musacmyk.sundry.dwi
import com.musacmyk.sundry.MainActivity
import java.io.File

/** Passing Sundry on to a friend: the installed APK itself, or a link that downloads the newest one. */
object Bagikan {
    /** Same address for every release (the release job always uploads the APK under this fixed name). */
    const val LINK = "${StandarConfig.REPO_URL}/releases/latest/download/Sundry.apk"

    private fun dir(context: Context) = File(context.cacheDir, "bagikan")

    private fun installed(context: Context) = File(context.applicationInfo.sourceDir)

    fun apkSize(context: Context): Long = installed(context).length()

    /** Copies the installed APK under a friendly name (receiving apps read it from there). Slow: call off the main thread. */
    fun prepareApk(context: Context, version: String): File {
        val src = installed(context)
        val out = File(dir(context), "Sundry-$version.apk")
        if (out.length() == src.length()) return out
        dir(context).deleteRecursively()
        dir(context).mkdirs()
        val part = File(dir(context), "salin.part")
        src.copyTo(part, overwrite = true)
        check(part.renameTo(out)) { "rename" }
        return out
    }

    fun sendApk(context: Context, apk: File) {
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.files", apk)
        open(
            context,
            Intent(Intent.ACTION_SEND).apply {
                type = "application/vnd.android.package-archive"
                putExtra(Intent.EXTRA_STREAM, uri)
                clipData = ClipData.newRawUri(apk.name, uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            },
            dwi("Kirim aplikasi Sundry", "Send the Sundry app"),
        )
    }

    fun sendLink(context: Context) {
        val text = dwi(
            "Sundry, alat harian untuk gambar, PDF, video, audio, dan teks. Gratis dan bisa dipakai tanpa internet (Android 8 ke atas).\n\n" +
                "Ketuk untuk mengunduh:\n$LINK\n\nSetelah selesai, buka berkasnya lalu izinkan \"Instal dari sumber ini\".",
            "Sundry, everyday tools for images, PDF, video, audio and text. Free, and it works offline (Android 8 and up).\n\n" +
                "Tap to download:\n$LINK\n\nWhen it finishes, open the file and allow \"Install from this source\".",
        )
        open(context, Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), dwi("Kirim link Sundry", "Send the Sundry link"))
    }

    private fun open(context: Context, send: Intent, title: String) {
        val chooser = Intent.createChooser(send, title)
            // Sundry accepts shared links itself; it makes no sense as a destination here.
            .putExtra(Intent.EXTRA_EXCLUDE_COMPONENTS, arrayOf(ComponentName(context, MainActivity::class.java)))
        context.startActivity(chooser)
    }

    /** The copy is as big as the app: drop it a day after it was last needed. */
    fun clean(context: Context) {
        val newest = dir(context).listFiles()?.maxOfOrNull { it.lastModified() } ?: return
        if (System.currentTimeMillis() - newest > 24 * 60 * 60 * 1000L) dir(context).deleteRecursively()
    }
}
