# Lumina Atlas for Android

A photo journal with a large, warm, editorial look: photographs, short notes, the light of the day, a map of where you walked, and a private vault. 119 screens, two modes (Lifestyle and Pro), light and dark.

<p>
<img src="docs/home.webp" width="24%" alt="Home: today's date, search and the latest journal">
<img src="docs/entry.webp" width="24%" alt="A journal entry under its photograph">
<img src="docs/atlas.webp" width="24%" alt="Memory atlas: journals pinned to a city map">
<img src="docs/weather.webp" width="24%" alt="The weather of a day over a photograph">
</p>
<p>
<img src="docs/cover.webp" width="24%" alt="Cover studio: the week as a magazine cover">
<img src="docs/light.webp" width="24%" alt="Today's light, hour by hour">
<img src="docs/pro.webp" width="24%" alt="Pro mode in dark">
<img src="docs/sanctuary.webp" width="24%" alt="Sanctuary: a quiet room">
</p>

## Try it

- **On a phone:** download the APK from [Releases](../../releases) and open it. Needs Android 12 or newer.
- **In Android Studio:** open this folder, wait for the sync, press Run. Needs Android SDK 37. Nothing else to install.

```powershell
.\gradlew.bat :app:assembleDebug
```

## What is real and what is a demo

The app has no internet permission, so nothing leaves the phone unless you share or export it yourself.

| Works on your phone | Sample data or a demo |
|---|---|
| Writing, editing, deleting with undo, search, tags, favourites | The date (always 15 November), the weather, and the journals you start with |
| Camera for photos and clips, voice notes, import of photos and audio | GPS, workouts and heart rate |
| Sharing through Android, saving to Photos, export as Markdown, JSON or GPX | Community, social networks, sending to a person in the app, accounts, sync and billing: they say that nothing is sent |
| Backup of your journals to one file, and restore | Suggestions, answers and transcripts: simple rules, not an AI model |
| Private vault: a passcode plus a key that stays in the phone's secure hardware | RAW files, reminders and the recording devices. The city on the maps is invented; the World Atlas is real |

- A backup file is not encrypted, and it leaves the vault out.
- A vault can only be opened on the phone that made it. Nobody can recover a lost passcode.
- Interface in English, Chinese (simplified and traditional) and Japanese. 16 more languages are partly translated. No native speaker has checked the translations.
- Text follows the design's own sizes, not Android's font size setting.

## How it is built

The screens are hand-written HTML, CSS and JavaScript in `web/`, without a framework. One Kotlin activity shows them full screen in a web view and gives them what a phone has: camera and microphone, files, the share sheet, the Back gesture, the keystore.

| Path | Holds |
|---|---|
| `web/` | Screens, styles, photographs, fonts, translations. The Gradle task `bundleWeb` joins them on every build |
| `app/src/main/java/app/lumina/atlas/` | `MainActivity` (window, Back, permissions), `Bridge` (the one channel between page and phone), `FileStore` (storage, backup), `Exporter`, `Photos`, `VaultKey` |
| `app/src/androidTest/` | Tests that run on a phone or emulator |

Start with [CLAUDE.md](CLAUDE.md) if you want to change something.

## Tests

```powershell
.\gradlew.bat :app:connectedDebugAndroidTest
```

They open every screen in both modes, light and dark, in five languages and with an empty journal, press every button, check Back, writing, accounts, backup and restore, and that a shared photo carries no location. They erase the journal of the **debug** app, not of the released one.

## Licence

[MIT](LICENSE) for the code. The photographs (Unsplash), fonts (OFL), the Paper Shaders gradient (Apache 2.0) and the Natural Earth map data belong to others: see [NOTICE.md](NOTICE.md).
