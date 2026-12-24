package com.musacmyk.sundry.ui

import android.provider.Settings
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.musacmyk.sundry.standar.StandarConfig
import kotlin.math.pow

private val KOBALT = Color(0xFF2747C7)
private val KUNING = Color(0xFFFFC94A)
private const val LAMA = 1500

/**
 * Empat bentuk yang tercecer berkumpul menjadi tanda Sundry ("aneka barang kecil"), lalu namanya muncul.
 * Ketukan melewatinya. Kalau animasi dimatikan di pengaturan HP, hanya gambar akhirnya yang tampil sebentar.
 */
@Composable
fun Pembuka(siap: Boolean, onSelesai: () -> Unit) {
    val context = LocalContext.current
    val ukur = rememberTextMeasurer()
    val t = remember { Animatable(0f) }
    val hilang = remember { Animatable(0f) }
    var lewati by remember { mutableStateOf(false) }
    var tamat by remember { mutableStateOf(false) }

    LaunchedEffect(lewati) {
        val tenang = Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f
        // Bingkai pertama lambat karena halaman sedang disiapkan; mulai setelahnya supaya gerakannya terlihat utuh.
        if (!lewati && !tenang) repeat(3) { withFrameNanos { } }
        if (lewati || tenang) t.snapTo(1f) else t.animateTo(1f, tween(LAMA, easing = LinearEasing))
        tamat = true
    }
    // Halaman di bawahnya harus sudah siap, tetapi jangan pernah menahan pengguna lebih dari beberapa detik.
    LaunchedEffect(tamat, siap) {
        if (!tamat) return@LaunchedEffect
        if (!siap) kotlinx.coroutines.delay(4000)
        hilang.animateTo(1f, tween(260))
        onSelesai()
    }

    Canvas(
        Modifier.fillMaxSize().graphicsLayer { alpha = 1f - hilang.value }
            .pointerInput(Unit) { detectTapGestures { lewati = true } }
            .clearAndSetSemantics { contentDescription = StandarConfig.APP_NAME },
    ) {
        drawRect(KOBALT)
        val p = t.value
        val s = 40.dp.toPx()
        val jarak = s * 1.18f / 2 * 1.02f
        val pusat = Offset(size.width / 2, size.height / 2 - 34.dp.toPx())
        val asal = listOf(Offset(-.62f, -.55f), Offset(.6f, -.3f), Offset(-.42f, .5f), Offset(.55f, .62f))
        val akhir = listOf(Offset(-jarak, -jarak), Offset(jarak, -jarak), Offset(-jarak, jarak), Offset(jarak, jarak))
        for (i in 0..3) {
            val k = halus(ruas(p, .04f + i * .07f, .5f + i * .07f))
            val x = pusat.x + asal[i].x * size.width * (1 - k) + akhir[i].x * k
            val y = pusat.y + asal[i].y * size.height * .5f * (1 - k) + akhir[i].y * k
            translate(x, y) { rotate((1 - k) * (if (i % 2 == 0) -150f else 130f), Offset.Zero) { bentuk(i, s) } }
        }
        val n = halus(ruas(p, .62f, .86f))
        if (n > 0) {
            val nama = ukur.measure(StandarConfig.APP_NAME, TextStyle(fontSize = 38.sp, fontWeight = FontWeight.Bold, letterSpacing = (-1).sp))
            val by = ukur.measure(StandarConfig.BYLINE, TextStyle(fontSize = 13.sp))
            val y = pusat.y + s * 1.18f + 22.dp.toPx()
            drawText(nama, Color.White, Offset((size.width - nama.size.width) / 2, y + (1 - n) * 14.dp.toPx()), alpha = n)
            drawText(by, Color.White, Offset((size.width - by.size.width) / 2, y + nama.size.height + 2.dp.toPx()), alpha = n * .78f)
        }
    }
}

private fun ruas(t: Float, a: Float, b: Float) = ((t - a) / (b - a)).coerceIn(0f, 1f)
private fun halus(x: Float) = 1 - (1 - x).pow(4)

/** Lingkaran, kotak, segitiga, dan tanda tambah: urutannya sama dengan ikon aplikasi. */
private fun DrawScope.bentuk(i: Int, s: Float) {
    val h = s / 2
    when (i) {
        0 -> drawCircle(Color.White, h, Offset.Zero)
        1 -> drawRoundRect(KUNING, Offset(-h, -h), Size(s, s), CornerRadius(s * .2f))
        2 -> drawPath(Path().apply { moveTo(0f, -h); lineTo(h, h); lineTo(-h, h); close() }, Color.White)
        else -> {
            val b = s * .34f
            drawRoundRect(Color.White, Offset(-h, -b / 2), Size(s, b), CornerRadius(b * .25f))
            drawRoundRect(Color.White, Offset(-b / 2, -h), Size(b, s), CornerRadius(b * .25f))
        }
    }
}
