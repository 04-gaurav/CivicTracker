# CivicTracker – Smart Civic Issue Reporting and Tracking Platform

A modern, full-stack **MERN (MongoDB, Express.js, React, Node.js)** platform connecting citizens with municipal authorities for transparent, geo-enabled civic complaint management and accountability.

---

## 🏛️ Project Architecture & Overview

CivicTracker enables citizens to report local civic issues (potholes, garbage, water leaks, broken streetlights), attach photographs, pin exact GPS coordinates on an interactive map, and track progress through a multi-stage municipal lifecycle.

### Roles & Responsibilities
1. **Citizen**: Report issues, upload photos, select map locations, track complaint lifecycle, view history, receive notifications, and submit resolution feedback.
2. **Department Staff**: Inspect assigned complaints, view on-site map location, update task progress, upload repair proof photos, and mark tasks resolved.
3. **Municipal Admin**: Verify submitted complaints, reject spam/duplicates, route issues to departments, assign field staff, manage categories, inspect city-wide map view, and analyze resolution performance.

---

## 📁 Project Directory Structure

```
CivicTracker/
├── client/                     # Frontend (React 18, Vite, Tailwind CSS)
│   ├── public/                 # Static public assets
│   ├── src/
│   │   ├── assets/             # Images, icons, and media
│   │   ├── components/         # Reusable UI components (Navbar, Footer, etc.)
│   │   ├── context/            # React Context providers (AuthContext, etc.)
│   │   ├── hooks/              # Custom React hooks
│   │   ├── layouts/            # Page layouts (PublicLayout, DashboardLayout)
│   │   ├── pages/              # Route pages (LandingPage, About, Login, etc.)
│   │   ├── routes/             # App routing & Role-based ProtectedRoutes
│   │   ├── services/           # Axios API client & endpoints
│   │   ├── App.jsx             # Root route definitions
│   │   ├── index.css           # Tailwind directives & global styling
│   │   └── main.jsx            # React root DOM entrypoint
│   ├── index.html              # Vite HTML template with Inter font & Leaflet CSS
│   ├── tailwind.config.js      # Custom theme colors (Primary Blue, Secondary Teal)
│   ├── postcss.config.js       # PostCSS configuration
│   ├── vite.config.js          # Vite config with dev proxy to backend port 5000
│   ├── .env                    # Client environment variables
│   └── package.json            # Frontend dependencies
│
├── server/                     # Backend (Node.js, Express, MongoDB, Mongoose)
│   ├── config/
│   │   └── db.js               # MongoDB connection logic & event listeners
│   ├── controllers/            # Request handlers (auth, complaints, etc.)
│   ├── middleware/             # Auth, role-based guard, and error middleware
│   ├── models/                 # Mongoose schemas (User, Complaint, etc.)
│   ├── routes/                 # Express API routes
│   ├── services/               # Reusable business logic (email, cloudinary, etc.)
│   ├── utils/                  # Helper utilities and token generators
│   ├── validators/             # Express-validator schema rules
│   ├── uploads/                # Local disk storage for uploaded images
│   ├── .env                    # Server secrets and database configuration
│   ├── .env.example            # Environment variables blueprint
│   ├── server.js               # Express application entrypoint
│   └── package.json            # Backend dependencies
│
├── package.json                # Root package configuration
└── README.md                   # Complete architectural guide & documentation
```

---

## 🎨 Design System & Color Palette

- **Primary**: Blue (`#2563EB`) – Municipal trust, clarity, authority.
- **Secondary**: Teal (`#0D9488`) – Civic vitality, sustainability, field action.
- **Background**: Light Gray (`#F8FAFC` / `#F1F5F9`) – Clean, modern SaaS feel.
- **Success**: Green (`#16A34A`) – Completed tasks, resolved complaints.
- **Warning**: Orange (`#EA580C`) – Pending review, high-priority issues.
- **Danger**: Red (`#DC2626`) – Rejected complaints, urgent critical defects.

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** v18+ (tested on v24)
- **npm** v9+
- **MongoDB** (Local MongoDB instance or free MongoDB Atlas cloud cluster)

### 2. Environment Setup

#### Server `.env`
Inside `server/.env`:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/civictracker
JWT_SECRET=civictracker_super_secret_jwt_key_2026_dev_secure
JWT_EXPIRE=7d
```

#### Client `.env`
Inside `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Running the Application

In root directory:
```bash
# Start backend server (port 5000)
npm run dev:server

# In a separate terminal, start frontend client (port 5173)
npm run dev:client
```

Access the frontend at: `http://localhost:5173`
Backend health check at: `http://localhost:5000/api/health`

---

## 🗺️ Roadmap & Development Phases

- [x] **Phase 1: Project Scaffolding & Setup**
  - Complete multi-tier directory structure
  - Vite React frontend initialization
  - Tailwind CSS custom theme configuration
  - Express.js backend initialization
  - MongoDB connection handler & graceful error recovery
  - Public landing page, navigation bar, and footer
  - Frontend production build verification

- [ ] **Phase 2: Database Models & User Authentication Module**
- [ ] **Phase 3: Municipal Department Management Module**
- [ ] **Phase 4: Complaint Management Core Engine**
- [ ] **Phase 5: Map Integration & Geolocation Engine**
- [ ] **Phase 6: Role-Based Dashboards (Citizen, Staff, Admin)**
- [ ] **Phase 7: Advanced Modules (Cloudinary, Notifications, Analytics)**
- [ ] **Phase 8: Production Polish, Security Hardening & Handover**
