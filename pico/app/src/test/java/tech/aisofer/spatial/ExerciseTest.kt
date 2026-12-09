package tech.aisofer.spatial

import org.junit.Assert.*
import org.junit.Test
import java.io.File

class ExerciseTest {
    private val exercises = readExercises(File(System.getProperty("sofer.lessons")).readText())

    @Test fun loadsOnlyTheOriginalSeven() {
        assertEquals(listOf("g1-s1", "g1-s2", "g1-s3", "n1-s1", "n1-s2", "d1-s1", "d1-s2"),
            exercises.map { it.id })
    }

    @Test fun rebuildsEveryCanonicalSentenceIncludingAttachedPrefixes() {
        for (exercise in exercises) {
            val order = exercise.tokens.indices.toList()
            assertEquals(exercise.id, exercise.arabic, exercise.assemble(order))
            assertTrue(exercise.correct(order))
            assertTrue(exercise.tokens.all { it.meaning.isNotBlank() && it.reading.isNotBlank() })
        }
    }

    @Test fun rejectsIncompleteReorderedAndRepeatedSelections() {
        for (exercise in exercises) {
            val order = exercise.tokens.indices.toList()
            assertEquals(order, exercise.trayOrder().sorted())
            assertFalse(exercise.correct(exercise.trayOrder()))
            assertFalse(exercise.correct(order.dropLast(1)))
            assertFalse(exercise.correct(order.map { 0 }))
            assertEquals("", exercise.assemble(emptyList()))
        }
    }
}
