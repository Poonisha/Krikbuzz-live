# Krikbuzz Live — Spring Boot backend

Java 21 · Spring Boot 3.5 · PostgreSQL · JWT · Native WebSocket

## Requirements
- JDK 21
- Maven 3.9+
- PostgreSQL 14+

## 1. Create database
```sql
CREATE DATABASE krikbuzz;
```

## 2. Configure environment
Copy `.env.example` to `.env` for reference, then set the variables in your operating system or IDE run configuration. Spring Boot does not automatically load `.env` files.

Set at least:
- `DB_URL=jdbc:postgresql://localhost:5432/krikbuzz`
- `DB_USERNAME=postgres`
- `DB_PASSWORD=your_postgres_password`
- `JWT_SECRET=a-random-secret-with-at-least-32-characters`

The default admin is created from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Change both before deployment.

## 3. Run
```bash
mvn spring-boot:run
```
Server: `http://localhost:8080`

## 4. API contract
- `GET /api/health`
- `POST /api/auth/signup` body `{ "email":"fan@example.com", "password":"password123", "name":"Fan" }`
- `POST /api/auth/login` body `{ "email":"fan@example.com", "password":"password123" }`
- `GET /api/matches`
- `GET /api/matches/demo/balls?since=0`
- `GET /api/matches/demo/leaderboard`
- `POST /api/matches/demo/predictions` body `{ "innings":1,"over":2,"bucket":"6-10" }`
- `POST /api/matches/demo/chat` body `{ "text":"Come on India!" }`
- `POST /api/matches/demo/ask` body `{ "question":"Who is the top scorer?" }`
- `POST /api/matches/demo/simulate` (ADMIN token only)
- WebSocket: `ws://localhost:8080/ws?matchId=demo&since=0`

Protected endpoints require `Authorization: Bearer <token>`.

## Important implementation notes
This is a runnable starter backend, not a completed production-scale contest submission. The simulator stores one delivery roughly every 3 seconds. The WebSocket sends stored replay balls after `since` and then live balls. For a production-grade no-gap reconnect guarantee, use a per-match event lock/transactional outbox and integration tests for the replay-to-live handoff.

The starter includes password hashing, JWT roles, database persistence, prediction uniqueness, a basic chat rate limiter/moderation rule set, and deterministic data-grounded Q&A. It does not yet include Groq-powered AI commentary/moderation, Redis fan-out, push notifications, or innings summaries. These must be implemented and tested before claiming those features in the submission.

Prediction scoring after over completion and a public match scoreboard endpoint should be added in the next iteration. The ball entity is the persisted source of truth.
