plugins {
    id("com.android.application")
}

// Fournis par GitHub Actions ; sans clé, l'AAB est produit non signé.
val keystore: String? = System.getenv("KEYSTORE_FILE")

android {
    namespace = "io.github.brzomar.wodtimer"
    compileSdk = 36

    defaultConfig {
        // Définitif : ne peut plus changer une fois l'appli créée dans la Play Console.
        applicationId = "io.github.brzomar.wodtimer"
        minSdk = 26
        targetSdk = 36
        versionCode = (System.getenv("VERSION_CODE") ?: "1").toInt()
        versionName = "1.0"
    }

    signingConfigs {
        if (keystore != null) create("upload") {
            storeFile = file(keystore)
            storeType = "PKCS12"
            storePassword = System.getenv("KEYSTORE_PASSWORD")
            keyAlias = "upload"
            keyPassword = System.getenv("KEYSTORE_PASSWORD")
        }
    }

    buildTypes {
        release {
            if (keystore != null) signingConfig = signingConfigs.getByName("upload")
        }
    }
}

dependencies {
    implementation("com.google.androidbrowserhelper:androidbrowserhelper:2.8.0")
}
