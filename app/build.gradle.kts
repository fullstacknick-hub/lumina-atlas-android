import groovy.json.JsonOutput
import groovy.json.JsonSlurper
import org.gradle.api.DefaultTask
import org.gradle.api.GradleException
import org.gradle.api.file.DirectoryProperty
import org.gradle.api.provider.Property
import org.gradle.api.tasks.CacheableTask
import org.gradle.api.tasks.Input
import org.gradle.api.tasks.InputDirectory
import org.gradle.api.tasks.OutputDirectory
import org.gradle.api.tasks.PathSensitive
import org.gradle.api.tasks.PathSensitivity
import org.gradle.api.tasks.TaskAction
import java.util.Properties

plugins {
    id("com.android.application")
}

// The signing key lives outside the project. Without it the release build is left unsigned.
val signing = Properties().apply {
    val f = File(System.getProperty("user.home"), ".lumina-atlas/keystore.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}

android {
    namespace = "app.lumina.atlas"
    compileSdk = 37

    defaultConfig {
        applicationId = "app.lumina.atlas"
        minSdk = 31
        targetSdk = 37
        versionCode = 1
        versionName = "1.0.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    signingConfigs {
        if (signing.containsKey("storeFile")) create("release") {
            storeFile = file(signing.getProperty("storeFile"))
            storePassword = signing.getProperty("storePassword")
            keyAlias = signing.getProperty("keyAlias")
            keyPassword = signing.getProperty("keyPassword")
        }
    }

    buildTypes {
        debug { applicationIdSuffix = ".debug" }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
            signingConfig = signingConfigs.findByName("release")
        }
    }

    buildFeatures { buildConfig = true }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    // pictures and fonts are compressed already
    androidResources { noCompress += "webp" }
}

androidComponents {
    onVariants { variant ->
        val task = tasks.register<BundleWeb>("bundleWeb${variant.name.replaceFirstChar { it.uppercase() }}") {
            group = "build"
            description = "Joins the files in web/ into the page the app shows"
            web.set(rootProject.layout.projectDirectory.dir("web"))
            debugTools.set(variant.buildType == "debug")
            version.set(android.defaultConfig.versionName!!)
        }
        variant.sources.assets?.addGeneratedSourceDirectory(task, BundleWeb::out)
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.19.1")
    implementation("androidx.activity:activity:1.13.0")
    implementation("androidx.core:core-splashscreen:1.2.0")
    implementation("androidx.webkit:webkit:1.18.0")
    implementation("androidx.exifinterface:exifinterface:1.4.2")

    androidTestImplementation("androidx.test:runner:1.7.0")
    androidTestImplementation("androidx.test:core:1.7.0")
    androidTestImplementation("androidx.test.ext:junit:1.3.0")
}

/**
 * Joins the files in web/ into one page (www/index.html) and one script (www/app.js), and puts the pictures and fonts beside them.
 * It stops when a translation has the wrong number of words or a listed picture is missing.
 */
@CacheableTask
abstract class BundleWeb : DefaultTask() {
    @get:InputDirectory @get:PathSensitive(PathSensitivity.RELATIVE) abstract val web: DirectoryProperty
    @get:Input abstract val debugTools: Property<Boolean>
    @get:Input abstract val version: Property<String>
    @get:OutputDirectory abstract val out: DirectoryProperty

    private fun src(name: String) = File(web.get().asFile, name).readText().replace("\r\n", "\n")

    @TaskAction
    fun bundle() {
        checkLangData()
        val page = src("index.src.html")
            .put("/*SCREENSCSS*/", STYLES.joinToString("\n") { src(it) })
            .put("/*MOTIONCSS*/", src("motion.css"))
        val app = src("core.js")
            .put("/*BUILD*/", "const BUILD={v:${JsonOutput.toJson(version.get())},debug:${debugTools.get()}};")
            .put("/*ICONS*/", src("icons.js"))
            .put("/*PHOTOS*/", photos())
            .put("/*SCREENS*/", phrases() + SCREENS.joinToString("") { src(it) + "\n" })
            .put("/*ACTIONS*/", src("actions.js"))
            .put("/*MOTION*/", LAST.joinToString("\n") { src(it) })
            // the test build lets the tests look inside
            .put("/*START*/", if (debugTools.get()) src("debug.js") else "")
        val www = File(out.get().asFile, "www")
        www.deleteRecursively()
        www.mkdirs()
        File(www, "index.html").writeText(page)
        File(www, "app.js").writeText(app)
        File(www, "early.js").writeText(src("early.js"))
        // its licence asks for a copy to go along with the code
        File(web.get().asFile, "paper-shaders.LICENSE.txt").copyTo(File(www, "paper-shaders.LICENSE.txt"), overwrite = true)
        for (dir in listOf("img", "fonts")) File(web.get().asFile, dir).copyRecursively(File(www, dir), overwrite = true)
    }

    private fun String.put(mark: String, text: String): String {
        if (!contains(mark)) throw GradleException("The mark $mark is missing in index.src.html or core.js")
        return replace(mark, text)
    }

    /** Every language must have the same number of words in each group as the English keys. */
    private fun checkLangData() {
        val start = Regex("^const TK|^.?[a-zA-Z-]+.?:\\[\\s*$")
        val group = Regex("^'.*\\|")
        val want = mutableListOf<Int>()
        var n = 0; var at = 0; var name = ""
        for (l in src("lang-data.js").split("\n")) {
            if (start.containsMatchIn(l)) { n++; at = 0; name = l.trim() }
            else if (group.containsMatchIn(l)) {
                val c = l.split("|").size
                if (n == 1) want += c
                else if (c != want.getOrNull(at)) throw GradleException("lang-data.js: $name group ${at + 1} has $c entries, expected ${want.getOrNull(at)}")
                at++
            }
        }
    }

    /** lang/&#42;.txt: one topic per file, English first, then one line per language with the same number of entries. */
    private fun phrases(): String {
        val need = listOf("en", "zh-Hans", "zh-Hant", "ja")
        val marks = Regex("#|\\{\\}")
        val files = File(web.get().asFile, "lang").listFiles { f -> f.extension == "txt" }!!.sortedBy { it.name }
        val topics = files.map { f ->
            val lines = f.readText().replace("\r\n", "\n").trim().split("\n")
            val ids = lines.map { it.substringBefore("|") }
            val missing = need - ids.toSet()
            if (missing.isNotEmpty() || ids[0] != "en" || ids.toSet().size != ids.size)
                throw GradleException("lang/${f.name}: missing $missing, or a language is listed twice")
            val count = lines[0].split("|").size
            val holes = marks.findAll(lines[0]).count()
            for (x in lines) if (x.split("|").size != count || marks.findAll(x).count() != holes)
                throw GradleException("lang/${f.name}: ${x.substringBefore("|")} does not match the English line")
            "`" + lines.joinToString("\n").replace("\\", "\\\\").replace("`", "\\`").replace("\${", "\\\${") + "`"
        }
        return "const TX=[\n" + topics.joinToString(",\n") + "];\n"
    }

    /** Credits from ph.json and the tiny placeholder from lqip.json. */
    private fun photos(): String {
        @Suppress("UNCHECKED_CAST") val ph = JsonSlurper().parseText(src("ph.json")) as Map<String, Map<String, Any?>>
        @Suppress("UNCHECKED_CAST") val blur = JsonSlurper().parseText(src("lqip.json")) as Map<String, Any?>
        val rows = ph.map { (key, info) ->
            for (size in listOf("l", "s")) if (!File(web.get().asFile, "img/$size/$key.webp").exists())
                throw GradleException("img/$size/$key.webp is missing: run photos.ps1 -Only $key")
            val row = info.filterKeys { it != "pid" && it != "ar" }.toMutableMap()
            blur[key]?.let { row["q"] = it }
            JsonOutput.toJson(key) + ":" + JsonOutput.toJson(row)
        }
        return "const PH={" + rows.joinToString(",\n") + "};"
    }

    companion object {
        // the order matters: code that runs while loading can only use what comes before it
        val SCREENS = listOf("lang-data.js", "lang.js", "world-data.js", "map.js", "data2.js", "paper-shaders.js", "lumen.js", "weather.js",
            "screens1.js", "screens2.js", "screens3.js", "screens4.js", "screens5.js", "world.js", "routes.js", "reports.js", "community.js",
            "vault.js", "quiet.js", "agent.js", "island.js", "send.js", "camera.js", "notes.js", "phone.js")
        val STYLES = listOf("screens.css", "features.css", "living.css", "light.css", "weather.css", "craft.css", "phone.css")
        val LAST = listOf("motion.js", "touch.js", "back.js")
    }
}
