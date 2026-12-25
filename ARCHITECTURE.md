# Krikbuzz Live – System Architecture

## 1. Project Overview

Krikbuzz Live is an AI-powered cricket platform that provides live match updates, ball-by-ball commentary, match predictions, leaderboard rankings and fan discussions.

The platform combines real-time cricket information with AI-powered match insights.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Java, Spring Boot |
| Database | PostgreSQL |
| Real-time communication | WebSocket |
| Authentication | JWT |
| AI Integration | Groq API |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Database Hosting | Neon |

## 3. System Architecture

```text
              USERS
                |
                v
       React + TypeScript
          (Vercel)
                |
          HTTPS / REST
                |
                v
        Spring Boot Backend
             (Render)
          /      |       \
         /       |        \
        v        v         v
   PostgreSQL  Groq AI  WebSocket
     (Neon)              Updates
        |
        v
  Application Data
```

## 4. Main Modules

### Authentication
- User registration and login.
- Password encryption using BCrypt.
- JWT-based authentication.
- Role-based access for users and administrators.

### Live Matches
- Live match information.
- Ball-by-ball updates.
- Match scores and commentary.
- Real-time updates.

### Predictions
- User match predictions.
- Prediction tracking.
- Leaderboard participation.

### Fan Chat
- Cricket fan discussions.
- Match-related conversations.

### AI Match Assistant
- AI-powered cricket questions.
- Match insights and commentary using Groq API.

### Admin Dashboard
- Administrative access.
- Match and platform management.

## 5. Database Design

The application uses PostgreSQL through Neon.

Main database entities include:

- **app_users:** User account details, email, name, password hash and role.
- **balls:** Ball-by-ball match information, runs, wickets and commentary.
- **predictions:** User predictions associated with matches and overs.
- **chat_messages:** Fan chat messages and user information.

## 6. Data Flow

1. Users access the React frontend.
2. The frontend sends API requests to the Spring Boot backend.
3. The backend validates authentication and processes requests.
4. Application data is stored or retrieved from PostgreSQL.
5. Groq API supports AI-powered features.
6. WebSocket communication supports real-time application updates.
7. Results are displayed on the frontend.

## 7. Deployment Architecture

- Frontend: Vercel.
- Backend: Render.
- Database: Neon PostgreSQL.
- AI services: Groq API.

Environment variables are used to configure database credentials, JWT secrets and AI API credentials.

## 8. Design Decisions and Trade-offs

- React provides a component-based frontend architecture.
- Spring Boot provides structured REST API development and backend security.
- PostgreSQL provides relational data storage.
- WebSockets support real-time communication.
- Groq API enables AI-powered features.
- Separate frontend and backend deployments allow independent updates.

## 9. Future Improvements

- More advanced AI cricket predictions.
- Improved real-time match analytics.
- Enhanced mobile responsiveness.
- Better match statistics and visualizations.
- Improved automated testing and monitoring.