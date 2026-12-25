
package com.krikbuzz.service;

import com.krikbuzz.model.Ball;
import com.krikbuzz.repo.BallRepository;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AskService {

    private final BallRepository balls;
    private final GroqService groq;

    public AskService(BallRepository balls, GroqService groq) {
        this.balls = balls;
        this.groq = groq;
    }

    public String answer(String match, String question) {

        List<Ball> data =
                balls.findByMatchIdOrderBySeqAsc(match);

        if (data.isEmpty()) {
            return "I don't have match data yet, so I can't answer that accurately.";
        }

        Map<Integer, List<Ball>> inningsData =
                data.stream().collect(
                    Collectors.groupingBy(
                        b -> b.innings,
                        TreeMap::new,
                        Collectors.toList()
                    )
                );

        StringBuilder matchContext = new StringBuilder();

        Map<String, Integer> batterScores = new HashMap<>();

        for (Map.Entry<Integer, List<Ball>> entry
                : inningsData.entrySet()) {

            int inningsNumber = entry.getKey();
            List<Ball> inningBalls = entry.getValue();

            int runs = 0;
            int wickets = 0;
            int legal = 0;

            for (Ball b : inningBalls) {

                runs += b.totalRuns();

                if (b.wicket) {
                    wickets++;
                }

                if (b.legal) {
                    legal++;
                }

                if (b.batter != null) {
                    batterScores.merge(
                        b.batter,
                        b.batterRuns,
                        Integer::sum
                    );
                }
            }

            String overs =
                    (legal / 6) + "." + (legal % 6);

            double runRate =
                    legal == 0 ? 0 : runs * 6.0 / legal;

            matchContext
                .append("\nINNINGS ")
                .append(inningsNumber)
                .append("\nScore: ")
                .append(runs)
                .append("/")
                .append(wickets)
                .append("\nOvers: ")
                .append(overs)
                .append("\nRun rate: ")
                .append(String.format(Locale.ROOT, "%.2f", runRate))
                .append("\n");
        }

        matchContext
            .append("\nBatter scores: ")
            .append(batterScores)
            .append("\nRecent ball information:\n");

        int start = Math.max(0, data.size() - 30);

        for (int i = start; i < data.size(); i++) {

            Ball b = data.get(i);

            matchContext
                .append("Innings ")
                .append(b.innings)
                .append(", Over ")
                .append(b.overNumber)
                .append(", Ball ")
                .append(b.ballInOver)
                .append(": Batter=")
                .append(b.batter)
                .append(", Bowler=")
                .append(b.bowler)
                .append(", Runs=")
                .append(b.totalRuns())
                .append(", Wicket=")
                .append(b.wicket)
                .append(", Commentary=")
                .append(b.commentary)
                .append("\n");
        }

        String questionLower =
                question.toLowerCase(Locale.ROOT);

        // Reliable database-based fallback.
        if (questionLower.contains("top scorer")
                || questionLower.contains("highest scorer")) {

            var top = batterScores.entrySet()
                    .stream()
                    .max(Map.Entry.comparingByValue())
                    .orElse(null);

            if (top == null) {
                return "Top scorer information is unavailable.";
            }

            return top.getKey() + " is the top scorer with "
                    + top.getValue() + " runs.";
        }

        // Ask Groq using separated innings data.
        String aiAnswer = groq.answer(
                matchContext.toString(),
                question
        );

        if (aiAnswer != null && !aiAnswer.isBlank()) {
            return aiAnswer.trim();
        }

        // Fallback score response.
        if (questionLower.contains("score")
                || questionLower.contains("current")) {

            StringBuilder result = new StringBuilder();

            for (Map.Entry<Integer, List<Ball>> entry
                    : inningsData.entrySet()) {

                int runs = 0;
                int wickets = 0;
                int legal = 0;

                for (Ball b : entry.getValue()) {
                    runs += b.totalRuns();
                    if (b.wicket) wickets++;
                    if (b.legal) legal++;
                }

                if (result.length() > 0) {
                    result.append(" | ");
                }

                result.append("Innings ")
                        .append(entry.getKey())
                        .append(": ")
                        .append(runs)
                        .append("/")
                        .append(wickets)
                        .append(" after ")
                        .append(legal / 6)
                        .append(".")
                        .append(legal % 6)
                        .append(" overs");
            }

            return result.toString();
        }

        return "I can see the match data, but please ask about a specific innings, score, batter or bowler.";
    }
}
