# EventPass – Premier Event Ticket Booking Platform

**EventPass** is a production-grade full-stack event ticket booking and management platform designed with an MVC backend architecture and a modern React Vite frontend. The platform provides real-time ticket seat availability tracking via Socket.IO, atomic database transactions in MongoDB, safe event deletion policies, and three dedicated role dashboards (Attendee, Organiser, and Administrator).

---

## 🌟 Key Features

1. **MongoDB as Single Source of Truth**:
   - Every booking, ticket decrement, cancellation, status transition, and analytics metric is persisted in MongoDB (`eventpass_db`).
   - Zero frontend state simulation or mock data arrays.

2. **Atomic Concurrency & Overbooking Prevention**:
   - Tickets are reserved using atomic conditional operators (`$gte`, `$inc`), guaranteeing that concurrent requests for the final seat never result in oversold capacity.

3. **Safe Event Deletion Policy**:
   - Events with existing attendee bookings are protected against hard deletion to preserve booking history and revenue reports; instead, they safely transition to `cancelled`.
   - Events without bookings are eligible for permanent deletion.

4. **Real-Time Live Seat Updates via Socket.IO**:
   - Room-based WebSocket notifications (`joinEvent`, `leaveEvent`, `seatAvailabilityUpdated`).
   - When any attendee books or cancels passes, all active viewers see updated availability immediately without page reload.

5. **Multi-Role RBAC (Role-Based Access Control)**:
   - **Attendee Dashboard**: Booking history, live reservations, digital passes with simulated barcodes, self-service cancellations.
   - **Organiser Dashboard**: Studio overview, event creation form, dynamic ticket tier builder, attendee management, revenue analytics.
   - **Admin Control Center**: Global oversight, user directory management (activate/deactivate), event moderation, platform analytics.

6. **Security & Cryptography**:
   - Password hashing with **bcrypt** (salt rounds: 10).
   - Stateless authentication with **jsonwebtoken (JWT)**.
   - Unique uppercase booking codes (e.g. `EVP-A7K92M4X`) generated via Node.js native `crypto.randomBytes`.
   - Password reset tokens hashed with SHA-256.
   - Security headers with **Helmet**, request rate limiting with **express-rate-limit**, and strict CORS.

---

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js (v18+)
- **Framework**: Express.js (MVC Architecture)
- **Database**: MongoDB & Mongoose ODM
- **Real-Time WebSockets**: Socket.IO
- **Security & Utilities**: bcrypt, jsonwebtoken, dotenv, express-rate-limit, helmet, cors, crypto

### Frontend
- **Framework**: React.js (v18+)
- **Bundler & Dev Server**: Vite (strictPort: 3000)
- **Routing**: React Router DOM (v6)
- **Network Requests**: Centralized Fetch API Service
- **State Management**: React Context API (`AuthContext`, `ToastContext`)
- **Real-Time Client**: Socket.IO Client
- **Icons**: Lucide React
- **Design System**: Production Dark Theme Palette (`#0B1020`, `#151D33`, `#1B2540`, `#8B5CF6`, `#22D3EE`)

---

## 📂 Project Directory Structure

```text
EventPass/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── EventCard.jsx
│   │   │   └── BookingModal.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── ExploreEvents.jsx
│   │   │   ├── EventDetails.jsx
│   │   │   ├── AboutUs.jsx
│   │   │   ├── ContactUs.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── ForgotPassword.jsx
│   │   │   ├── ResetPassword.jsx
│   │   │   ├── NotFound.jsx
│   │   │   ├── attendee/
│   │   │   │   ├── AttendeeOverview.jsx
│   │   │   │   ├── MyBookings.jsx
│   │   │   │   ├── DigitalTickets.jsx
│   │   │   │   └── AttendeeProfile.jsx
│   │   │   ├── organiser/
│   │   │   │   ├── OrganiserOverview.jsx
│   │   │   │   ├── MyEvents.jsx
│   │   │   │   ├── CreateEvent.jsx
│   │   │   │   ├── EditEvent.jsx
│   │   │   │   ├── OrganiserBookings.jsx
│   │   │   │   ├── OrganiserAnalytics.jsx
│   │   │   │   └── OrganiserProfile.jsx
│   │   │   └── admin/
│   │   │       ├── AdminOverview.jsx
│   │   │       ├── UserManagement.jsx
│   │   │       ├── EventManagement.jsx
│   │   │       ├── BookingManagement.jsx
│   │   │       ├── AdminAnalytics.jsx
│   │   │       └── AdminSettings.jsx
│   │   ├── layouts/
│   │   │   ├── PublicLayout.jsx
│   │   │   └── DashboardLayout.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── socket.js
│   │   ├── routes/
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── AppRoutes.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── .env
│   └── .env.example
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   ├── bookingController.js
│   │   ├── analyticsController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   ├── rateLimiter.js
│   │   └── validate.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Event.js
│   │   └── Booking.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── eventRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── analyticsRoutes.js
│   │   └── userRoutes.js
│   ├── services/
│   │   ├── bookingService.js
│   │   ├── eventService.js
│   │   └── analyticsService.js
│   ├── sockets/
│   │   └── index.js
│   ├── utils/
│   │   ├── cryptoUtils.js
│   │   ├── jwtUtils.js
│   │   └── createAdmin.js
│   ├── testE2E.js
│   ├── package.json
│   ├── package-lock.json
│   ├── .env
│   ├── .env.example
│   └── server.js
│
├── events.mongodb.js
├── README.md
└── .gitignore
```

