package app.lumina.atlas

import androidx.exifinterface.media.ExifInterface
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import android.content.Context
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.IOException
import java.util.zip.ZipEntry
import java.util.zip.ZipInputStream
import java.util.zip.ZipOutputStream

/** What the app keeps, and what it lets out. */
@RunWith(AndroidJUnit4::class)
class StoreTest {
    private val context = ApplicationProvider.getApplicationContext<Context>()
    private val root = File(context.cacheDir, "store-test")
    private lateinit var store: FileStore

    @Before fun open() {
        root.deleteRecursively()
        store = FileStore(File(root, "a"))
    }

    @After fun close() { root.deleteRecursively() }

    private fun FileStore.saved() = all().toSortedMap().toString()
    private fun FileStore.backupBytes() = ByteArrayOutputStream().also { backup(it) }.toByteArray()

    private fun zip(vararg parts: Pair<String, String>) = ByteArrayOutputStream().also { out ->
        ZipOutputStream(out).use { z -> for ((name, text) in parts) { z.putNextEntry(ZipEntry(name)); z.write(text.toByteArray()); z.closeEntry() } }
    }.toByteArray()

    @Test fun keepsTextAndFiles() {
        store.set("lumina-atlas-v2", "{\"n\":1}")
        store.set("lumina-atlas-v2", "{\"n\":2,\"words\":\"早安\\n\\u2028\"}")
        store.put("u_1.webp", "headpicture".toByteArray(), 4)
        val again = FileStore(File(root, "a"))
        assertEquals("{\"n\":2,\"words\":\"早安\\n\\u2028\"}", again.all()["lumina-atlas-v2"])
        assertEquals("picture", again.file("u_1.webp").readText())
        store.delete("lumina-atlas-v2")
        assertTrue(store.all().isEmpty())
    }

    @Test fun refusesNamesThatLeaveItsFolder() {
        for (name in listOf("../x.webp", "a/b.webp", "..", "x.html", "x", "", "x.webp/..", "C:\\x.jpg"))
            assertThrows(name, IllegalArgumentException::class.java) { store.put(name, ByteArray(1), 0) }
    }

    @Test fun clearsOnlyFilesNothingRefersTo() {
        store.put("u_1.webp", ByteArray(3), 0)
        store.put("r_2.m4a", ByteArray(3), 0)
        store.sweep(setOf("r_2.m4a"))
        assertFalse(store.file("u_1.webp").exists())
        assertTrue(store.file("r_2.m4a").exists())
    }

    @Test fun aBackupBringsEverythingBackExceptTheVault() {
        store.set("lumina-atlas-v2", "{\"entries\":[1,2,3]}")
        store.set("lumina-motion", "full")
        store.set(FileStore.VAULT + "Alex", "{\"secret\":1}")
        store.put("u_1.webp", ByteArray(70_000) { it.toByte() }, 0)
        val file = store.backupBytes()
        ZipInputStream(file.inputStream()).use { z -> while (true) { z.nextEntry ?: break; assertFalse("secret" in z.readBytes().decodeToString()) } }

        val other = FileStore(File(root, "b"))
        other.set("lumina-atlas-v2", "{\"entries\":[]}")
        other.set("lumina-old", "x")
        other.set(FileStore.VAULT + "Sam", "{\"mine\":1}")
        other.put("u_9.webp", ByteArray(3), 0)
        other.restore(file.inputStream())
        assertEquals("{\"entries\":[1,2,3]}", other.all()["lumina-atlas-v2"])
        assertEquals("full", other.all()["lumina-motion"])
        assertNull(other.all()["lumina-old"])
        assertNull(other.all()[FileStore.VAULT + "Alex"])
        assertEquals("{\"mine\":1}", other.all()[FileStore.VAULT + "Sam"])
        assertArrayEquals(ByteArray(70_000) { it.toByte() }, other.file("u_1.webp").readBytes())
        assertFalse(other.file("u_9.webp").exists())
    }

    @Test fun aFileThatIsNoBackupChangesNothing() {
        store.set("lumina-atlas-v2", "{\"n\":1}")
        store.put("u_1.webp", ByteArray(3), 0)
        val before = store.saved()
        val good = store.backupBytes()
        val name = "a".repeat(64)
        val manifest = "manifest.json" to "{\"app\":\"lumina-atlas\",\"version\":1}"
        val bad = mapOf(
            "not a zip" to "hello".toByteArray(),
            "another zip" to zip("readme.txt" to "hi"),
            "no manifest" to zip("kv/$name" to "k\n{}"),
            "other app" to zip("manifest.json" to "{\"app\":\"x\",\"version\":1}", "kv/$name" to "k\n{}"),
            "climbs out" to zip(manifest, "media/../../x.webp" to "x"),
            "a vault inside" to zip(manifest, "kv/$name" to FileStore.VAULT + "Alex\n{}"),
            "broken text" to zip(manifest, "kv/$name" to "lumina-atlas-v2\n{\"n\":"),
            "cut short" to good.copyOf(good.size / 2),
            "empty" to ByteArray(0),
        )
        for ((what, bytes) in bad) {
            assertThrows(what, Exception::class.java) { store.restore(bytes.inputStream()) }
            assertEquals(what, before, store.saved())
            assertTrue(what, store.file("u_1.webp").exists())
            assertFalse(what, File(root, "a/restore").exists())
        }
    }

