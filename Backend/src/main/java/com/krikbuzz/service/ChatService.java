
package com.krikbuzz.service;

import com.krikbuzz.model.ChatMessage;
import com.krikbuzz.repo.ChatRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ChatService {

    private final ChatRepository repo;

    private final Map<String, Deque<Instant>> recent =
            new ConcurrentHashMap<>();

    public ChatService(ChatRepository repo) {
        this.repo = repo;
    }

    public ChatMessage send(String match, String email, String text) {

        String clean = text == null ? "" : text.trim();

        if (clean.isEmpty() || clean.length() > 500) {
            throw new IllegalArgumentException(
                    "Message must contain 1-500 characters"
            );
        }

        // Rate limit: maximum 5 messages in 10 seconds per user
        Instant now = Instant.now();

        Deque<Instant> queue =
                recent.computeIfAbsent(email, key -> new ArrayDeque<>());

        synchronized (queue) {

            while (!queue.isEmpty()
                    && !queue.peekFirst().isAfter(now.minusSeconds(10))) {
                queue.removeFirst();
            }

            if (queue.size() >= 5) {
                throw new RateLimitException(
                        "Maximum 5 messages allowed in 10 seconds"
                );
            }

            queue.addLast(now);
        }

        // Basic content moderation
        String lower = clean.toLowerCase(Locale.ROOT);

        List<String> blockedTerms = List.of(
                "kill yourself",
                "racial slur",
                "threaten you"
        );

        if (blockedTerms.stream().anyMatch(lower::contains)) {
            throw new ModerationException(
                    "Message blocked by moderation"
            );
        }

        // Save accepted message
        ChatMessage message = new ChatMessage();
        message.matchId = match;
        message.userEmail = email;
        message.text = clean;

        return repo.save(message);
    }

    public List<ChatMessage> recent(String match) {
        return repo.findTop100ByMatchIdOrderByCreatedAtDesc(match);
    }

    public static class ModerationException
            extends RuntimeException {

        public ModerationException(String message) {
            super(message);
        }
    }

    public static class RateLimitException
            extends RuntimeException {

        public RateLimitException(String message) {
            super(message);
        }
    }
}