---

## ⚙️ Prerequisites

Before launching the project, verify that your machine has:
- **Node.js**: `v18.0.0` or higher (Verify with `node -v`)
- **npm**: `v9.0.0` or higher (Verify with `npm -v`)
- **MongoDB**: A running local MongoDB instance on port `27017` or a MongoDB Atlas cloud URI.
- **MongoDB Shell (mongosh)** *(Optional)*: If running the import script using the `mongosh` CLI.

---

## 🔧 Environment Configuration

### Backend Environment Configuration (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` if not already present:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/eventpass_db
JWT_SECRET=eventpass_super_secret_jwt_key_2026_dev_env
CLIENT_URL=http://localhost:3000
ADMIN_NAME=Platform Administrator
ADMIN_EMAIL=admin@eventpass.com
ADMIN_PASSWORD=AdminSecurePass@2026
```

### Frontend Environment Configuration (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=/api
VITE_SOCKET_URL=http://localhost:3000
```

> **⚡ Unified Port 3000 Proxy**:
> Vite runs on strict port 3000 (`http://localhost:3000`) and proxies all `/api` requests and `/socket.io` websockets directly to the Express backend on port 5000.
> This allows you to:
> 1. View the web frontend in your browser at `http://localhost:3000`.
> 2. **Run Postman API requests directly using port 3000** (e.g. `http://localhost:3000/api/auth/login`, `http://localhost:3000/api/events`).
> 3. Alternatively, direct backend requests to `http://localhost:5000/api/...` also work seamlessly.

---

## 📥 Initial MongoDB Event Import File (`events.mongodb.js`)

The project root contains `events.mongodb.js`, which imports **16 initial Indian events** spanning Tech, Music, Cultural, Sports, Comedy, and Workshops across Delhi, Mumbai, Bengaluru, Hyderabad, Gurugram, Jaipur, Chandigarh, and Panipat.

### Executing with `mongosh`:

In Windows PowerShell:

```powershell
mongosh "mongodb://127.0.0.1:27017/eventpass_db" events.mongodb.js
```

Or for a remote MongoDB Atlas cluster:

```powershell
mongosh "YOUR_MONGODB_ATLAS_CONNECTION_STRING" events.mongodb.js
```

### Executing with Node.js runtime fallback:

If `mongosh` is not installed on your PATH, `events.mongodb.js` includes a native driver runner:

```powershell
node events.mongodb.js "mongodb://127.0.0.1:27017/eventpass_db"
```

> **Note**: `events.mongodb.js` is **100% idempotent**. Re-running it will detect existing records and skip insertion to prevent duplicates.

---

## 🚀 Step-by-Step Installation & Startup Guide

Open two Windows PowerShell terminals (one for backend, one for frontend).

### Terminal 1: Backend Server

1. Navigate to the backend directory:
   ```powershell
   cd backend
   ```

2. Install dependencies (if not already installed):
   ```powershell
   npm install
   ```

3. Ensure initial admin user is set up:
   ```powershell
   npm run create-admin
   ```

4. Start the backend development server using nodemon:
   ```powershell
   npm run dev
   ```

Expected output:
```text
[MongoDB] Connected to database: eventpass_db
[Admin Setup] Verified and synchronized admin account for admin@eventpass.com.
===============================================
  EVENTPASS BACKEND API SERVER RUNNING        
  Environment: development
  Port:        5000
  Base URL:    http://localhost:5000
  Socket.IO:   Ready for real-time events     
===============================================
```

Backend URL: **`http://localhost:5000`**

---

### Terminal 2: Frontend Application

1. Open a new PowerShell terminal and navigate to the frontend directory:
   ```powershell
   cd frontend
   ```

2. Install dependencies (if not already installed):
   ```powershell
   npm install
   ```

3. Start the Vite development server on strict port 3000:
   ```powershell
   npm run dev
   ```

Expected output:
```text
  VITE v6.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

Frontend URL: **`http://localhost:3000`**

---

