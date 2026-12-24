plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.musacmyk.sundry"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.musacmyk.sundry"
        minSdk = 26 // Android 8.0
        targetSdk = 35
        versionCode = providers.gradleProperty("buildNumber").getOrElse("1").toInt()
        versionName = "1.0." + providers.gradleProperty("buildNumber").getOrElse("0")
    }

    // Satu kunci tetap dari GitHub Secrets, supaya setiap versi baru bisa menimpa versi lama.
    // Tanpa kunci, APK rilis dibiarkan tidak bertanda tangan: tidak pernah memakai kunci debug.
    val kunci = System.getenv("SUNDRY_KEYSTORE")?.let { file(it) }?.takeIf { it.exists() }
    signingConfigs {
        if (kunci != null) create("sundry") {
            storeFile = kunci
            storeType = "pkcs12"
            storePassword = System.getenv("SUNDRY_KEY_PASS")
            keyAlias = System.getenv("SUNDRY_KEY_ALIAS")
            keyPassword = System.getenv("SUNDRY_KEY_PASS")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.findByName("sundry")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures {
        compose = true
        buildConfig = true
    }
    dependenciesInfo { includeInApk = false }
    lint {
        checkReleaseBuilds = false
        abortOnError = false
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2024.12.01"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-core")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
}

/**
 * Daftar pustaka yang ikut di dalam APK, untuk digabung ke THIRD_PARTY_LICENSES oleh web/scripts/sundry/lisensi.mjs.
 * Lisensinya dibaca dari POM masing-masing; yang tidak dikenal membuat build gagal.
 */
tasks.register("daftarPustaka") {
    val keluar = layout.buildDirectory.file("pustaka.json")
    outputs.file(keluar)
    outputs.upToDateWhen { false }
    doLast {
        val ids = configurations.getByName("releaseRuntimeClasspath").incoming.resolutionResult.allComponents
            .mapNotNull { it.id as? org.gradle.api.artifacts.component.ModuleComponentIdentifier }
        val pom = dependencies.createArtifactResolutionQuery().forComponents(ids)
            .withArtifacts(org.gradle.maven.MavenModule::class.java, org.gradle.maven.MavenPomArtifact::class.java).execute()
        val baris = pom.resolvedComponents.mapNotNull { c ->
            val id = c.id as org.gradle.api.artifacts.component.ModuleComponentIdentifier
            val f = c.getArtifacts(org.gradle.maven.MavenPomArtifact::class.java).filterIsInstance<org.gradle.api.artifacts.result.ResolvedArtifactResult>().firstOrNull()?.file
            val x = f?.readText().orEmpty()
            if (Regex("<packaging>\\s*pom\\s*</packaging>").containsMatchIn(x)) return@mapNotNull null
            val nama = Regex("<license>.*?<name>(.*?)</name>", RegexOption.DOT_MATCHES_ALL).find(x)?.groupValues?.get(1)?.trim().orEmpty()
            val lisensi = when {
                nama.contains("Apache", true) -> "Apache-2.0"
                nama.equals("MIT", true) || nama.contains("MIT License", true) -> "MIT"
                // POM-nya memakai induk com.google.guava:guava-parent, yang berlisensi Apache-2.0.
                id.group == "com.google.guava" -> "Apache-2.0"
                else -> "TIDAK DIKENAL ($nama)"
            }
            val hak = if (id.group.startsWith("androidx")) "The Android Open Source Project" else if (id.group.startsWith("org.jetbrains")) "JetBrains s.r.o." else "the respective authors"
            """{"nama":"${id.group}:${id.module}","versi":"${id.version}","lisensi":"$lisensi","situs":"https://mvnrepository.com/artifact/${id.group}/${id.module}/${id.version}","teks":"Copyright $hak. Licensed under $lisensi. https://www.apache.org/licenses/LICENSE-2.0"}"""
        }
        keluar.get().asFile.apply { parentFile.mkdirs() }.writeText(baris.distinct().sorted().joinToString(",\n", "[\n", "\n]\n"))
        println("${baris.size} pustaka Android")
    }
}
