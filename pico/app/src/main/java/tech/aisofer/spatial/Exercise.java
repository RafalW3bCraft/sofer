package tech.aisofer.spatial;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** An ordered sentence with stable token identities and its original word boundaries. */
public final class Exercise {
    public static final class Token {
        public final String text;
        public final String meaning;
        public final String reading;
        public final boolean joinsPrevious;

        public Token(String text, String meaning, String reading, boolean joinsPrevious) {
            this.text = text;
            this.meaning = meaning;
            this.reading = reading;
            this.joinsPrevious = joinsPrevious;
        }
    }

    public final String id;
    public final String prompt;
    public final String arabic;
    public final List<Token> tokens;

    public Exercise(String id, String prompt, String arabic, List<Token> tokens) {
        this.id = id;
        this.prompt = prompt;
        this.arabic = arabic;
        this.tokens = Collections.unmodifiableList(new ArrayList<>(tokens));
    }

    public List<Integer> trayOrder() {
        List<Integer> order = new ArrayList<>();
        for (int i = 0; i < tokens.size(); i++) order.add(i);
        Collections.rotate(order, 1);
        return order;
    }

    public String assemble(List<Integer> selection) {
        StringBuilder result = new StringBuilder();
        for (int i = 0; i < selection.size(); i++) {
            int index = selection.get(i);
            Token current = tokens.get(index);
            // A prefix (e.g. wa-) joins the following token in canonical order.
            boolean joined = i > 0 && current.joinsPrevious && selection.get(i - 1) == index - 1;
            if (i > 0 && !joined) result.append(' ');
            result.append(current.text);
        }
        return result.toString();
    }

    public boolean correct(List<Integer> selection) {
        if (selection.size() != tokens.size()) return false;
        for (int i = 0; i < selection.size(); i++) {
            if (selection.get(i) != i) return false;
        }
        return true;
    }
}
