package app.lumina.atlas

import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import java.security.KeyStore
import javax.crypto.KeyGenerator
import javax.crypto.Mac
import javax.crypto.SecretKey

/**
 * The second half of the vault's key. The page stretches the passcode, then this phone's Keystore signs the result
 * with a key that cannot be read out. Without the phone, a copied vault file cannot be opened by trying passcodes.
 */
object VaultKey {
    private const val ALIAS = "lumina-vault"
    private const val STORE = "AndroidKeyStore"

    fun mix(stretched: ByteArray): ByteArray {
        require(stretched.size == 32)
        return Mac.getInstance("HmacSHA256").run { init(key()); doFinal(stretched) }
    }

    @Synchronized private fun key(): SecretKey {
        val store = KeyStore.getInstance(STORE).apply { load(null) }
        (store.getKey(ALIAS, null) as? SecretKey)?.let { return it }
        return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_HMAC_SHA256, STORE).run {
            init(KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_SIGN).setDigests(KeyProperties.DIGEST_SHA256).build())
            generateKey()
        }
    }
}
