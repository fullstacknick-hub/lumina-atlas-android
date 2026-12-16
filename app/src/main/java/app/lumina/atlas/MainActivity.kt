package app.lumina.atlas

import android.Manifest
import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.view.WindowManager
import android.webkit.ConsoleMessage
import android.webkit.PermissionRequest
import android.webkit.RenderProcessGoneDetail
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.TextView
import androidx.activity.BackEventCompat
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia
import androidx.core.content.ContextCompat
import androidx.core.net.toUri
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import org.json.JSONObject
import java.io.ByteArrayInputStream
import kotlin.math.roundToInt

/** One activity, one web view. The screens are the page in assets/www; this class gives them a phone. */
class MainActivity : ComponentActivity() {
    lateinit var web: WebView
        private set
    private lateinit var frame: PhoneFrame
    private lateinit var bridge: Bridge
    private var shown = false
    private var curtain: View? = null

    // ---- answers from Android's own screens ----
    private var pickedFile: ValueCallback<Array<Uri>>? = null
    private val pickPhoto = registerForActivityResult(PickVisualMedia()) { picked(it) }
    private val pickAudio = registerForActivityResult(ActivityResultContracts.GetContent()) { picked(it) }

    private var captureRequest: PermissionRequest? = null
    private val askCapture = registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { answerCapture() }

