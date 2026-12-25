# 🏏 Krikbuzz Live

### Real-Time AI-Powered Cricket Match Centre

Krikbuzz Live is a full-stack cricket match centre designed to deliver live ball-by-ball updates, interactive fan experiences, predictions, leaderboards, and AI-powered cricket insights.

## 🚀 Features

- **Live Match Centre:** Real-time ball-by-ball match updates.
- **AI Commentary:** AI-generated cricket commentary.
- **Fan Predictions:** Predict over scores and earn points.
- **Leaderboard:** Track fan prediction scores and rankings.
- **Fan Chat:** Interactive chat with message moderation.
- **Ask the Match:** Ask questions about match statistics using AI.
- **Admin Dashboard:** Manage match simulation and monitor match activity.
- **Authentication:** Secure login and role-based access for fans and admins.
- **Responsive UI:** Mobile-friendly interface.

## 🛠️ Tech Stack

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS

**Backend**
- Java 21
- Spring Boot
- Spring Security
- JWT Authentication
- WebSocket

**Database**
- PostgreSQL

**AI Integration**
- Groq API

## 📁 Project Structure

```text
Krikbuzz-Live/
├── Frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
│
├── Backend/
│   ├── src/
│   ├── pom.xml
│   └── README.md
│
└── .gitignore
```

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Poonisha/Krikbuzz-live.git
cd Krikbuzz-live
```

### 2. Run the Frontend

```bash
cd Frontend
npm install
npm run dev
```

### 3. Run the Backend

Make sure Java 21, Maven, and PostgreSQL are installed.

Configure your database credentials and environment variables, then run:

```bash
cd Backend
mvn spring-boot:run
```

### 4. Access the Application

- Frontend: http://localhost:5173
- Backend: http://localhost:8080
- Health Check: http://localhost:8080/api/health

## 🔐 Security

- JWT-based authentication.
- Role-based access control.
- Chat message moderation.
- Environment-based configuration for sensitive credentials.

## 👩‍💻 Developer

**Poonisha Shaik**

GitHub: [@Poonisha](https://github.com/Poonisha)

---

⭐ If you find this project interesting, consider giving it a star!