    @Test fun aRestoreThatWasCutOffIsUndone() {
        fun folder(name: String, file: String, text: String) = File(root, "a/$name").apply { mkdirs() }.let { File(it, file).writeText(text) }
        fun names() = File(root, "a").list().orEmpty().sorted()
        store.set("lumina-atlas-v2", "{\"n\":1}")
        store.put("u_1.webp", ByteArray(3), 0)
        val before = store.saved()

        // ended after the photos had changed over, before the text had
        File(root, "a/media").renameTo(File(root, "a/media.old"))
        folder("media", "u_2.webp", "new")
        folder("restore/kv", "x", "new")
        var again = FileStore(File(root, "a"))
        assertEquals(before, again.saved())
        assertTrue(again.file("u_1.webp").exists())
        assertFalse(again.file("u_2.webp").exists())
        assertEquals(listOf("kv", "media"), names())

        // ended while the old text was out of the way
        File(root, "a/media").renameTo(File(root, "a/media.old"))
        folder("media", "u_2.webp", "new")
        File(root, "a/kv").renameTo(File(root, "a/kv.old"))
        again = FileStore(File(root, "a"))
        assertEquals(before, again.saved())
        assertTrue(again.file("u_1.webp").exists())
        assertEquals(listOf("kv", "media"), names())

        // ended while tidying up: the new one stays
        folder("media.old", "u_9.webp", "old")
        folder("kv.old", "x", "old")
        again = FileStore(File(root, "a"))
        assertEquals(before, again.saved())
        assertEquals(listOf("kv", "media"), names())
    }

    @Test fun saysWhyAFileCannotBeRestored() {
        assertThrows(FileStore.NotABackup::class.java) { store.restore("hello".byteInputStream()) }
        assertThrows(FileStore.NotABackup::class.java) { store.restore(zip("readme.txt" to "hi").inputStream()) }
        val gone = object : java.io.InputStream() { override fun read(): Int = throw java.io.IOException("gone") }
        val e = assertThrows(java.io.IOException::class.java) { store.restore(gone) }
        assertFalse(e is FileStore.NotABackup || e is FileStore.NoRoom)
    }

    @Test fun readsPhotosTheWebViewCannot() {
        val bitmap = Bitmap.createBitmap(64, 32, Bitmap.Config.ARGB_8888).apply { eraseColor(Color.RED) }
        val png = ByteArrayOutputStream().also { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }.toByteArray()
        val jpeg = Photos.jpeg("head".toByteArray() + png, 4)
        val out = BitmapFactory.decodeByteArray(jpeg, 0, jpeg.size)
        assertEquals(64, out.width)
        assertEquals(0xD8.toByte(), jpeg[1])
        assertThrows(Exception::class.java) { Photos.jpeg("hello".toByteArray(), 0) }
    }

    @Test fun eachShareHasItsOwnFolder() {
        val exporter = Exporter(context)
        val first = exporter.fileIn(exporter.newShare(), "lumina-photo.jpg").apply { writeText("one") }
        Thread.sleep(5)
        val second = exporter.fileIn(exporter.newShare(), "lumina-photo.jpg").apply { writeText("two") }
        assertEquals("one", first.readText())
        assertFalse(first.path == second.path)
        exporter.tidy(System.currentTimeMillis() + 1)
        assertFalse(first.exists() || second.exists())
        assertEquals("a", File(exporter.fileIn(root, "../../a").path).name.takeLast(1))
        assertFalse(".." in exporter.fileIn(root, "../../a").name.split('/'))
    }

    @Test fun aSharedPhotoCarriesNoPlaceAndNoCamera() {
        val from = File(root, "in.jpg").apply { parentFile!!.mkdirs() }
        val to = File(root, "out.jpg")
        val bitmap = Bitmap.createBitmap(400, 200, Bitmap.Config.ARGB_8888)
        for (x in 0 until 200) for (y in 0 until 200) bitmap.setPixel(x, y, Color.RED)
        from.outputStream().use { bitmap.compress(Bitmap.CompressFormat.JPEG, 95, it) }
        ExifInterface(from).apply {
            setLatLong(48.8584, 2.2945)
            setAttribute(ExifInterface.TAG_MAKE, "TestCam")
            setAttribute(ExifInterface.TAG_DATETIME_ORIGINAL, "2026:11:15 09:41:00")
            setAttribute(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_ROTATE_90.toString())
            saveAttributes()
        }
        assertTrue(ExifInterface(from).latLong != null)
        Photos.clean(from, to)
        val exif = ExifInterface(to)
        assertNull(exif.latLong)
        assertNull(exif.getAttribute(ExifInterface.TAG_MAKE))
        assertNull(exif.getAttribute(ExifInterface.TAG_DATETIME_ORIGINAL))
        // turned upright by its own pixels now: the red half is on top
        val out = BitmapFactory.decodeFile(to.path)
        assertEquals(200, out.width)
        assertEquals(400, out.height)
        assertTrue(Color.red(out.getPixel(100, 40)) > 180 && Color.red(out.getPixel(100, 360)) < 60)
    }

    @Test fun theVaultKeyStaysTheSameAndCannotBeReadOut() {
        val code = ByteArray(32) { it.toByte() }
        val mixed = VaultKey.mix(code)
        assertArrayEquals(mixed, VaultKey.mix(code))
        assertFalse(mixed.contentEquals(code))
        assertFalse(mixed.contentEquals(VaultKey.mix(ByteArray(32))))
        val key = java.security.KeyStore.getInstance("AndroidKeyStore").apply { load(null) }.getKey("lumina-vault", null)
        assertNull(key.encoded)
    }

    @Suppress("DEPRECATION") // the newer call needs Android 13
    @Test fun theAppCannotReachTheNetwork() {
        val asked = context.packageManager.getPackageInfo(context.packageName, PackageManager.GET_PERMISSIONS).requestedPermissions.orEmpty()
        assertFalse("android.permission.INTERNET" in asked)
        assertThrows(Exception::class.java) { java.net.Socket().use { it.connect(java.net.InetSocketAddress("127.0.0.1", 80), 500) } }
    }
}
