package com.musacmyk.sundry.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.musacmyk.sundry.dwi
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/** Tentang > Lisensi komponen: isi THIRD_PARTY_LICENSES.txt yang dibuat saat build. */
@Composable
fun LayarLisensi(onTutup: () -> Unit) {
    val context = LocalContext.current
    BackHandler(onBack = onTutup)
    val bagian by produceState(emptyList<String>()) {
        value = withContext(Dispatchers.IO) {
            runCatching { context.assets.open("web/THIRD_PARTY_LICENSES.txt").bufferedReader().use { it.readText() }.split(Regex("\n\\s*\n")) }.getOrDefault(emptyList())
        }
    }
    Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
        Column(Modifier.safeDrawingPadding()) {
            Row(Modifier.padding(start = 20.dp, end = 8.dp, top = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(dwi("Lisensi komponen", "Component licences"), style = MaterialTheme.typography.titleLarge, modifier = Modifier.weight(1f))
                TextButton(onClick = onTutup) { Text(dwi("Tutup", "Close")) }
            }
            LazyColumn(contentPadding = PaddingValues(20.dp)) {
                items(bagian) { Text(it.replace(Regex("={20,}\n?"), ""), fontSize = 12.sp, lineHeight = 17.sp, modifier = Modifier.padding(bottom = 10.dp)) }
            }
        }
    }
}
