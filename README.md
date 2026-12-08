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
| After Lazy Loading | `276.91 kB` (`index-CgaTCj4D.js`) | `86.76 kB` | `3.57 kB` (`DoctorPanel-Da_P6SWQ.js`, gzip `1.49 kB`) |

*(Note: `DoctorPanel` is split into its own chunk and only fetched over the network when `/doctor` is visited.)*

---

## Task 3: Richardson Maturity Model
This API reaches **Level 2** of the Richardson Maturity Model.  
It exposes resource-oriented URIs (`/api/v1/doctors`, `/api/v1/appointments`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (Level 3).

---

## Task 5: Caching, Event-Driven Processing & Scaling Analysis

### (b) Cache Response-Time Comparison (`GET /api/v1/doctors`)
| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| 1 | 18.02 | 1.44 |
| 2 | 2.75 | 0.83 |
| 3 | 2.56 | 0.74 |
| **Average** | **7.78 ms** | **1.00 ms** |

**Interpretation:** Cache hits are ~7.8× faster on average than cache misses because `node-cache` serves the doctor list directly from in-process RAM instead of executing a MongoDB query and deserializing documents on every request.

### (d) Scaling Analysis (3 Backend Instances Behind a Load Balancer)
With 3 instances, process-local `node-cache` becomes inconsistent because `PATCH /doctors/:id` on one instance only invalidates that instance's memory, leaving the other two serving stale data; it should be replaced with a shared distributed cache like **Redis**. Similarly, an in-process `EventEmitter` only runs listeners inside the instance that handled the request (losing reminders if that instance crashes or restarts), so background jobs should be moved to a shared message broker/queue such as **BullMQ + Redis** or **RabbitMQ**. For the slot-clash check, two concurrent requests on different instances can both pass `findOne` before either writes, causing a double booking; this should be prevented with a **MongoDB partial unique compound index** (`{ doctorId: 1, date: 1, timeSlot: 1 }` where `status != 'cancelled'`) or a distributed lock. Moving cache, events, and concurrency guarantees out of process memory into shared external services keeps every API instance **stateless** and horizontally scalable.


