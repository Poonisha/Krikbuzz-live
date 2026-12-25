
package com.krikbuzz.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.*;

@Service
public class GroqService {

    private final RestClient restClient;

    @Value("${app.groq.api-key:}")
    private String apiKey;

    @Value("${app.groq.model:llama-3.3-70b-versatile}")
    private String model;

    public GroqService(RestClient.Builder builder) {
        this.restClient = builder
                .baseUrl("https://api.groq.com/openai/v1")
                .build();
    }

    @SuppressWarnings("unchecked")
    public String answer(String matchContext, String question) {

        if (apiKey == null || apiKey.isBlank()) {
            return null;
        }

        try {

            String systemPrompt = """
                You are Krikbuzz AI, a cricket match assistant.

                STRICT RULES:
                1. Answer ONLY using the supplied MATCH DATA.
                2. Treat Innings 1 and Innings 2 as separate innings.
                3. NEVER add the runs or wickets of different innings.
                4. NEVER describe the combined total as the current score.
                5. When asked for the current score, report the latest innings
                   separately and identify its innings number.
                6. When asked for both innings, show each innings separately.
                7. Use the exact overs supplied for each innings.
                8. Do not invent batter names, bowler names, partnerships,
                   scores or match events.
                9. If a requested detail is unavailable, say it is unavailable.
                10. Keep answers concise and clear.

                IMPORTANT:
                A score such as 141/10 in Innings 1 and 83/10 in
                Innings 2 must be reported separately.
                Do not answer 224/20 as the current score.
                """;

            Map<String, Object> request = Map.of(
                    "model", model,
                    "temperature", 0,
                    "messages", List.of(
                            Map.of(
                                    "role", "system",
                                    "content", systemPrompt
                            ),
                            Map.of(
                                    "role", "user",
                                    "content",
                                    "MATCH DATA:\n" + matchContext
                                    + "\n\nQUESTION:\n" + question
                            )
                    )
            );

            Map<String, Object> response = restClient.post()
                    .uri("/chat/completions")
                    .header("Authorization", "Bearer " + apiKey)
                    .body(request)
                    .retrieve()
                    .body(Map.class);

            if (response == null) {
                return null;
            }

            List<Map<String, Object>> choices =
                    (List<Map<String, Object>>) response.get("choices");

            if (choices == null || choices.isEmpty()) {
                return null;
            }

            Map<String, Object> message =
                    (Map<String, Object>) choices.get(0).get("message");

            if (message == null) {
                return null;
            }

            Object content = message.get("content");

            return content == null ? null : String.valueOf(content);

        } catch (Exception e) {

            System.err.println(
                    "Groq API error: " + e.getMessage()
            );

            return null;
        }
    }
}
