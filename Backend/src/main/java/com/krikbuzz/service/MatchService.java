
package com.krikbuzz.service;

import com.krikbuzz.model.Ball;
import com.krikbuzz.repo.BallRepository;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class MatchService {

    private final BallRepository balls;

    public MatchService(BallRepository b) {
        this.balls = b;
    }

    public List<Map<String, Object>> matches() {
        Map<String, Object> m = new LinkedHashMap<>();

        m.put("id", "demo");
        m.put("name", "India vs Australia");
        m.put("status", "LIVE");
        m.put("format", "ODI");
        m.put("venue", "Wankhede Stadium, Mumbai");

        return List.of(m);
    }

    public List<Ball> after(String id, long seq) {
        return balls.findByMatchIdAndSeqGreaterThanOrderBySeqAsc(id, seq);
    }

    public Map<String, Object> score(String id) {

        List<Ball> all = balls.findByMatchIdOrderBySeqAsc(id);

        int runs = 0;
        int wk = 0;
        int legal = 0;

        for (Ball b : all) {
            runs += b.totalRuns();

            if (b.wicket) {
                wk++;
            }

            if (b.legal) {
                legal++;
            }
        }

        double rr = legal == 0 ? 0.0 : (runs * 6.0 / legal);

        Map<String, Object> out = new LinkedHashMap<>();

        out.put("id", id);
        out.put("runs", runs);
        out.put("wickets", wk);
        out.put("legalBalls", legal);
        out.put("overs", (legal / 6) + "." + (legal % 6));
        out.put("runRate", Math.round(rr * 100.0) / 100.0);
        out.put("balls", all);

        return out;
    }
}
