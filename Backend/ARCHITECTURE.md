# Architecture

```text
React/Vite browser
   | REST + Bearer JWT
   | WebSocket /ws?matchId=demo&since=seq
Spring Boot API
   |-- AuthController / JWT filter
   |-- MatchController
   |-- BallSimulator -> BallRepository -> LiveSocketHub
   |-- PredictionService
   |-- ChatService
   |-- AskService (answers only from persisted ball records)
   |
PostgreSQL: app_users, balls, predictions, chat_messages
```

## Choices
- PostgreSQL persists deliveries and user activity.
- `balls.seq` is unique per match and is the replay cursor.
- JWT carries the server-assigned role; signup always creates FAN.
- The demo simulator is scheduled every 3 seconds.
- Q&A computes answers from stored deliveries and refuses unsupported questions.

## Current limitations
- Single backend instance; no Redis pub/sub.
- Chat moderation is a basic local rule set, not LLM moderation.
- AI commentary is a deterministic template, not an LLM call.
- Prediction points are not yet settled after over completion.
- Add integration tests for 50 concurrent WebSocket clients and reconnect replay before submission.
