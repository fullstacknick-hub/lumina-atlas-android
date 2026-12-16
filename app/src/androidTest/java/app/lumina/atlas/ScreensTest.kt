package app.lumina.atlas

import android.Manifest
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.fail
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

/** Runs the scripts in androidTest/assets inside the page. Each answers with a list of what is wrong; the list must be empty. */
@RunWith(AndroidJUnit4::class)
class ScreensTest {
    private val phone = InstrumentationRegistry.getInstrumentation()
    private lateinit var app: ActivityScenario<MainActivity>

    @Before fun open() {
        // no question from Android may lie over the page while it is tested
        for (p in listOf(Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO)) phone.uiAutomation.grantRuntimePermission(phone.targetContext.packageName, p)
        app = ActivityScenario.launch(MainActivity::class.java)
        waitFor("the first page") { now("typeof LAB!=='undefined'&&!!LAB.ph.querySelector('.scr')") == "true" }
        run("start.js")
    }

    @After fun close() {
        val errors = mutableListOf<String>()
        app.onActivity { errors += it.errors }
        app.close()
        assertEquals("script errors", "", errors.distinct().joinToString("\n"))
    }

    private fun waitFor(what: String, seconds: Int = 60, test: () -> Boolean) {
        val end = System.nanoTime() + TimeUnit.SECONDS.toNanos(seconds.toLong())
        while (!test()) {
            if (System.nanoTime() > end) fail("waited too long for $what")
            Thread.sleep(200)
        }
    }

    /** The value of an expression, as JSON. */
    private fun now(code: String): String {
        var answer = ""
        val done = CountDownLatch(1)
        app.onActivity { a -> a.web.evaluateJavascript(code) { answer = it; done.countDown() } }
        check(done.await(60, TimeUnit.SECONDS)) { "no answer from the page" }
        return answer
    }

    /** Runs a script from the assets as the body of an async function. `o` in it is the options. */
    private fun run(file: String, options: String = "{}", seconds: Int = 900): String {
        val body = phone.context.assets.open(file).bufferedReader().readText()
        now("window.__r=null;(async o=>{$body\n})($options).then(v=>{window.__r={v:v===undefined?'':String(v)}},e=>{window.__r={v:'the test itself failed: '+(e&&e.stack||e)}});0")
        waitFor(file, seconds) { now("window.__r===null") == "false" }
        return JSONObject(now("window.__r")).getString("v")
    }

    private fun expectNothing(file: String, options: String = "{}") = assertEquals("$file $options", "", run(file, options))

    @Test fun everyScreenOpens() = expectNothing("screens.js")
    @Test fun everyScreenOpensInProAndDark() = expectNothing("screens.js", "{mode:'pro',scheme:'dark'}")
    @Test fun everyScreenOpensInChinese() = expectNothing("screens.js", "{lang:'zh-Hans'}")
    @Test fun everyScreenOpensInTraditionalChineseAndDark() = expectNothing("screens.js", "{lang:'zh-Hant',scheme:'dark'}")
    @Test fun everyScreenOpensInJapanese() = expectNothing("screens.js", "{lang:'ja',mode:'pro'}")
    @Test fun everyScreenOpensFromRightToLeft() = expectNothing("screens.js", "{lang:'ar'}")
    @Test fun everyScreenOpensWithoutAnyEntry() = expectNothing("screens.js", "{empty:1}")
    @Test fun everyScreenOpensWithoutAnyEntryInPro() = expectNothing("screens.js", "{empty:1,mode:'pro',scheme:'dark'}")

    @Test fun everyButtonAnswers1() = expectNothing("buttons.js", "{from:0,to:30}")
    @Test fun everyButtonAnswers2() = expectNothing("buttons.js", "{from:30,to:60}")
    @Test fun everyButtonAnswers3() = expectNothing("buttons.js", "{from:60,to:90}")
    @Test fun everyButtonAnswers4() = expectNothing("buttons.js", "{from:90,to:200}")
    @Test fun everyButtonAnswersWithoutAnyEntry1() = expectNothing("buttons.js", "{from:0,to:40,empty:1,few:1}")
    @Test fun everyButtonAnswersWithoutAnyEntry2() = expectNothing("buttons.js", "{from:40,to:80,empty:1,few:1}")
    @Test fun everyButtonAnswersWithoutAnyEntry3() = expectNothing("buttons.js", "{from:80,to:200,empty:1,few:1}")

    @Test fun backClosesWhatIsOnTopFirst() = expectNothing("back.js")
    @Test fun notesAreKept() = expectNothing("notes.js")
    @Test fun noOlderWordsComeBack() = expectNothing("copies.js")

    @Test fun notesSurviveARestart() {
        val id = run("write.js")
        app.close()
        app = ActivityScenario.launch(MainActivity::class.java)
        waitFor("the first page again") { now("typeof LAB!=='undefined'&&!!LAB.ph.querySelector('.scr')") == "true" }
        assertEquals("\"Kept over night\"", now("(LAB.byId('$id')||{}).title"))
    }
}
