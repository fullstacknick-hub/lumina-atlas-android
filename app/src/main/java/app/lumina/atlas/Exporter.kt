package app.lumina.atlas

import android.content.ClipData
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.os.Environment
import android.provider.MediaStore
import androidx.core.content.FileProvider
import java.io.File
import java.io.IOException

/** The ways something leaves the app. Each one is started by a tap, and Android shows where it goes. */
class Exporter(private val context: Context) {
    private val outbox = File(context.cacheDir, "share")

    /** A folder of its own for each share: the app that got the last one may still be reading it. Those older than a day are cleared. */
    fun newShare(): File {
        tidy()
        return File(outbox, System.currentTimeMillis().toString()).apply { mkdirs() }
    }

    fun tidy(olderThan: Long = System.currentTimeMillis() - DAY) {
        for (f in outbox.listFiles().orEmpty()) if ((f.name.toLongOrNull() ?: 0) < olderThan) f.deleteRecursively()
    }

    fun fileIn(share: File, name: String) =
        File(share, name.replace(Regex("[^A-Za-z0-9._-]"), "-").trimStart('.').takeLast(80).ifBlank { "lumina" })

    fun shareIntent(files: List<File>, type: String, text: String?, title: String?): Intent {
        val send = Intent(if (files.size > 1) Intent.ACTION_SEND_MULTIPLE else Intent.ACTION_SEND).setType(type)
        if (!text.isNullOrBlank()) send.putExtra(Intent.EXTRA_TEXT, text)
        if (!title.isNullOrBlank()) send.putExtra(Intent.EXTRA_TITLE, title)
        val uris = files.map { FileProvider.getUriForFile(context, context.packageName + ".files", it) }
        if (uris.size > 1) send.putParcelableArrayListExtra(Intent.EXTRA_STREAM, ArrayList(uris))
        else if (uris.size == 1) send.putExtra(Intent.EXTRA_STREAM, uris[0])
        if (uris.isNotEmpty()) {
            send.clipData = ClipData.newRawUri(null, uris[0]).apply { uris.drop(1).forEach { addItem(ClipData.Item(it)) } }
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        return Intent.createChooser(send, title)
    }

    /** Into Pictures/Lumina Atlas, where the phone's own gallery finds it. */
    fun saveToPhotos(name: String, type: String, bytes: ByteArray, offset: Int) {
        val resolver = context.contentResolver
        val values = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, name)
            put(MediaStore.Images.Media.MIME_TYPE, type)
            put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Lumina Atlas")
            put(MediaStore.Images.Media.IS_PENDING, 1)
        }
        val uri = resolver.insert(MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), values) ?: throw IOException("no gallery")
        try {
            (resolver.openOutputStream(uri) ?: throw IOException("no gallery")).use { it.write(bytes, offset, bytes.size - offset) }
            resolver.update(uri, ContentValues().apply { put(MediaStore.Images.Media.IS_PENDING, 0) }, null, null)
        } catch (e: IOException) {
            resolver.delete(uri, null, null)
            throw e
        }
    }

    private companion object { const val DAY = 24 * 60 * 60 * 1000L }
}
