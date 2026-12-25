
package com.krikbuzz.service;

import com.krikbuzz.model.Ball;
import com.krikbuzz.repo.BallRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Component
public class BallSimulator {

    private final BallRepository repo;
    private final LiveSocketHub hub;
    private final PredictionService predictions;

    private long seq;
    private int innings = 1;
    private int legalBall = 0;
    private int over = 0;
    private int wickets = 0;

    private final boolean enabled;

    private static final String MATCH_ID = "demo";

    private static final String[] BATTERS = {
        "A Sharma", "S Gill", "V Kohli", "S Iyer",
        "H Pandya", "R Jadeja", "R Pant", "A Patel",
        "M Shami", "J Bumrah", "K Yadav"
    };

    private static final String[] BOWLERS = {
        "M Starc", "P Cummins", "J Hazlewood"
    };

    public BallSimulator(
            BallRepository repo,
            LiveSocketHub hub,
            PredictionService predictions,
            @Value("${app.simulator.enabled:true}") boolean enabled
    ) {
        this.repo = repo;
        this.hub = hub;
        this.predictions = predictions;
        this.enabled = enabled;

        restoreState();
    }

    private void restoreState() {

        List<Ball> history =
                repo.findByMatchIdOrderBySeqAsc(MATCH_ID);

        if (history.isEmpty()) {
            System.out.println("Starting a new match.");
            return;
        }

        Ball last = history.get(history.size() - 1);

        seq = last.seq;
        innings = last.innings;

        over = Math.max(0, last.overNumber - 1);
        legalBall = 0;
        wickets = 0;

        for (Ball ball : history) {

            if (ball.innings == innings) {

                if (ball.wicket) {
                    wickets++;
                }

                if (ball.overNumber == last.overNumber
                        && ball.legal) {
                    legalBall++;
                }
            }
        }

        if (legalBall >= 6) {
            over++;
            legalBall = 0;
        }

        System.out.println(
                "Simulator restored: seq=" + seq
                + ", innings=" + innings
                + ", over=" + over
                + ", legalBall=" + legalBall
                + ", wickets=" + wickets
        );
    }

    @Scheduled(
        fixedDelayString = "${app.simulator.interval-ms:3000}"
    )
    public synchronized void tick() {

        if (!enabled) {
            return;
        }

        try {
            generate();
        } catch (IllegalStateException e) {
            System.out.println(
                    "Simulator stopped: " + e.getMessage()
            );
        }
    }

    public synchronized Ball generate() {

        // First innings completed: start second innings.
        if (innings == 1 && wickets >= 10) {

            innings = 2;
            wickets = 0;
            over = 0;
            legalBall = 0;

            System.out.println(
                    "First innings completed. Second innings started!"
            );
        }

        // Both innings completed.
        if (innings == 2 && wickets >= 10) {
            throw new IllegalStateException(
                    "Match completed: both innings have finished."
            );
        }

        int n = ThreadLocalRandom.current().nextInt(10);

        int runs = 0;
        int extra = 0;

        boolean legal = true;
        boolean wicket = false;

        String extraType = "NONE";

        switch (n) {

            case 0:
                runs = 0;
                break;

            case 1:
            case 6:
                runs = 1;
                break;

            case 2:
                runs = 2;
                break;

            case 3:
                runs = 3;
                break;

            case 4:
                runs = 4;
                break;

            case 5:
                runs = 6;
                break;

            case 7:
                legal = false;
                extra = 1;
                extraType = "WIDE";
                break;

            case 8:
                legal = false;
                extra = 1;
                extraType = "NO_BALL";
                break;

            case 9:
                runs = 0;
                wicket = true;
                break;

            default:
                runs = 0;
        }

        Ball ball = new Ball();

        ball.matchId = MATCH_ID;
        ball.seq = ++seq;
        ball.innings = innings;
        ball.overNumber = over + 1;
        ball.ballInOver = legalBall + 1;

        ball.batterRuns = runs;
        ball.extraRuns = extra;
        ball.extraType = extraType;

        ball.wicket = wicket;
        ball.legal = legal;

        ball.batter =
                BATTERS[(int) ((seq / 4) % BATTERS.length)];

        ball.bowler =
                BOWLERS[(int) ((seq / 18) % BOWLERS.length)];

        if (wicket) {
            ball.commentary = "WICKET! The batter is out.";
        } else if (runs == 4) {
            ball.commentary = "FOUR! Driven to the boundary.";
        } else if (runs == 6) {
            ball.commentary = "SIX! That's a maximum.";
        } else if (extraType.equals("WIDE")) {
            ball.commentary = "Wide ball! One extra run.";
        } else if (extraType.equals("NO_BALL")) {
            ball.commentary = "No ball! One extra run.";
        } else if (runs == 0) {
            ball.commentary = "Dot ball. Good delivery.";
        } else {
            ball.commentary =
                    "They take " + (runs + extra) + " run(s).";
        }

        // Save and broadcast.
        repo.save(ball);
        hub.publish(ball);

        if (wicket) {
            wickets++;
        }

        if (legal) {

            legalBall++;

            if (legalBall == 6) {

                int completedOver = over + 1;

                predictions.scoreCompletedOver(
                        MATCH_ID,
                        innings,
                        completedOver
                );

                over++;
                legalBall = 0;
            }
        }

        if (wickets >= 10) {
            System.out.println(
                    "Innings " + innings + " completed!"
            );
        }

        return ball;
    }
}
