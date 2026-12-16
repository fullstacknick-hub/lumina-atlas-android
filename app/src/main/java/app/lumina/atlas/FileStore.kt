package app.lumina.atlas

import android.system.ErrnoException
import android.system.OsConstants
import android.util.AtomicFile
import org.json.JSONException
import org.json.JSONObject
import java.io.File
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.security.MessageDigest
import java.util.zip.ZipEntry
import java.util.zip.ZipException
import java.util.zip.ZipInputStream
import java.util.zip.ZipOutputStream

/**
 * Everything the app keeps, in its private storage:
 * kv/ holds the journal and the settings (one file per key, written in one piece or not at all),
 * media/ holds photos, clips and recordings.
 */
class FileStore(private val root: File) {
    class NoRoom : IOException("not enough space")
    class NotABackup(why: String) : IOException(why)

    private val kv = File(root, "kv")
    val media = File(root, "media")
    private val kvOld = File(root, "kv.old")
    private val mediaOld = File(root, "media.old")

    init {
        settle()
        kv.mkdirs()
        media.mkdirs()
    }

    /** A restore that was cut off is undone. One that had already changed over is only tidied up. */
    private fun settle() {
        val done = kvOld.exists() && kv.exists()
        if (!done) {
            if (mediaOld.exists()) { media.deleteRecursively(); mediaOld.renameTo(media) }
            if (kvOld.exists()) kvOld.renameTo(kv)
        }
        mediaOld.deleteRecursively()
        kvOld.deleteRecursively()
        File(root, "restore").deleteRecursively()
    }

    // ---- keys ----
    private fun fileOf(key: String): File {
        val hash = MessageDigest.getInstance("SHA-256").digest(key.toByteArray())
        return File(kv, hash.joinToString("") { "%02x".format(it) })
    }

    /** The key stands on the first line, the value after it. */
    @Synchronized fun set(key: String, value: String) {
        require('\n' !in key)
        val file = AtomicFile(fileOf(key))
        val out = file.startWrite()
        try {
            out.write((key + "\n" + value).toByteArray())
            file.finishWrite(out)
        } catch (e: IOException) {
            file.failWrite(out)
            throw e
        }
    }

    @Synchronized fun delete(key: String) = AtomicFile(fileOf(key)).delete()

    @Synchronized fun all(): Map<String, String> = read(kv)

    private fun read(dir: File): Map<String, String> = buildMap {
        for (f in dir.listFiles().orEmpty()) {
            if (!NAME_KV.matches(f.name)) continue
            val text = runCatching { AtomicFile(f).readFully().decodeToString() }.getOrNull() ?: continue
            val cut = text.indexOf('\n')
            if (cut > 0) put(text.substring(0, cut), text.substring(cut + 1))
        }
    }

    // ---- media ----
    fun file(name: String): File {
        require(NAME_MEDIA.matches(name)) { "bad name" }
        return File(media, name)
    }

    fun put(name: String, bytes: ByteArray, offset: Int) {
        val target = file(name)
        val temp = File(media, "$name.part")
        try {
            temp.outputStream().use { it.write(bytes, offset, bytes.size - offset) }
            if (!temp.renameTo(target)) throw IOException("rename failed")
        } finally {
            temp.delete()
        }
    }

    fun remove(name: String) { file(name).delete() }

    /** How much room the journal takes: every file by name, and all the text together. */
    fun usage(): JSONObject {
        val files = JSONObject()
        for (f in media.listFiles().orEmpty()) if (NAME_MEDIA.matches(f.name)) files.put(f.name, f.length())
        return JSONObject().put("files", files).put("text", kv.listFiles().orEmpty().sumOf { it.length() })
    }

    /** Files nothing refers to any more, for example after the app was closed in the middle of a save. */
    fun sweep(keep: Set<String>) {
        for (f in media.listFiles().orEmpty()) if (f.name !in keep) f.delete()
    }

