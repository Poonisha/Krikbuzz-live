
package com.krikbuzz.controller;

import com.krikbuzz.model.*;
import com.krikbuzz.repo.*;
import com.krikbuzz.service.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class MatchController {

    private final MatchService matches;
    private final PredictionService predictions;
    private final ChatService chat;
    private final AskService ask;
    private final BallSimulator simulator;
    private final ChatRepository chats;

    public MatchController(
            MatchService matches,
            PredictionService predictions,
            ChatService chat,
            AskService ask,
            BallSimulator simulator,
            ChatRepository chats) {

        this.matches = matches;
        this.predictions = predictions;
        this.chat = chat;
        this.ask = ask;
        this.simulator = simulator;
        this.chats = chats;
    }

    // Health check
    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }

    // List matches
    @GetMapping("/matches")
    public List<Map<String, Object>> list() {
        return matches.matches();
    }

    // Get match balls
    @GetMapping("/matches/{id}/balls")
    public Map<String, Object> balls(
            @PathVariable String id,
            @RequestParam(defaultValue = "0") long since) {

        return Map.of("balls", matches.after(id, since));
    }

    // Prediction
    public record PredictionRequest(
            int innings,
            int over,
            @NotBlank String bucket) {}

    @PostMapping("/matches/{id}/predictions")
    public Prediction prediction(
            @PathVariable String id,
            @Valid @RequestBody PredictionRequest request,
            Authentication auth) {

        return predictions.create(
                id,
                auth.getName(),
                request.innings(),
                request.over(),
                request.bucket()
        );
    }

    // Leaderboard
    @GetMapping("/matches/{id}/leaderboard")
    public List<Map<String, Object>> leaderboard(
            @PathVariable String id) {

        return predictions.leaderboard(id);
    }

    // Chat
    public record ChatRequest(
            @NotBlank String text) {}

    @PostMapping("/matches/{id}/chat")
    public ChatMessage chat(
            @PathVariable String id,
            @Valid @RequestBody ChatRequest request,
            Authentication auth) {

        return chat.send(
                id,
                auth.getName(),
                request.text()
        );
    }

    // Ask the Match AI
    public record AskRequest(
            @NotBlank String question) {}

    @PostMapping("/matches/{id}/ask")
    public Map<String, String> ask(
            @PathVariable String id,
            @Valid @RequestBody AskRequest request) {

        return Map.of(
                "answer",
                ask.answer(id, request.question())
        );
    }

    // Admin-only ball simulation
    @PostMapping("/matches/{id}/simulate")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> simulate(
            @PathVariable String id) {

        Ball ball = simulator.generate();

        return Map.of(
                "type", "ball",
                "seq", ball.seq,
                "runs", ball.totalRuns(),
                "wicket", ball.wicket
        );
    }

    // HTTP 422 - Moderation error
    @ExceptionHandler(ChatService.ModerationException.class)
    public ResponseEntity<?> moderation(
            ChatService.ModerationException e) {

        return ResponseEntity
                .unprocessableEntity()
                .body(Map.of("error", e.getMessage()));
    }

    // HTTP 429 - Rate limit error
    @ExceptionHandler(ChatService.RateLimitException.class)
    public ResponseEntity<?> rateLimit(
            ChatService.RateLimitException e) {

        return ResponseEntity
                .status(HttpStatus.TOO_MANY_REQUESTS)
                .body(Map.of("error", e.getMessage()));
    }

    // HTTP 400 - Invalid message
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<?> badRequest(
            IllegalArgumentException e) {

        return ResponseEntity
                .badRequest()
                .body(Map.of("error", e.getMessage()));
    }
}
