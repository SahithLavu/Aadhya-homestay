# 🏡 Aadhya homeStay

### Smart Homestay Platform | Full-Stack Development | AI Engineering

Aadhya homeStay is a modern full-stack hospitality platform combining secure authentication, accommodation discovery, cloud infrastructure and AI-powered guest assistance.

## 🌐 Live Demo

- Website: https://aadhya-homestay.vercel.app/
- Login: https://aadhya-homestay.vercel.app/login
- GitHub: https://github.com/SahithLavu/aadhya-homestay

## ✨ Features

### Guest Experience
- Responsive homepage and mobile-friendly design
- Homestay information and photo gallery
- Guest reviews and host information
- Accommodation discovery
- Public browsing and protected booking routes
- Guest account interface

### Authentication
- User registration and login
- Google OAuth authentication
- Email OTP verification using Brevo
- Password recovery
- Secure password hashing
- JWT authentication
- Multiple user sessions
- IP-based geolocation
- Device and browser tracking
- Session expiration and activity tracking

## 🤖 Ask Aadhya — AI Guest Assistant

Ask Aadhya is a semantic FAQ retrieval system designed to answer guest questions using pretrained sentence transformer models.

### AI Technology Stack

- Python
- PyTorch
- Hugging Face
- Sentence Transformers
- MiniLM
- FastAPI
- Docker
- React

### Pretrained Model

sentence-transformers/all-MiniLM-L6-v2

The model converts natural language questions into 384-dimensional sentence embeddings.

### AI Architecture

```mermaid
flowchart TD
    A[Guest Question] --> B[Sentence Transformer]
    B --> C[384-Dimensional Embedding]
    C --> D[PyTorch Similarity Calculation]
    D --> E[Knowledge Base Ranking]
    E --> F[Relevance Checks]
    F --> G[Guest Response or Fallback]
```

### AI Capabilities

- Semantic question understanding
- Sentence embedding generation
- Cosine similarity
- Knowledge base retrieval
- Multiple question examples per topic
- Unsupported question detection
- Reliable fallback responses
- CPU-based inference
- Persistent model caching

### AI Development Progress

| Version | Implementation | Status |
|---|---|---|
| V1 | Keyword-based chatbot | Prototype |
| V2 | Sentence embeddings | Locally tested |
| V3 | Semantic retrieval and fallback logic | Locally tested |
| V4 | FastAPI and React integration | Development |

The V3 engine passed seven predefined evaluation questions. This is an initial development benchmark, not a comprehensive accuracy measurement.

The AI engine uses pretrained model inference rather than training a large language model from scratch.

Production AI deployment and integration testing remain upcoming milestones.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, HTML, CSS, Vite |
| Backend | Python, FastAPI, SQLAlchemy, Pydantic |
| Database | PostgreSQL, Neon |
| Authentication | JWT, Google OAuth, Email OTP |
| AI | PyTorch, MiniLM, Sentence Transformers |
| Email | Brevo Transactional API |
| DevOps | Docker, Docker Compose, Git, GitHub |
| Hosting | Vercel, Render, Neon |

## 🏗️ System Architecture

```mermaid
flowchart TD
    U[Guest] --> F[React - Vercel]
    F --> B[FastAPI - Render]
    B --> D[(PostgreSQL - Neon)]
    B --> E[Brevo Email API]
    F --> G[Google OAuth]
    F -. Planned AI deployment .-> A[Ask Aadhya API]
    A --> P[PyTorch and MiniLM]
    P --> K[Homestay Knowledge Base]
```

## 📁 Project Structure

```text
aadhya-homestay/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   └── photos/
│   ├── package.json
│   └── vercel.json
├── backend/
│   ├── app/
│   │   ├── db/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── ai-engine/
│   ├── assistant/
│   │   ├── Dockerfile
│   │   └── server.py
│   ├── aadhya_lab.py
│   ├── aadhya_v3.py
│   └── Dockerfile.ai
├── docker-compose.yml
├── compose.chat.yml
└── README.md
```

## 🗄️ Database

PostgreSQL manages user accounts, accommodation information, rooms, bookings, email verification and login sessions.

Neon provides cloud PostgreSQL hosting for the production application.

## ⚙️ Local Development

### Clone Repository

```bash
git clone https://github.com/SahithLavu/aadhya-homestay.git
cd aadhya-homestay
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Local frontend: http://localhost:5173

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Configure backend environment variables and an accessible PostgreSQL database before starting the backend.

Local API documentation: http://127.0.0.1:8000/docs

### Environment Variables

Create backend/.env with the required configuration.

```env
DATABASE_URL=your_database_url
JWT_SECRET=your_jwt_secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
OTP_SECRET=your_otp_secret
BREVO_API_KEY=your_brevo_api_key
BREVO_FROM_EMAIL=your_verified_sender_email
```

Configure Google OAuth credentials separately as required by the application.

Never commit real credentials to GitHub.

### AI Development

```bash
cd ai-engine
docker build -f Dockerfile.ai -t aadhya-ai .
```

```bash
docker run --rm -it \
  -v aadhya-models:/root/.cache/huggingface \
  aadhya-ai python
```

## 🔐 Security

- Secure password hashing
- JWT access control
- Time-limited email OTPs
- Protected routes
- Environment-based secret management
- Session expiration
- Optional browser location permissions

Further production security testing, rate limiting and monitoring are planned.

## 🚀 Cloud Deployment

- Vercel — React frontend
- Render — FastAPI backend
- Neon — PostgreSQL database
- Brevo — Transactional email
- GitHub — Version control
- Docker — Application and AI development environments

## 📋 Development Roadmap

- [x] Responsive frontend
- [x] User authentication
- [x] Email OTP verification
- [x] Google authentication
- [x] PostgreSQL integration
- [x] Session tracking
- [x] Cloud deployment
- [x] PyTorch development environment
- [x] Sentence transformer integration
- [x] Semantic FAQ retrieval prototype
- [x] AI inference API development
- [ ] Production AI integration and testing
- [ ] Complete booking workflow testing
- [ ] Online payment integration
- [ ] Guest profile improvements
- [ ] Admin dashboard
- [ ] Booking analytics
- [ ] Multilingual AI assistance
- [ ] Automated testing
- [ ] Production monitoring

## 🎯 Learning Objectives

This project demonstrates practical experience in:

- Full-stack software engineering
- REST API development
- Database architecture
- Authentication and authorization
- Natural language processing
- PyTorch tensor operations
- Semantic search and vector embeddings
- AI model inference and evaluation
- Docker containerization
- Cloud deployment and DevOps

## 👨‍💻 Developer

**Sahith Lavu**

Full-Stack Development | Python | AI Engineering | Cloud Technologies

GitHub: https://github.com/SahithLavu

---

### Aadhya homeStay — Where Hospitality Meets Technology.

⭐ If you find this project interesting, consider giving it a star!
