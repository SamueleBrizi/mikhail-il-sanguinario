plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Il numero di build arriva da GitHub Actions: ogni compilazione ha una versione più alta,
// così l'APK nuovo si installa sopra quello vecchio senza perdere i salvataggi.
val runNumber = (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInt()
val gameVersion = System.getenv("GAME_VERSION") ?: "2.3.0"

android {
    namespace = "it.samuele.mikhail"
    compileSdk = 34

    defaultConfig {
        applicationId = "it.samuele.mikhail"
        minSdk = 26
        targetSdk = 34
        versionCode = runNumber
        versionName = "$gameVersion ($runNumber)"
    }

    // Chiave fissa inclusa nel progetto: gli aggiornamenti si installano sopra senza disinstallare.
    signingConfigs {
        create("mikhail") {
            storeFile = file("mikhail.keystore")
            storePassword = "mikhail2026"
            keyAlias = "mikhail"
            keyPassword = "mikhail2026"
        }
    }
    buildTypes {
        getByName("debug") { signingConfig = signingConfigs.getByName("mikhail") }
        getByName("release") {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("mikhail")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    lint {
        checkReleaseBuilds = false
        abortOnError = false
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.webkit:webkit:1.11.0")
}
