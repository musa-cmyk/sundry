package com.musacmyk.sundry.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

/** Palet yang sama dengan halaman alat (web/src/config/muiConfig.ts). */
private val Terang = lightColorScheme(
    primary = Color(0xFF2747C7), onPrimary = Color.White, primaryContainer = Color(0xFFE6EBFB), onPrimaryContainer = Color(0xFF14265F),
    background = Color(0xFFF5F6F8), onBackground = Color(0xFF141A29), surface = Color.White, onSurface = Color(0xFF141A29),
    surfaceVariant = Color(0xFFECEEF3), onSurfaceVariant = Color(0xFF5A6274), outline = Color(0xFFC5CAD6), outlineVariant = Color(0xFFDDE1E9),
    error = Color(0xFFB3261E), errorContainer = Color(0xFFFBEBE9), onErrorContainer = Color(0xFF8C1D18),
)
private val Gelap = darkColorScheme(
    primary = Color(0xFFA9BBFF), onPrimary = Color(0xFF0E1840), primaryContainer = Color(0xFF222C4E), onPrimaryContainer = Color(0xFFDDE4FF),
    background = Color(0xFF0E121B), onBackground = Color(0xFFE8EBF3), surface = Color(0xFF161B27), onSurface = Color(0xFFE8EBF3),
    surfaceVariant = Color(0xFF1E2432), onSurfaceVariant = Color(0xFF9AA3B7), outline = Color(0xFF3A4256), outlineVariant = Color(0xFF2A3142),
    error = Color(0xFFFFB0A6), errorContainer = Color(0xFF45201C), onErrorContainer = Color(0xFFFFDAD5),
)
private val Huruf = Typography().let {
    it.copy(
        headlineLarge = TextStyle(fontWeight = FontWeight.Bold, fontSize = 28.sp, lineHeight = 32.sp, letterSpacing = (-0.6).sp),
        titleLarge = TextStyle(fontWeight = FontWeight.Bold, fontSize = 20.sp, lineHeight = 26.sp, letterSpacing = (-0.2).sp),
    )
}

@Composable
fun TemaSundry(gelap: Boolean, isi: @Composable () -> Unit) =
    MaterialTheme(colorScheme = if (gelap) Gelap else Terang, typography = Huruf, content = isi)
