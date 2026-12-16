package app.lumina.atlas

import android.content.ActivityNotFoundException
import android.content.ClipData
import android.content.ClipboardManager
import android.net.Uri
import android.provider.DocumentsContract
import android.util.Base64
import android.util.Log
import androidx.webkit.JavaScriptReplyProxy
import androidx.webkit.WebMessageCompat
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.IOException
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/**
 * The only door between the page and the phone.
 * A request is JSON, {id, op, …}. A request that carries a file is one block of bytes:
 * four bytes with the length of the JSON, the JSON, then the file.
 * Every request is answered with {id, ok, …}. Files are handled in order, one at a time, away from the screen.
 */
class Bridge(private val activity: MainActivity) {
    val store = FileStore(activity.filesDir)
    private val exporter = Exporter(activity)
    private val disk = Executors.newSingleThreadExecutor()

    init { disk.execute { exporter.tidy() } }

    fun close() {
        disk.shutdown()
        disk.awaitTermination(3, TimeUnit.SECONDS)
    }

    private class Request(val json: JSONObject, val bytes: ByteArray, val offset: Int, private val activity: MainActivity, private val proxy: JavaScriptReplyProxy) {
        fun str(name: String): String = json.getString(name)
        fun opt(name: String): String? = if (json.isNull(name)) null else json.optString(name)
        fun answer(ok: Boolean, extra: JSONObject = JSONObject()) {
            if (!json.has("id")) return
            val text = extra.put("id", json.getInt("id")).put("ok", ok).toString()
            activity.runOnUiThread { if (!activity.isDestroyed) runCatching { proxy.postMessage(text) } }
        }
    }

