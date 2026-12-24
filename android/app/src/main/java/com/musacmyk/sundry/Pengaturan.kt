package com.musacmyk.sundry

import android.content.Context
import android.content.SharedPreferences
import android.content.res.Configuration
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue

/** Tema dan bahasa. Satu-satunya sumber: halaman web menerimanya lewat alamat awal dan Jembatan. */
object Pengaturan {
    private lateinit var prefs: SharedPreferences

    var bahasa by mutableStateOf("id")
        private set

    /** null = ikuti tema HP, sampai pengguna memilih sendiri. */
    var pilihanGelap by mutableStateOf<Boolean?>(null)
        private set

    fun init(context: Context) {
        if (::prefs.isInitialized) return
        prefs = context.applicationContext.getSharedPreferences("pengaturan", Context.MODE_PRIVATE)
        bahasa = prefs.getString("bahasa", "id") ?: "id"
        pilihanGelap = if (prefs.contains("gelap")) prefs.getBoolean("gelap", false) else null
    }

    fun gelap(c: Configuration): Boolean =
        pilihanGelap ?: (c.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES)

    fun aturGelap(v: Boolean) {
        pilihanGelap = v
        prefs.edit().putBoolean("gelap", v).apply()
    }

    fun aturBahasa(v: String) {
        bahasa = if (v == "en") "en" else "id"
        prefs.edit().putString("bahasa", bahasa).apply()
    }
}

/** Teks dua bahasa, ditulis di tempat pemakaiannya. */
fun dwi(id: String, en: String): String = if (Pengaturan.bahasa == "en") en else id
