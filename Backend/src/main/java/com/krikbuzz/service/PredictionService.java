
package com.krikbuzz.service;

import com.krikbuzz.model.*;
import com.krikbuzz.repo.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class PredictionService {

    private final PredictionRepository predictions;
    private final BallRepository balls;

    public PredictionService(
            PredictionRepository predictions,
            BallRepository balls) {
        this.predictions = predictions;
        this.balls = balls;
    }

    @Transactional
    public Prediction create(
            String match,
            String email,
            int innings,
            int over,
            String bucket) {

        if (!List.of("0-5", "6-10", "11+").contains(bucket)) {
            throw new IllegalArgumentException(
                    "Bucket must be 0-5, 6-10 or 11+"
            );
        }

        if (innings < 1 || over < 1) {
            throw new IllegalArgumentException(
                    "Invalid innings or over number"
            );
        }

        List<Ball> matchBalls =
                balls.findByMatchIdOrderBySeqAsc(match);

        long legal = matchBalls.stream()
                .filter(b -> b.innings == innings && b.legal)
                .count();

        int currentOver = (int) (legal / 6) + 1;

        if (over <= currentOver) {
            throw new IllegalArgumentException(
                    "Predictions are locked when the over starts"
            );
        }

        if (predictions.existsByMatchIdAndUserEmailAndInningsAndOverNumber(
                match, email, innings, over)) {
            throw new IllegalArgumentException(
                    "Only one prediction per fan per over"
            );
        }

        Prediction p = new Prediction();
        p.matchId = match;
        p.userEmail = email;
        p.innings = innings;
        p.overNumber = over;
        p.bucket = bucket;
        p.points = 0;

        return predictions.save(p);
    }

    // Calculate actual runs in a completed over
    @Transactional
    public void scoreCompletedOver(String match, int innings, int over) {

        List<Ball> overBalls =
                balls.findByMatchIdOrderBySeqAsc(match)
                        .stream()
                        .filter(b -> b.innings == innings
                                && b.overNumber == over)
                        .toList();

        if (overBalls.isEmpty()) {
            return;
        }

        boolean completed = overBalls.stream()
                .anyMatch(b -> b.legal && b.ballInOver == 6);

        if (!completed) {
            return;
        }

        int actualRuns = overBalls.stream()
                .mapToInt(Ball::totalRuns)
                .sum();

        String actualBucket;

        if (actualRuns <= 5) {
            actualBucket = "0-5";
        } else if (actualRuns <= 10) {
            actualBucket = "6-10";
        } else {
            actualBucket = "11+";
        }

        for (Prediction p : predictions.findByMatchId(match)) {

            if (p.innings == innings
                    && p.overNumber == over
                    && (p.points == null || p.points == 0)) {

                p.points = p.bucket.equals(actualBucket) ? 10 : 3;
                predictions.save(p);
            }
        }
    }

    public List<Map<String, Object>> leaderboard(String match) {

        Map<String, Integer> score = new HashMap<>();

        for (Prediction p : predictions.findByMatchId(match)) {

            score.merge(
                    p.userEmail,
                    p.points == null ? 0 : p.points,
                    Integer::sum
            );
        }

        return score.entrySet()
                .stream()
                .sorted((a, b) -> Integer.compare(
                        b.getValue(), a.getValue()))
                .map(e -> Map.<String, Object>of(
                        "email", e.getKey(),
                        "points", e.getValue()
                ))
                .toList();
    }
}
