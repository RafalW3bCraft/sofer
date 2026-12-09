# Sofer Spatial

Practice seven beginner Modern Standard Arabic sentences in a PICO lesson window. Read the English prompt, select Arabic tiles from right to left, and check the resulting sentence. Open the separate word-guide window for transliteration and meaning while keeping the exercise in view. All lesson content comes from the local Sofer curriculum. The exercise runs offline and requires no learner account or AI service.

## Build and test

Use a full JDK 17, Android SDK Platform 35, Build Tools 35.0.0 and a PICO OS 6 device or the official PICO emulator. Clone the whole repository so the canonical lesson file is available. From the repository root:

```sh
cd pico
./gradlew :app:testDebugUnitTest :app:assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n tech.aisofer.spatial/.LessonActivity
```

On Windows use `gradlew.bat`. The Android module pins PICO Spatial SDK 6.3.4. The emulator and environment setup are documented in [PICO's quickstart](https://developer.picoxr.com/document/pico-cli/quickstart-spatial/).

## Try it on PICO

1. Open the first greeting. Choose **Word guide**, read both meanings, and close the guide.
2. Select the tiles in the wrong order and press **Check sentence**. The answer stays editable. Use **Undo** to remove the last tile.
3. Assemble **ٱلسَّلَامُ عَلَيْكُمْ**, check it, and continue. In the second exercise, the conjunction **وَ** joins the next token without an extra space.
4. Complete the greeting, number, and direction exercises. Check that the completion screen offers a fresh practice session.

## Development note: an Arabic tile is not always a word

The second greeting is a useful porting test. Its opening word contains the conjunction **وَ** and the following pronoun phrase. Sofer teaches them as separate tokens but displays them as one written word. Inserting a space between every selected tile changes the Arabic.

The spatial client reads each token's offsets from the same JSON as the web app. It joins adjacent selected tiles only when their original offsets touch and they are in the original order. The test suite reconstructs every trusted sentence and compares it with the original Arabic character for character. It also checks incorrect, partial and repeated selections. Draft lessons are excluded.

The existing Sofer web project supplied the lesson content. The Kotlin window, word-guide subwindow, exercise state, Android project and tests are the new PICO work. The web project remains independently runnable.