    fun receive(message: WebMessageCompat, proxy: JavaScriptReplyProxy) {
        val request = try {
            if (message.type == WebMessageCompat.TYPE_ARRAY_BUFFER) {
                val bytes = message.arrayBuffer
                val length = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN).int
                require(length in 2..bytes.size - 4)
                Request(JSONObject(String(bytes, 4, length)), bytes, 4 + length, activity, proxy)
            } else Request(JSONObject(message.data!!), ByteArray(0), 0, activity, proxy)
        } catch (e: Exception) {
            Log.w(TAG, "unreadable request", e)
            return
        }
        try {
            handle(request)
        } catch (e: Exception) {
            Log.w(TAG, "${request.json.optString("op")} failed", e)
            request.answer(false)
        }
    }

    private fun onDisk(r: Request, work: () -> Unit) = disk.execute {
        try {
            work()
        } catch (e: Exception) {
            Log.w(TAG, "${r.json.optString("op")} failed", e)
            r.answer(false)
        }
    }

    private fun handle(r: Request) {
        when (r.str("op")) {
            "shown" -> activity.shown()
            "drawn" -> activity.drawn()
            "back" -> activity.backable(r.json.getBoolean("on"))
            "bars" -> activity.bars(r.json.getBoolean("top"), r.json.getBoolean("bottom"), r.json.getInt("colour"))
            "secure" -> activity.secure(r.json.getBoolean("on"))
            "awake" -> activity.awake(r.json.getBoolean("on"))
            "late" -> activity.whenLate { r.answer(true, JSONObject().put("say", it)) }
            "open" -> r.answer(activity.openOutside(r.str("url")))
            "copy" -> {
                activity.getSystemService(ClipboardManager::class.java).setPrimaryClip(ClipData.newPlainText("Lumina Atlas", r.str("text")))
                r.answer(true)
            }

            "set" -> onDisk(r) { store.set(r.str("key"), r.str("value")); r.answer(true) }
            "delete" -> onDisk(r) { store.delete(r.str("key")); r.answer(true) }
            "put" -> onDisk(r) { store.put(r.str("name"), r.bytes, r.offset); r.answer(true) }
            "usage" -> onDisk(r) { r.answer(true, store.usage()) }
            "remove" -> onDisk(r) { r.json.getJSONArray("names").strings().forEach(store::remove); r.answer(true) }
            "sweep" -> onDisk(r) { store.sweep(r.json.getJSONArray("keep").strings().toSet()); r.answer(true) }

            "vault" -> onDisk(r) {
                val mixed = VaultKey.mix(Base64.decode(r.str("key"), Base64.NO_WRAP))
                r.answer(true, JSONObject().put("key", Base64.encodeToString(mixed, Base64.NO_WRAP)))
            }

            "share" -> onDisk(r) {
                try {
                    share(r)
                } catch (e: Exception) {
                    Log.w(TAG, "share failed", e)
                    r.answer(false, JSONObject().put("why", "file"))
                }
            }
            "jpeg" -> onDisk(r) { r.answer(true, JSONObject().put("jpeg", Base64.encodeToString(Photos.jpeg(r.bytes, r.offset), Base64.NO_WRAP))) }
            "gallery" -> onDisk(r) { exporter.saveToPhotos(r.str("name"), r.str("type"), r.bytes, r.offset); r.answer(true) }
            "save" -> activity.createFile("save", r.str("name"), r.str("type")) { uri ->
                if (uri == null) r.answer(false, JSONObject().put("cancelled", true))
                else onDisk(r) {
                    try {
                        (activity.contentResolver.openOutputStream(uri, "wt") ?: throw IOException("no file")).use { it.write(r.bytes, r.offset, r.bytes.size - r.offset) }
                    } catch (e: Exception) {
                        discard(uri)
                        throw e
                    }
                    r.answer(true)
                }
            }
            "backup" -> activity.createFile("backup", r.str("name"), "application/zip") { uri ->
                if (uri == null) r.answer(false, JSONObject().put("cancelled", true))
                else onDisk(r) { r.answer(backup(uri)) }
            }
            // computers and cloud services label zip files differently. What is inside is checked anyway
            "restore" -> activity.chooseFile("restore", arrayOf("application/zip", "application/x-zip-compressed", "application/octet-stream")) { uri ->
                if (uri == null) r.answer(false, JSONObject().put("cancelled", true))
                else onDisk(r) {
                    val why = try {
                        store.restore(activity.contentResolver.openInputStream(uri) ?: throw IOException("no file"))
                        null
                    } catch (e: Exception) {
                        Log.w(TAG, "restore failed", e)
                        when (e) {
                            is FileStore.NoRoom -> "full"
                            is FileStore.NotABackup -> "other"
                            else -> "read"
                        }
                    }
                    if (why == null) activity.runOnUiThread { activity.restart() } else r.answer(false, JSONObject().put("why", why))
                }
            }
            else -> throw IllegalArgumentException("unknown request")
        }
    }

    /** Writes the backup. Half a file is worse than none, so a failed one is removed. */
    private fun backup(uri: Uri): Boolean = try {
        store.backup(activity.contentResolver.openOutputStream(uri, "wt") ?: throw IOException("no file"))
        true
    } catch (e: Exception) {
        Log.w(TAG, "backup failed", e)
        discard(uri)
        false
    }

    private fun discard(uri: Uri) { runCatching { DocumentsContract.deleteDocument(activity.contentResolver, uri) } }

    /**
     * Android ended the app while its file screen was open, and the page that asked is gone.
     * A backup can still be written. Of an export only the empty file is left, so it is removed. A restore is asked for again,
     * because the page that is starting now is already writing.
     */
    fun late(job: String, uri: Uri?) {
        if (uri == null) return
        when (job) {
            "backup" -> disk.execute { val ok = backup(uri); activity.runOnUiThread { activity.sayLate(if (ok) "backup" else "nobackup") } }
            "save" -> disk.execute { discard(uri); activity.runOnUiThread { activity.sayLate("save") } }
            else -> activity.sayLate(job)
        }
    }

    /**
     * With a file in the request, that file. With "media", one of your own photos, with or without its details.
     * "more" adds small text files, such as a GPX track. Without any of them only words are shared.
     */
    private fun share(r: Request) {
        val media = r.opt("media")
        val files = mutableListOf<File>()
        val share = exporter.newShare()
        when {
            media != null && r.json.optBoolean("clean", true) -> files += exporter.fileIn(share, "lumina-photo.jpg").also { Photos.clean(store.file(media), it) }
            media != null -> files += exporter.fileIn(share, "lumina-photo." + media.substringAfterLast('.')).also { store.file(media).copyTo(it, overwrite = true) }
            r.offset < r.bytes.size -> files += exporter.fileIn(share, r.str("name")).also { f -> f.outputStream().use { it.write(r.bytes, r.offset, r.bytes.size - r.offset) } }
        }
        r.json.optJSONArray("more")?.let { more ->
            for (i in 0 until more.length()) with(more.getJSONObject(i)) { files += exporter.fileIn(share, getString("name")).also { it.writeText(getString("text")) } }
        }
        val type = if (files.isEmpty()) "text/plain" else if (files.size > 1) "*/*" else if (media != null) "image/*" else r.str("type")
        val intent = exporter.shareIntent(files, type, r.opt("text"), r.opt("title"))
        activity.runOnUiThread {
            try {
                activity.startActivity(intent)
                r.answer(true)
            } catch (_: ActivityNotFoundException) {
                r.answer(false)
            }
        }
    }

    private fun JSONArray.strings() = List(length()) { getString(it) }

    private companion object { const val TAG = "Lumina" }
}
