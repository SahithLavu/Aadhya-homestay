# Aadhya-Homesaty
# 🏨 Aadhya Homestay – Resort & Hostel Booking Platform

Aditya Resort is a full-stack web application designed to provide a simple and convenient platform for resort and hostel booking. Users can explore the platform, register, verify their email, log in securely, and manage their sessions.

This project was developed to demonstrate practical full-stack development using modern frontend and backend technologies.

## 🌐 Live Demo

- **Frontend:** https://aditya-resort.vercel.app/
- **Backend API:** https://aditya-resort.onrender.com
- **API Documentation:** https://aditya-resort.onrender.com/docs

## ✨ Features

- User registration and login
- Email OTP verification
- Secure password hashing
- JWT-based authentication
- Multiple simultaneous user sessions
- Login session tracking
- IP-based location detection
- Device and browser information tracking
- Logout and session management
- REST API integration
- PostgreSQL database integration
- Responsive frontend interface

## 🛠️ Tech Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Python
- FastAPI
- SQLAlchemy
- JWT Authentication
- REST APIs

### Database
- PostgreSQL
- Neon

### Email Service
- Brevo API (Email OTP delivery)

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting
- GitHub – Version control

## 📁 Project Structure

```text
Aditya-Resort/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vercel.json
│
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── requirements.txt
│   └── Dockerfile
│
└── README.md
```

## ⚙️ Local Installation

### 1. Clone the repository

```bash
git clone https://github.com/SahithLavu/Aditya-Resort.git
cd Aditya-Resort
```

### 2. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

### 3. Backend setup

Open another terminal:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on macOS/Linux:

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your environment variables in `backend/.env`:

```env
DATABASE_URL=your_postgresql_database_url
JWT_SECRET=your_jwt_secret
BREVO_API_KEY=your_brevo_api_key
BREVO_FROM_EMAIL=your_verified_sender_email
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

Backend documentation:

http://127.0.0.1:8000/docs

## 🔐 Security

- Passwords are stored as hashes.
- Authentication uses JWT tokens.
- Email verification uses time-limited OTPs.
- Sensitive configuration values are stored in environment variables.
- Never commit `.env` files or API keys to GitHub.

## 🚀 Deployment

The application is deployed using:

- Vercel for the React frontend.
- Render for the FastAPI backend.
- Neon for PostgreSQL database hosting.

## 🎯 Project Objective

The main objective of Aditya Resort is to build a real-world full-stack application while learning frontend development, backend API development, database management, authentication, email integration, deployment, and session tracking.

## 👨‍💻 Developer

**Sahith Lavu**

GitHub: https://github.com/SahithLavu

---

⭐ If you find this project interesting, consider giving it a star!
