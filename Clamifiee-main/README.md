Clamifiee — Smart Campus Lost & Found
Clamifiee

An AI-powered campus lost and found platform built with React + Spring Boot

https://reactjs.org/
https://spring.io/projects/spring-boot
https://www.mysql.com/
https://netlify.com

🚀 Overview
Clamifiee is a full-stack web application designed for college campuses to help students report, find, and reclaim lost items. It features AI-powered fuzzy matching, real-time notifications, claim verification workflows, and a polished dark-themed UI.

✨ Features
Feature	Description
🤖 Smart AI Matching	Fuzzy Levenshtein algorithm matches lost & found items by name, category, color, location and date
🛡️ Claim Verification	Multi-step verification with dynamic questions and proof upload before handover
🔔 Real-time Notifications	WebSocket (STOMP) push notifications for matches, claims and approvals
💬 In-app Chat	General chat with @mention support, emoji picker and typing indicators
📍 Campus Zones	Structured campus location tagging (Library, Canteen, CS Block, Hostel etc.)
🏆 Trust Score System	Users earn trust tiers based on activity and successful returns
🔐 Admin Approval	Only super-admin (KrishnaDas) can approve new admin registrations
🔖 Saved Searches	Bookmark items and save search filters for later
📊 Admin Dashboard	Analytics, claim reviews, campus hotspots and user management
🌙 Dark Theme UI	Fully polished dark theme with custom cursor animation
🛠️ Tech Stack
Frontend
React 19 — UI framework

React Router v7 — Client-side routing

Axios — HTTP client

STOMP.js + SockJS — WebSocket real-time communication

Lucide React + React Icons — Icon libraries

CSS Modules — Component-scoped styling

Backend
Spring Boot 3 — REST API framework

Spring Security — Authentication & authorization

Spring WebSocket (STOMP) — Real-time messaging

Spring Data JPA + Hibernate — ORM

MySQL 8 — Relational database

BCrypt — Password hashing

📁 Project Structure
Clamifiee/
├── lostfound-front/          # React frontend
│   ├── public/
│   │   ├── favicon.svg       # Custom Clamifiee logo
│   │   └── _redirects        # Netlify routing fix
│   ├── src/
│   │   ├── Components/       # All UI components
│   │   ├── Services/         # API service layer
│   │   └── config.js         # Environment config
│   ├── .env.development      # Local dev env vars
│   ├── .env.production       # Production env vars
│   └── netlify.toml          # Netlify build config
│
└── lostfound-back/           # Spring Boot backend
    ├── src/main/java/
    │   └── com/fullstack/lostFoundApplication/
    │       ├── bean/         # JPA entities
    │       ├── config/       # Security, CORS, WebSocket
    │       ├── controller/   # REST controllers
    │       ├── dao/          # Repositories
    │       └── service/      # Business logic
    └── src/main/resources/
        └── application.properties


Copy
⚙️ Local Setup
Prerequisites
Node.js 20+

Java 17+

MySQL 8

Maven

Backend Setup
# 1. Create MySQL database
mysql -u root -p
CREATE DATABASE lostfounddb;

# 2. Update application.properties with your DB credentials
# lostfound-back/src/main/resources/application.properties

# 3. Run the backend
cd lostfound-back
./mvnw spring-boot:run

Copy
bash
Backend runs on http://localhost:9595

On first startup, the super-admin is auto-created:

Username: KrishnaDas

Password: Krishna@123

Frontend Setup
cd lostfound-front
npm install
npm start

Copy
bash
Frontend runs on http://localhost:3535

🌐 Deployment
Frontend → Netlify
Connect this GitHub repo to Netlify

Netlify auto-detects netlify.toml — no manual config needed

Set environment variables in Netlify dashboard:

REACT_APP_API_URL = https://your-backend-url.com
REACT_APP_WS_URL  = https://your-backend-url.com/lostfound/ws

Copy
Backend → Railway / Render
Set these environment variables on your hosting platform:

DB_URL       = jdbc:mysql://your-db-host:3306/lostfounddb
DB_USER      = your_db_user
DB_PASSWORD  = your_db_password
FRONTEND_URL = https://your-app.netlify.app
PORT         = 8080

Copy
🔑 Default Accounts
Username	Password	Role
KrishnaDas	Krishna@123	Super Admin
Lotus	Mango	Admin
Tulip	Apple	Student
Jasmine	Orange	Student
Marigold	Pears	Student
⚠️ Change all default passwords before deploying to production.

📸 Screenshots
Add screenshots of your app here after deployment.

📄 License
This project is built for educational purposes as a college campus project.

👨‍💻 Author
Krishna Das
GitHub: @imkrishna0802

Made with ❤️ for campus students
Copy this entire text, go to your GitHub repo → click Add a README or edit the existing one → paste it → click Commit changes.
