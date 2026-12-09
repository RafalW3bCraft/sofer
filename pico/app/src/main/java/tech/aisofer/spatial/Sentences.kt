package tech.aisofer.spatial

import org.json.JSONObject

internal fun readExercises(source: String): List<Exercise> {
    val trusted = setOf("greetings-1", "numbers-1", "directions-1")
    val lessons = JSONObject(source).getJSONArray("lessons")
    return buildList {
        for (i in 0 until lessons.length()) {
            val lesson = lessons.getJSONObject(i)
            if (lesson.getString("id") !in trusted || lesson.optString("reviewStatus") == "draft") continue
            val sentences = lesson.getJSONArray("sentences")
            for (j in 0 until sentences.length()) {
                val sentence = sentences.getJSONObject(j)
                val parts = sentence.getJSONArray("tokens")
                val tokens = (0 until parts.length()).map { k ->
                    val part = parts.getJSONObject(k)
                    val joined = k > 0 && parts.getJSONObject(k - 1).getInt("end") == part.getInt("start")
                    Exercise.Token(part.getString("arabic"), part.getString("meaning"),
                        part.getString("transliteration"), joined)
                }
                add(Exercise(sentence.getString("id"), sentence.getString("english"),
                    sentence.getString("arabic"), tokens))
            }
        }
    }
}