## 🧪 Comprehensive End-to-End Verification Test

To automatically verify all 15 database operations (authentication, ticket creation, atomic decrement, cancellation, seat restoration, safe deletion, and analytics), run inside the `backend` folder:

```powershell
cd backend
npm run test:e2e
```

---

## 🔑 Default Demonstration Accounts

| Role | Email Address | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@eventpass.com` | `AdminSecurePass@2026` | Full platform control, user toggle, all bookings, platform analytics |
| **Organiser** | `events@eventpass.com` | `Organiser@2026` | Create events, dynamic ticket tiers, attendee lists, revenue analytics |
| **Attendee** | *Register any new account* | *Any 6+ chars* | Browse events, reserve seats, view digital passes, cancel bookings |

---

## 📮 Running Postman API Requests on Port 3000

When running both Backend (`port 5000`) and Frontend (`port 3000`), the Vite development server provides transparent reverse-proxying. You can send all Postman requests directly to **port 3000**:

```text
Base URL for Postman: http://localhost:3000/api
```

### Example Postman Requests on Port 3000:

1. **Health Check**:
   - `GET http://localhost:3000/api/health`
2. **Login as Admin**:
   - `POST http://localhost:3000/api/auth/login`
   - Body (JSON):
     ```json
     {
       "email": "admin@eventpass.com",
       "password": "AdminSecurePass@2026"
     }
     ```
3. **List Events**:
   - `GET http://localhost:3000/api/events`
4. **Get Single Event**:
   - `GET http://localhost:3000/api/events/<event_id>`
5. **Book Tickets**:
   - `POST http://localhost:3000/api/bookings`
   - Headers: `Authorization: Bearer <your_jwt_token>`
   - Body (JSON):
     ```json
     {
       "eventId": "<event_id>",
       "ticketCategoryId": "<ticket_category_id>",
       "numberOfTickets": 2
     }
     ```

*(Direct requests to `http://localhost:5000/api/...` also work identically).*

---

## 📡 API Overview

### Authentication (`/api/auth`)
- `POST /api/auth/register` – Register Attendee or Organiser (Admin role blocked)
- `POST /api/auth/login` – Sign in and retrieve JWT token
- `GET /api/auth/me` – Fetch authenticated user profile
- `PUT /api/auth/profile` – Update user profile information
- `POST /api/auth/forgot-password` – Generate SHA-256 hashed password reset token
- `POST /api/auth/reset-password` – Reset password using token

### Events (`/api/events`)
- `GET /api/events` – Public searchable, filterable, sortable, paginated event catalog
- `GET /api/events/:id` – Retrieve single event with real-time ticket category details
- `POST /api/events` – Create event with custom ticket tiers (Organiser/Admin)
- `PUT /api/events/:id` – Update event details (Organiser/Admin)
- `PATCH /api/events/:id/status` – Toggle publish/draft/cancelled status
- `DELETE /api/events/:id` – Apply safe event deletion policy
- `GET /api/events/organiser/my-events` – Organiser's listed events

### Bookings (`/api/bookings`)
- `POST /api/bookings` – Atomically reserve ticket seats with unique `EVP-XXXXX` code
- `GET /api/bookings/my-bookings` – Retrieve authenticated attendee's bookings
- `GET /api/bookings/:id` – View specific booking details
- `GET /api/bookings/code/:bookingCode` – Look up booking by unique code
- `PATCH /api/bookings/:id/cancel` – Cancel booking and restore available seats to inventory
- `GET /api/bookings/event/:eventId` – Organiser view of attendees for an event
- `GET /api/bookings` – Administrator master booking directory

### Analytics (`/api/analytics`)
- `GET /api/analytics/public` – Live platform statistics for homepage
- `GET /api/analytics/organiser` – Aggregated sales, capacity, and revenue per event
- `GET /api/analytics/admin` – Platform-wide user distribution, revenue, and event counts

### Users (`/api/users`) [Admin Only]
- `GET /api/users` – Filter and search user accounts
- `PATCH /api/users/:id/status` – Activate or deactivate user access
- `DELETE /api/users/:id` – Delete non-admin user account

---

## 🛠️ Troubleshooting & FAQ

1. **Port 5000 or Port 3000 is already in use**:
   Check if another process is occupying the port in PowerShell:
   ```powershell
   Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process -Force
   Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process -Force
   ```

2. **MongoDB Connection Fails**:
   Verify that your MongoDB local service is running:
   ```powershell
   net start MongoDB
   ```
   Or ensure `MONGODB_URI` in `backend/.env` points to your active MongoDB instance.

3. **Vite Does Not Open on Port 3000**:
   `frontend/vite.config.js` is configured with `strictPort: true`. If port 3000 is busy, Vite will alert rather than silently switching ports.
