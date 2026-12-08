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

---

## Task 2: Lazy Loading & Bundle Size Comparison
`DoctorPanel` is lazy-loaded using `React.lazy` and `Suspense` (`Loading doctor tools…`).

| Build Stage | Main JS Bundle | Main JS (Gzip) | Separate `DoctorPanel` Chunk |
|---|---|---|---|
| Before Lazy Loading | `271.49 kB` (`index-D9IKaK-I.js`) | `85.53 kB` | None (bundled into main) |
| After Lazy Loading | `272.85 kB` (`index-C-2Jea8d.js`) | `86.13 kB` | `0.63 kB` (`DoctorPanel-D9Qm2b8F.js`, gzip `0.35 kB`) |

*(Note: `DoctorPanel` is split into its own chunk and only fetched over the network when `/doctor` is visited.)*

---

## Task 3: Richardson Maturity Model
This API reaches **Level 2** of the Richardson Maturity Model.  
It exposes resource-oriented URIs (`/api/v1/doctors`, `/api/v1/appointments`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (Level 3).

