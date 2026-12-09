package tech.aisofer.spatial

import android.app.Application
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.design.Button
import com.pico.spatial.ui.design.PicoTheme
import com.pico.spatial.ui.design.Text
import com.pico.spatial.ui.design.windows.Subwindow
import com.pico.spatial.ui.foundation.dsl.SpatialAppScope
import com.pico.spatial.ui.foundation.dsl.DefaultWindowContainer
import com.pico.spatial.ui.foundation.dsl.launch
import com.pico.spatial.ui.platform.stub.SpatialLaunchActivity

class LessonActivity : SpatialLaunchActivity()

class SoferApplication : Application() {
    private lateinit var exercises: List<Exercise>

    override fun onCreate() {
        super.onCreate()
        exercises = assets.open("lessons.json").bufferedReader().use { readExercises(it.readText()) }
        launch(::showLessons)
    }

    private fun showLessons(scope: SpatialAppScope) = with(scope) {
        DefaultWindowContainer {
            PicoTheme {
                LessonBook(exercises, Modifier.windowConstraints(minWidth = 960.dp, minHeight = 640.dp))
            }
        }
    }
}

@Composable
private fun LessonBook(exercises: List<Exercise>, modifier: Modifier) {
    var page by rememberSaveable { mutableIntStateOf(0) }
    val complete = page == exercises.size
    Column(modifier.fillMaxSize().background(Color(0xff152d2e)).verticalScroll(rememberScrollState())
        .padding(40.dp), verticalArrangement = Arrangement.spacedBy(18.dp)) {
        if (complete) {
            Text("Practice complete", style = PicoTheme.typography.headlineLarge)
            Text("You reconstructed all ${exercises.size} sentences.")
            Button(onClick = { page = 0 }) { Text("Practice again") }
        } else {
            Text("Sofer   /   Sentence ${page + 1} of ${exercises.size}")
            key(exercises[page].id) {
                SentenceBoard(exercises[page]) { page++ }
            }
        }
    }
}

@Composable
private fun SentenceBoard(exercise: Exercise, next: () -> Unit) {
    var selected by rememberSaveable { mutableStateOf(intArrayOf()) }
    var checked by rememberSaveable { mutableStateOf(false) }
    var guide by rememberSaveable { mutableStateOf(false) }
    val correct = checked && exercise.correct(selected.toList())

    Text(exercise.prompt, style = PicoTheme.typography.headlineLarge)
    Text("Select Arabic tiles in reading order.")
    Row(Modifier.fillMaxWidth().background(Color(0xff254344), RoundedCornerShape(16.dp))
        .padding(20.dp), horizontalArrangement = Arrangement.End) {
        Text(if (selected.isEmpty()) "…" else exercise.assemble(selected.toList()),
            style = PicoTheme.typography.headlineLarge)
    }

    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            exercise.trayOrder().forEach { index ->
                Button(onClick = {
                    if (index !in selected && !correct) {
                        selected += index
                        checked = false
                    }
                }, enabled = index !in selected && !correct) {
                    Text(exercise.tokens[index].text, style = PicoTheme.typography.headlineLarge)
                }
            }
        }
    }
    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Button(onClick = { guide = true }) { Text("Word guide") }
        Button(onClick = { selected = selected.copyOf(selected.size - 1); checked = false },
            enabled = selected.isNotEmpty() && !correct) { Text("Undo") }
        if (correct) {
            Button(onClick = next) { Text("Continue") }
        } else {
            Button(onClick = { checked = true }, enabled = selected.size == exercise.tokens.size) {
                Text("Check sentence")
            }
        }
    }
    if (checked) Text(if (correct) "Correct — ${exercise.prompt}" else "Try another order. Undo a tile or consult the word guide.")
    if (guide) {
        Subwindow {
            Column(Modifier.fillMaxSize().background(Color(0xff193638)).verticalScroll(rememberScrollState())
                .padding(28.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Text("Word guide", style = PicoTheme.typography.headlineLarge)
                for (index in exercise.trayOrder()) {
                    val token = exercise.tokens[index]
                    Text(token.text, style = PicoTheme.typography.headlineLarge)
                    Text(token.reading + "   ·   " + token.meaning)
                }
                Button(onClick = { guide = false }) { Text("Close guide") }
            }
        }
    }
}