    private var fileAnswer: ((Uri?) -> Unit)? = null
    private var fileJob: String? = null // what the open file screen is for. It outlives the app
    private val fileScreen = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        val answer = fileAnswer
        val job = fileJob
        val uri = result.data?.data?.takeIf { result.resultCode == RESULT_OK }
        fileAnswer = null
        fileJob = null
        if (answer != null) answer(uri) else if (job != null && ::bridge.isInitialized) bridge.late(job, uri)
    }

    // ---- an answer that came after Android had ended the app is told to the new page, once that is listening ----
    private var lateWord: String? = null
    private var lateAsked: ((String) -> Unit)? = null
    fun sayLate(word: String) {
        val tell = lateAsked
        if (tell == null) lateWord = word else tell(word)
        lateAsked = null
    }
    fun whenLate(tell: (String) -> Unit) {
        val word = lateWord
        if (word == null) lateAsked = tell else tell(word)
        lateWord = null
    }

    private val back = object : OnBackPressedCallback(false) {
        override fun handleOnBackStarted(backEvent: BackEventCompat) = js("phoneBack.start(${backEvent.swipeEdge})")
        override fun handleOnBackProgressed(backEvent: BackEventCompat) = js("phoneBack.move(${backEvent.progress})")
        override fun handleOnBackCancelled() = js("phoneBack.cancel()")
        override fun handleOnBackPressed() = js("phoneBack.commit()")
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        val splash = installSplashScreen()
        enableEdgeToEdge()
        window.isNavigationBarContrastEnforced = false
        super.onCreate(savedInstanceState)
        fileJob = savedInstanceState?.getString(JOB)
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER) || !WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_ARRAY_BUFFER)) {
            setContentView(TextView(this).apply { setText(R.string.no_webview); textSize = 18f; setPadding(64, 240, 64, 64) })
            return
        }
        splash.setKeepOnScreenCondition { !shown }
        frame = PhoneFrame(this)
        setContentView(frame)
        onBackPressedDispatcher.addCallback(this, back)
        bridge = Bridge(this)
        openPage()
        hang()
        ViewCompat.setOnApplyWindowInsetsListener(frame) { _, insets -> fit(insets); WindowInsetsCompat.CONSUMED }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        outState.putString(JOB, fileJob)
    }

    val night get() = resources.configuration.isNightModeActive

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        js("window.phoneNight&&phoneNight(${newConfig.isNightModeActive})")
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun openPage() {
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
        web = WebView(this).apply {
            overScrollMode = View.OVER_SCROLL_NEVER
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            setBackgroundColor(Color.TRANSPARENT)
            with(settings) {
                javaScriptEnabled = true
                // the design is drawn 402 wide; the page's viewport says so and is scaled to the screen
                useWideViewPort = true
                loadWithOverviewMode = true
                textZoom = 100
                setSupportZoom(false)
                mediaPlaybackRequiresUserGesture = false
                allowFileAccess = false
                allowContentAccess = false
                setGeolocationEnabled(false)
                cacheMode = WebSettings.LOAD_NO_CACHE
            }
            webViewClient = Pages(this@MainActivity, bridge.store)
            webChromeClient = Chrome()
        }
        frame.removeAllViews()
        frame.addView(web)
        WebViewCompat.addWebMessageListener(web, "LuminaPhone", setOf(ORIGIN)) { _, message, origin, isMainFrame, reply ->
            if (isMainFrame && origin.toString() == ORIGIN) bridge.receive(message, reply)
        }
        web.loadUrl(PAGE)
    }

    /** The starting picture again, over the page. The first page can take a while to come out on a phone that draws slowly. */
    private fun hang() {
        curtain = ImageView(this).apply {
            setImageResource(R.drawable.ic_splash)
            scaleType = ImageView.ScaleType.CENTER
            setBackgroundColor(getColor(R.color.page))
            importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO
        }
        frame.addView(curtain, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT))
        frame.postDelayed(::drawn, 30_000)
    }

    /** The page draws under the bars. It only needs their heights, counted in its own pixels. */
    private fun fit(insets: WindowInsetsCompat) {
        val top = insets.getInsets(WindowInsetsCompat.Type.statusBars() or WindowInsetsCompat.Type.displayCutout()).top
        val nav = insets.getInsets(WindowInsetsCompat.Type.navigationBars()).bottom
        // the three-button bar gets its own strip; the gesture handle lies over the page, as in the design
        val buttons = insets.getInsets(WindowInsetsCompat.Type.tappableElement()).bottom
        val keyboard = insets.getInsets(WindowInsetsCompat.Type.ime()).bottom
        frame.setPadding(0, 0, 0, maxOf(buttons, keyboard))
        frame.post {
            if (web.width == 0) return@post
            val k = DESIGN_WIDTH / web.width
            val handle = if (buttons > 0 || keyboard > 0) 0 else nav
            metrics = JSONObject().put("top", (top * k).roundToInt()).put("bottom", (handle * k).roundToInt()).put("keyboard", keyboard > 0)
            js("window.phoneFit&&phoneFit($metrics)")
        }
    }

    var metrics = JSONObject().put("top", 40).put("bottom", 24).put("keyboard", false)
        private set

    fun js(code: String) { if (::web.isInitialized) web.evaluateJavascript(code, null) }

    // ---- what the page asks of the window ----
    fun shown() { shown = true }
    fun drawn() {
        val view = curtain ?: return
        curtain = null
        view.animate().alpha(0f).setDuration(200).withEndAction { frame.removeView(view) }
    }
    fun backable(on: Boolean) { back.isEnabled = on }
    fun restart() = web.loadUrl(PAGE)

    fun bars(darkTop: Boolean, darkBottom: Boolean, colour: Int) {
        WindowCompat.getInsetsController(window, frame).apply {
            isAppearanceLightStatusBars = darkTop
            isAppearanceLightNavigationBars = darkBottom
        }
        frame.setBackgroundColor(colour)
    }

    /** No screenshots, and nothing in the list of recent apps, while the vault is open. */
    fun secure(on: Boolean) {
        if (on) window.addFlags(WindowManager.LayoutParams.FLAG_SECURE) else window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
    }

    /** The screen does not go dark in the middle of a recording, a recording played back, or the breathing. */
    fun awake(on: Boolean) {
        if (on) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    }

    fun openOutside(url: String): Boolean {
        val uri = url.toUri()
        if (uri.scheme != "https") return false
        return try {
            startActivity(Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE))
            true
        } catch (_: ActivityNotFoundException) {
            false
        }
    }

    fun createFile(job: String, name: String, type: String, answer: (Uri?) -> Unit) =
        openFileScreen(job, Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE, name), answer)

    fun chooseFile(job: String, types: Array<String>, answer: (Uri?) -> Unit) =
        openFileScreen(job, Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES, types), answer)

    private fun openFileScreen(job: String, intent: Intent, answer: (Uri?) -> Unit) {
        fileAnswer?.invoke(null)
        fileAnswer = answer
        fileJob = job
        try {
            fileScreen.launch(intent)
        } catch (_: ActivityNotFoundException) {
            fileAnswer = null
            fileJob = null
            answer(null)
        }
    }

    private fun picked(uri: Uri?) {
        val waiting = pickedFile
        pickedFile = null
        if (waiting != null) waiting.onReceiveValue(uri?.let { arrayOf(it) }) else if (uri != null) sayLate("pick")
    }

    private fun allowed(permission: String) = ContextCompat.checkSelfPermission(this, permission) == PackageManager.PERMISSION_GRANTED

    private fun answerCapture() {
        val request = captureRequest ?: return
        captureRequest = null
        val granted = request.resources.filter { CAPTURE[it]?.let(::allowed) == true }
        if (granted.size == request.resources.size) request.grant(granted.toTypedArray()) else request.deny()
    }

    override fun onStart() {
        super.onStart()
        if (::web.isInitialized) web.onResume()
    }

    override fun onStop() {
        if (::web.isInitialized) web.onPause()
        super.onStop()
    }

    override fun onDestroy() {
        if (::web.isInitialized) {
            frame.removeAllViews()
            web.destroy()
            bridge.close()
        }
        super.onDestroy()
    }

    private inner class Chrome : WebChromeClient() {
        override fun onPermissionRequest(request: PermissionRequest) {
            if (request.origin.toString().removeSuffix("/") != ORIGIN || request.resources.any { it !in CAPTURE }) {
                request.deny()
                return
            }
            captureRequest?.deny()
            captureRequest = request
            val missing = request.resources.mapNotNull { CAPTURE[it] }.filterNot(::allowed)
            if (missing.isEmpty()) answerCapture() else askCapture.launch(missing.toTypedArray())
        }

        override fun onPermissionRequestCanceled(request: PermissionRequest) {
            if (captureRequest == request) captureRequest = null
        }

        override fun onShowFileChooser(view: WebView, callback: ValueCallback<Array<Uri>>, params: FileChooserParams): Boolean {
            pickedFile?.onReceiveValue(null)
            pickedFile = callback
            try {
                if (params.acceptTypes.any { it.startsWith("audio") }) pickAudio.launch("audio/*")
                else pickPhoto.launch(PickVisualMediaRequest(PickVisualMedia.ImageOnly))
            } catch (_: ActivityNotFoundException) {
                picked(null)
            }
            return true
        }

        // script errors are kept for the tests, which fail on any of them
        override fun onConsoleMessage(message: ConsoleMessage): Boolean {
            if (BuildConfig.DEBUG && message.messageLevel() == ConsoleMessage.MessageLevel.ERROR)
                errors += "${message.message()} (${message.sourceId().substringAfterLast('/')}:${message.lineNumber()})"
            return false
        }
    }

    val errors: MutableList<String> = java.util.Collections.synchronizedList(mutableListOf())

    /** Serves the page, its pictures and your own files. Nothing is ever asked of the network. */
    private class Pages(private val activity: MainActivity, private val store: FileStore) : WebViewClient() {
        private val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(activity))
            .addPathHandler("/media/", WebViewAssetLoader.InternalStoragePathHandler(activity, store.media))
            .addPathHandler("/boot/") { boot() }
            .build()

        /** What was saved, as a script, so it is there before the page's own code runs. */
        private fun boot(): WebResourceResponse {
            val saved = JSONObject()
            for ((key, value) in store.all()) saved.put(key, value)
            val text = "window.PHONE={saved:$saved,fit:${activity.metrics},night:${activity.night}};".replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
            return WebResourceResponse("text/javascript", "utf-8", ByteArrayInputStream(text.toByteArray()))
        }

        override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
            loader.shouldInterceptRequest(request.url)

        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            if (request.url.toString().startsWith("$ORIGIN/assets/")) return false
            if (request.hasGesture()) activity.openOutside(request.url.toString())
            return true
        }

        override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
            activity.recreate()
            return true
        }
    }

    companion object {
        const val ORIGIN = "https://${WebViewAssetLoader.DEFAULT_DOMAIN}"
        const val PAGE = "$ORIGIN/assets/www/index.html"
        const val DESIGN_WIDTH = 402f
        private const val JOB = "job"
        private val CAPTURE = mapOf(
            PermissionRequest.RESOURCE_VIDEO_CAPTURE to Manifest.permission.CAMERA,
            PermissionRequest.RESOURCE_AUDIO_CAPTURE to Manifest.permission.RECORD_AUDIO,
        )
    }
}

/** Full width on a phone. On a tablet or an unfolded phone the page keeps a phone's proportions, in the middle. */
class PhoneFrame(context: Context) : FrameLayout(context) {
    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val w = MeasureSpec.getSize(widthMeasureSpec)
        val h = MeasureSpec.getSize(heightMeasureSpec)
        getChildAt(0)?.let { child ->
            val lp = child.layoutParams as LayoutParams
            lp.width = if (w > h * WIDEST) (h * COLUMN).roundToInt() else LayoutParams.MATCH_PARENT
            lp.height = LayoutParams.MATCH_PARENT
            lp.gravity = android.view.Gravity.CENTER_HORIZONTAL
        }
        super.onMeasure(widthMeasureSpec, heightMeasureSpec)
    }

    private companion object {
        const val WIDEST = 0.6f
        const val COLUMN = 0.5f
    }
}
