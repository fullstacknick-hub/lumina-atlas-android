package app.lumina.atlas

import android.graphics.Bitmap
import android.graphics.ImageDecoder
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.IOException
import java.io.OutputStream
import java.nio.ByteBuffer
import kotlin.math.max
import kotlin.math.roundToInt

/** A copy of a photo that carries the picture and nothing else: no place, no time, no camera. */
object Photos {
    private const val LONGEST = 4096

    fun clean(from: File, to: File) = to.outputStream().use { redraw(ImageDecoder.createSource(from), it) }

    /** For photos a web view cannot read, such as HEIC. The copy stays in memory, so a photo for the vault never lies about on disk. */
    fun jpeg(bytes: ByteArray, offset: Int): ByteArray =
        ByteArrayOutputStream().also { redraw(ImageDecoder.createSource(ByteBuffer.wrap(bytes, offset, bytes.size - offset).slice()), it) }.toByteArray()

    private fun redraw(from: ImageDecoder.Source, to: OutputStream) {
        val bitmap = ImageDecoder.decodeBitmap(from) { decoder, info, _ ->
            val k = LONGEST.toFloat() / max(info.size.width, info.size.height)
            if (k < 1) decoder.setTargetSize((info.size.width * k).roundToInt().coerceAtLeast(1), (info.size.height * k).roundToInt().coerceAtLeast(1))
            decoder.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
        }
        try {
            if (!bitmap.compress(Bitmap.CompressFormat.JPEG, 92, to)) throw IOException("not written")
        } finally {
            bitmap.recycle()
        }
    }
}
