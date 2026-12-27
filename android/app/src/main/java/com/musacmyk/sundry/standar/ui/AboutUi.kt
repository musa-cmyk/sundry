package com.musacmyk.sundry.standar.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.musacmyk.sundry.dwi
import com.musacmyk.sundry.standar.StandarConfig
import com.musacmyk.sundry.standar.kredit

/** "Tentang": the app's Appropriate Legal Notices (GPL-3.0), incl. the attribution required by NOTICE. */
@Composable
fun AboutDialog(version: String, onSupport: () -> Unit, onLicenses: () -> Unit, onReport: () -> Unit, onClose: () -> Unit) {
    val context = LocalContext.current
    val redup = MaterialTheme.colorScheme.onSurfaceVariant
    AlertDialog(
        onDismissRequest = onClose,
        title = {
            Column {
                Text(StandarConfig.APP_NAME, style = MaterialTheme.typography.headlineLarge)
                Text(dwi("Versi $version", "Version $version"), fontSize = 13.sp, color = redup)
            }
        },
        text = {
            Column(Modifier.heightIn(max = 540.dp).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(kredit(StandarConfig.ATTRIBUTION), fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
                Text(
                    dwi("Alat harian untuk gambar, PDF, video, audio, dan teks. Semua berkas diproses di HP ini dan tidak dikirim ke mana pun. Gratis, tanpa iklan, tanpa pelacakan.",
                        "Everyday tools for images, PDF, video, audio and text. All files are processed on this phone and never sent anywhere. Free, no ads, no tracking."),
                    fontSize = 13.sp, lineHeight = 18.sp, color = redup,
                )
                Text(
                    dwi("Berbasis OmniTools, karya Ibrahima Gaye Coulibaly dan para kontributornya (lisensi MIT).", "Based on OmniTools by Ibrahima Gaye Coulibaly and contributors (MIT licence)."),
                    fontSize = 13.sp, lineHeight = 18.sp, modifier = Modifier.padding(top = 6.dp),
                )
                Text(
                    dwi("Gagasan sebagian alat dari IT Tools karya Corentin Thomasset. Kodenya ditulis sendiri.", "The idea for some tools comes from IT Tools by Corentin Thomasset. The code is our own."),
                    fontSize = 13.sp, lineHeight = 18.sp, modifier = Modifier.padding(top = 4.dp),
                )
                Tautan("OmniTools (GitHub)") { open(context, StandarConfig.UPSTREAM_URL) }
                Tautan("IT Tools (GitHub)") { open(context, "https://github.com/CorentinTh/it-tools") }
                Tautan(dwi("Lisensi komponen", "Component licences"), onLicenses)
                Tautan(dwi("Kode sumber Olahin (GitHub)", "Olahin source code (GitHub)")) { open(context, StandarConfig.REPO_URL) }
                Tautan(dwi("Kode sumber komponen GPL dan LGPL", "Source of GPL and LGPL components")) { open(context, StandarConfig.REPO_URL + "/blob/main/SUMBER.md") }
                Tautan(dwi("Lisensi: GPL-3.0-or-later", "Licence: GPL-3.0-or-later")) { open(context, StandarConfig.LICENSE_URL) }
                Tautan(dwi("Ketentuan tambahan (NOTICE)", "Additional terms (NOTICE)")) { open(context, StandarConfig.NOTICE_URL) }
                Tautan(dwi("☕ Dukung pengembangan", "☕ Support development"), onSupport)
                Tautan(dwi("Laporkan masalah", "Report a problem"), onReport)
                HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant, modifier = Modifier.padding(vertical = 4.dp))
                Text(
                    dwi("Program ini perangkat lunak bebas: Anda boleh membagikan dan/atau mengubahnya di bawah GNU General Public License versi 3 atau yang lebih baru, dengan ketentuan tambahan di NOTICE untuk bagian buatan musa-cmyk. Program ini dibagikan dengan harapan bermanfaat, TANPA JAMINAN apa pun.",
                        "This program is free software: you may redistribute and/or modify it under the GNU General Public License version 3 or later, with the additional terms in NOTICE for the parts made by musa-cmyk. It is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY."),
                    fontSize = 12.sp, lineHeight = 17.sp, color = redup,
                )
            }
        },
        confirmButton = { TextButton(onClick = onClose) { Text(dwi("Tutup", "Close")) } },
        containerColor = MaterialTheme.colorScheme.surface,
    )
}

@Composable
private fun Tautan(label: String, onClick: () -> Unit) {
    TextButton(onClick = onClick, contentPadding = PaddingValues(horizontal = 0.dp)) { Text(label, fontSize = 14.sp) }
}