    // ---- one file with everything in it, except the vault ----
    fun backup(out: OutputStream) {
        ZipOutputStream(out.buffered()).use { zip ->
            zip.putNextEntry(ZipEntry(MANIFEST))
            zip.write(JSONObject().put("app", APP).put("version", 1).toString().toByteArray())
            zip.closeEntry()
            for ((key, value) in all()) {
                if (key.startsWith(VAULT)) continue
                zip.putNextEntry(ZipEntry("kv/" + fileOf(key).name))
                zip.write((key + "\n" + value).toByteArray())
                zip.closeEntry()
            }
            for (f in media.listFiles().orEmpty()) {
                if (!NAME_MEDIA.matches(f.name)) continue
                zip.putNextEntry(ZipEntry("media/" + f.name))
                f.inputStream().use { it.copyTo(zip) }
                zip.closeEntry()
            }
        }
    }

    /**
     * Unpacks beside the current data first and changes over only when the whole file has been read and checked.
     * The vault on this phone is kept as it is. settle() clears up if the app is ended in between.
     */
    @Synchronized fun restore(input: InputStream) {
        val temp = File(root, "restore").apply { deleteRecursively() }
        val newKv = File(temp, "kv").apply { mkdirs() }
        val newMedia = File(temp, "media").apply { mkdirs() }
        try {
            var known = false
            var room = root.usableSpace / 10 * 9
            var count = 0
            ZipInputStream(input.buffered()).use { zip ->
                while (true) {
                    val entry = zip.nextEntry ?: break
                    if (++count > 50_000) throw NotABackup("too many files")
                    val name = entry.name
                    val target = when {
                        name == MANIFEST -> File(temp, MANIFEST)
                        name.startsWith("kv/") && NAME_KV.matches(name.substring(3)) -> File(newKv, name.substring(3))
                        name.startsWith("media/") && NAME_MEDIA.matches(name.substring(6)) -> File(newMedia, name.substring(6))
                        else -> throw NotABackup("unexpected file")
                    }
                    target.outputStream().use { o ->
                        val buffer = ByteArray(64 * 1024)
                        while (true) {
                            val n = zip.read(buffer)
                            if (n < 0) break
                            room -= n
                            if (room < 0) throw NoRoom()
                            o.write(buffer, 0, n)
                        }
                        o.fd.sync() // the old copy is deleted soon after
                    }
                    if (name == MANIFEST) known = JSONObject(target.readText()).let { it.optString("app") == APP && it.optInt("version") == 1 }
                }
            }
            val values = read(newKv)
            if (!known || values.isEmpty()) throw NotABackup("not a Lumina Atlas backup")
            if (values.keys.any { it.startsWith(VAULT) }) throw NotABackup("unexpected vault")
            if (newKv.listFiles().orEmpty().size != values.size || values.keys.any { !File(newKv, fileOf(it).name).exists() }) throw NotABackup("damaged")
            for (text in values.values) if (text.startsWith("{")) JSONObject(text)
            for ((key, value) in all()) if (key.startsWith(VAULT))
                File(newKv, fileOf(key).name).outputStream().use { it.write((key + "\n" + value).toByteArray()); it.fd.sync() }

            for ((from, to) in listOf(media to mediaOld, newMedia to media, kv to kvOld, newKv to kv))
                if (!from.renameTo(to)) throw IOException("could not move ${from.name}")
        } catch (e: JSONException) {
            throw NotABackup("damaged")
        } catch (e: ZipException) {
            throw NotABackup("damaged")
        } catch (e: IOException) {
            throw if ((e.cause as? ErrnoException)?.errno == OsConstants.ENOSPC) NoRoom() else e
        } finally {
            temp.deleteRecursively()
            settle()
        }
    }

    companion object {
        const val VAULT = "lumina-vault:"
        private const val APP = "lumina-atlas"
        private const val MANIFEST = "manifest.json"
        private val NAME_KV = Regex("[0-9a-f]{64}")
        private val NAME_MEDIA = Regex("[A-Za-z0-9_-]{1,80}\\.(webp|jpg|png|gif|heic|avif|webm|mp4|m4a|ogg|mp3|wav|aac|flac|amr|3gp)")
    }
}
