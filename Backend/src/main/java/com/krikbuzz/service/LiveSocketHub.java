
package com.krikbuzz.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.krikbuzz.model.Ball;
import com.krikbuzz.repo.BallRepository;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class LiveSocketHub implements WebSocketHandler {

    private final Map<String, Set<WebSocketSession>> sessions =
            new ConcurrentHashMap<>();

    private final BallRepository balls;
    private final ObjectMapper mapper;

    public LiveSocketHub(BallRepository b, ObjectMapper m) {
        this.balls = b;
        this.mapper = m;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {

        String match = param(session, "matchId", "demo");
        long since;

        try {
            since = Long.parseLong(param(session, "since", "0"));
        } catch (NumberFormatException e) {
            since = 0;
        }

        Set<WebSocketSession> set =
                sessions.computeIfAbsent(
                        match,
                        key -> ConcurrentHashMap.newKeySet()
                );

        synchronized (set) {

            if (!session.isOpen()) {
                return;
            }

            // Register the session before replaying historical balls.
            set.add(session);

            try {
                List<Ball> history =
                        balls.findByMatchIdAndSeqGreaterThanOrderBySeqAsc(
                                match,
                                since
                        );

                for (Ball ball : history) {

                    if (!session.isOpen()) {
                        break;
                    }

                    send(session, ballMessage(ball));
                }

            } catch (Exception e) {

                System.out.println(
                        "WebSocket replay stopped for session "
                                + session.getId()
                );

                set.remove(session);
                closeQuietly(session);
            }
        }
    }

    public void publish(Ball ball) {

        Set<WebSocketSession> set =
                sessions.get(ball.matchId);

        if (set == null || set.isEmpty()) {
            return;
        }

        synchronized (set) {

            Iterator<WebSocketSession> iterator =
                    set.iterator();

            while (iterator.hasNext()) {

                WebSocketSession session = iterator.next();

                if (!session.isOpen()) {
                    iterator.remove();
                    continue;
                }

                try {
                    send(session, ballMessage(ball));

                } catch (Exception e) {

                    iterator.remove();
                    closeQuietly(session);
                }
            }
        }
    }

    private Map<String, Object> ballMessage(Ball ball) {

        Map<String, Object> message = new LinkedHashMap<>();

        message.put("type", "ball");
        message.put("seq", ball.seq);
        message.put("innings", ball.innings);
        message.put("over", ball.overNumber);
        message.put("ball", ball.ballInOver);
        message.put("runs", ball.batterRuns);
        message.put("extraRuns", ball.extraRuns);
        message.put("extraType", ball.extraType);
        message.put("wicket", ball.wicket);
        message.put("legal", ball.legal);
        message.put("batter", ball.batter);
        message.put("bowler", ball.bowler);
        message.put("commentary", ball.commentary);

        return message;
    }

    private void send(
            WebSocketSession session,
            Object message
    ) throws Exception {

        if (!session.isOpen()) {
            throw new IllegalStateException(
                    "WebSocket session is closed"
            );
        }

        session.sendMessage(
                new TextMessage(
                        mapper.writeValueAsString(message)
                )
        );
    }

    private void closeQuietly(WebSocketSession session) {

        try {
            if (session.isOpen()) {
                session.close(CloseStatus.NORMAL);
            }
        } catch (Exception ignored) {
            // Session is already disconnected.
        }
    }

    private String param(
            WebSocketSession session,
            String key,
            String defaultValue
    ) {

        if (session.getUri() == null) {
            return defaultValue;
        }

        String query = session.getUri().getQuery();

        if (query != null) {

            for (String part : query.split("&")) {

                String[] values = part.split("=", 2);

                if (values.length == 2 && values[0].equals(key)) {
                    return values[1];
                }
            }
        }

        return defaultValue;
    }

    @Override
    public void handleMessage(
            WebSocketSession session,
            WebSocketMessage<?> message
    ) {
        // No client messages required.
    }

    @Override
    public void handleTransportError(
            WebSocketSession session,
            Throwable exception
    ) {

        Set<WebSocketSession> set =
                sessions.values().stream()
                        .filter(s -> s.contains(session))
                        .findFirst()
                        .orElse(null);

        if (set != null) {
            synchronized (set) {
                set.remove(session);
            }
        }

        closeQuietly(session);
    }

    @Override
    public void afterConnectionClosed(
            WebSocketSession session,
            CloseStatus status
    ) {

        sessions.values().forEach(set -> {
            synchronized (set) {
                set.remove(session);
            }
        });
    }

    @Override
    public boolean supportsPartialMessages() {
        return false;
    }
}
