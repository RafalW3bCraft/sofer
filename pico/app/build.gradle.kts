plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "tech.aisofer.spatial"
    compileSdk = 35
    defaultConfig {
        applicationId = "tech.aisofer.spatial"
        minSdk = 35
        targetSdk = 35
        versionCode = 1
        versionName = "0.1"
        ndk { abiFilters.add("arm64-v8a") }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
    kotlinOptions { jvmTarget = "11" }
    buildFeatures { compose = true }
}

// Package the same lesson file used by the web client. The reader explicitly
// selects the three original lessons and ignores the candidate curriculum.
val stageLessons by tasks.registering(Sync::class) {
    from(rootProject.file("../client/src/content/lessons.json"))
    into(layout.buildDirectory.dir("generated/soferAssets"))
}
android.sourceSets.getByName("main").assets.srcDir(stageLessons.map { it.destinationDir })
tasks.named("preBuild") { dependsOn(stageLessons) }

dependencies {
    implementation(platform("com.pico.spatial:bom:6.3.4"))
    implementation("com.pico.spatial.core:core:6.3.4")
    implementation("com.pico.spatial.ui:platform")
    implementation("com.pico.spatial.ui:foundation")
    implementation("com.pico.spatial.ui:design")
}

configurations.configureEach {
    // PICO supplies spatial-aware replacements for these Compose artifacts.
    exclude("androidx.compose.ui", "ui")
    exclude("androidx.compose.ui", "ui-graphics")
    exclude("androidx.compose.ui", "ui-text")
    exclude("androidx.compose.foundation", "foundation")
}

dependencies {
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303")
}
tasks.withType<Test>().configureEach {
    systemProperty("sofer.lessons", rootProject.file("../client/src/content/lessons.json"))
}
