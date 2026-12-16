# Lumina Atlas for Android

The Android version of the Lumina Atlas web prototype (3.2.0). One Kotlin activity shows the screens in `web/` full screen. All journals, weather and places you start with are sample data.

## Rules
1. Screens, styles and texts live in `web/`. Never edit what Gradle writes to `app/build/`.
2. No internet permission, and no page content from the network. A feature that would need a server stays a demo and says so ("Demo: nothing was sent").
3. The design is fixed: 402 px wide, large type, few words, one large thing per page, the colours in the tokens on `.ph`. Add no colours, badges, hints or footnotes.
4. The type tells who speaks: `.ser` in ink is the user, `.gs` (grey italic) is a suggestion nobody kept yet, Geist is everything else.
5. New text gets a translation: add the phrase to the end of the four lines (English, zh-Hans, zh-Hant, ja) in `web/lang/20-android.txt`, separated by `|`, numbers as `#`. The build stops when the counts differ.
6. Signing files and passwords never go into the repository.

## Build
- Android Studio: open the folder and press Run. Command line: `gradlew.bat :app:assembleDebug`.
- `bundleWeb` (in `app/build.gradle.kts`) joins the files in `web/` into `index.html`, `early.js` and `app.js`. A new script or style must be added to the lists there; the order matters.
- All scripts share one scope, so a top-level `const` or `let` used twice stops the whole page. The build does not notice; the tests do. Actions share one table too: add them with `addActs()`, which reports a name used twice in a debug build.
- A release is signed when `~/.lumina-atlas/keystore.properties` exists (see `app/build.gradle.kts`).
- Debug builds have the app id `app.lumina.atlas.debug`, `window.LAB` for the tests (`web/debug.js`), and Settings > All screens, a list of every screen by its number.

## Where things are (`web/`)
| File | Holds |
|---|---|
| `index.src.html`, `phone.css` | Page shell; what differs from the prototype because this is a real phone |
| `early.js` | Runs first: `native.ask(op, {…}, bytes)` to Kotlin, `store` (saved data, written a moment later), heights of the bars |
| `core.js` | Sample data, state (`S`), rendering, navigation, the first screens, the start |
| `screens1.js` – `screens5.js`, `weather.js`, `routes.js`, `reports.js`, `community.js`, `world.js`, `map.js`, `quiet.js`, `agent.js`, `vault.js` | Screens by subject |
| `camera.js` | Viewfinder, the real camera (`lens…`), clips, recorder (`rc…`), the one player (`pl…`) |
| `notes.js` | Making, editing and deleting notes, own photos (`addPic`), sheets, GPX |
| `phone.js` | Media files, sharing, saving, pictures of a page (`nodePng`), questions (`ask`), backup, credits |
| `back.js` | What Back closes first, the predictive back preview, bar colours, what stops when the app is hidden |
| `motion.js`, `touch.js`, `motion.css` | Springs, transitions, gestures |
| `lang.js`, `lang-data.js`, `lang/` | Translating text in place |

Kotlin: `Bridge` answers the page's requests, `FileStore` keeps text in `files/kv` and media in `files/media`, `Exporter` and `Photos` let things out, `VaultKey` is the keystore half of the vault key.

## How it works
- A screen is `V['id']=()=>html`. `data-a="name:arg"` on an element calls `A.name(arg)`. Change state, then `rr()`.
- `S` and `S.x` (called `X`) are saved as one JSON text per key. Personal state must be listed in `ACS` / `ACX` (`data2.js`), or it leaks between accounts.
- Make entries with `newE()` only. Guard `byId(x)`: every entry can be deleted, also the samples.
- Writing is never dropped. What would leave an open edit goes through `held(f)`, which asks first. The open edit is kept in `X.edt`, so it is there again when Android has ended the app. Change the text of an entry inside `inStep(e, f)`: the full editors (P17, P67) keep a copy of the note they opened, and whatever is not unsaved there follows, field by field. If the text was changed in both places, `X.leMix` / `X.peMix` is set and the next save or opening asks. The formal page (P18, `X.formalBody`) and the journal `e2` are one entry; `fmlKeep()` writes one to the other.
- What the user wrote gets `data-nt` where it is shown, or it is translated when it matches a menu word. For a sentence with a name in it use `Tn('Send to {}', name)`.
- Say that something was saved only after `await store.flush()` is true (`camSaid`): a full phone has its own message, and the later one would cover it.
- A web address is `data-a="web:https…"`; it opens in the phone's browser.
- Own photos are keys `u_…` in `S.pics` (what is shown) and `S.orig` (as it came); their files are under `/media/`. Files nothing refers to are removed at the next start.
- A vault key or an open vault item never goes into `S` or `X`. Moods never reach a cover, a post, an export or the Agent.
- Slow drawing: moving lights and skies report to `gfx` (`lumen.js`). Where frames keep coming late, `<html>` gets the class `calm`: endless ornaments stand still, the lights take longer steps and wait while you touch. Add a new endless animation to the list in `phone.css`.
- The start: the app's icon stays over the page (`hang()` in `MainActivity`) until ten frames are out, because the first ones can take long.
- Android can end the app while its file screen is open. `MainActivity` remembers what the screen was for, `Bridge.late()` finishes or tidies up, and the page is told through `native.ask('late')`.
- The screen stays on while something is recorded, played or breathed along with (`up` in `phoneSync`). Leaving the app, Back and the X end a recording and keep it.
- While the shutter is closed (`camShut.on`) no action and no Back is answered, and the camera stays on even when the app is left.
- A web view cannot read HEIC. `asJpeg()` lets Android decode it, in memory.
- A photo is the largest the camera offers, up to twelve megapixels, or the frame on screen if that is larger. The camera is switched off as soon as the picture is in hand.
- The picture of a page (cover, card, postcard) is drawn from an SVG with fonts and photos packed in.
- Scripts are only allowed from the app itself (content security policy), so no inline handlers.

## Tests
`gradlew.bat :app:connectedDebugAndroidTest` on a phone or emulator. `StoreTest` covers storage, backup, shared photos and the vault key. `ScreensTest` runs the scripts in `app/src/androidTest/assets/` inside the page: each returns a list of what is wrong, and the list must be empty. They reset the debug app.

## Known limits
- Suggestions, chat and the Agent follow simple rules. Samples and what the Agent says stay in English.
- Only Android 17 was tested, on an emulator. Smoothness, a real camera and a real microphone were not judged there.
- The predictive back preview needs Android 14 or newer, and shows only for ordinary pages, not for rooms that open from a button.
