# MediSlot Clinic Appointment Booking System

ITUE301: Advanced Web Development Frameworks — Open-Book Practical Examination (Set B)  
Roll No: `D25DIT099` | Batch: `5IT-C`

## Project Structure
- `/frontend` — React (Vite) client application
- `/backend` — Express.js + Mongoose REST API

## Setup & Run Instructions

### 1. MongoDB Setup
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or provide an Atlas URI in `backend/.env`).

### 2. Backend Setup
```bash
cd backend
npm install
# Copy ../.env.example to .env and configure MONGO_URI, JWT_SECRET, PORT
npm start
```

### 3. Frontend Setup
```bash
cd frontend
npm install
# Set VITE_API_URL=http://localhost:5000 in frontend/.env
npm run dev
```

*(Measurement tables and scaling analysis for Tasks 2, 3, and 5 will be added as each task is completed.)*
