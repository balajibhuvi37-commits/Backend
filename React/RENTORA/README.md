# RENTORA — Full-Stack House Rental Platform

**Tagline:** *Find Your Space. Feel at Home.*

RENTORA is a full-stack house rental platform focused on **Chennai, Tamil Nadu, India** (built with a multi-city ready data model) powered by **React + Vite + Tailwind CSS**, **Rust + Axum + Tokio**, **MongoDB**, and **OpenStreetMap + Leaflet**.

---

## Architecture & Project Structure

```text
RENTORA/
├── backend/                  # Rust + Axum REST API
│   ├── src/
│   │   ├── main.rs           # Server entry point, CORS, static /uploads
│   │   ├── auth/             # Argon2 password hashing & JWT utilities
│   │   ├── config/           # Environment configuration loader
│   │   ├── controllers/      # HTTP request handlers
│   │   ├── database/         # MongoDB connection & index setup
│   │   ├── errors/           # Unified API response & error handling
│   │   ├── middleware/       # JWT AuthUser & OwnerUser extractors
│   │   ├── models/           # MongoDB documents & DTOs
│   │   ├── routes/           # Modular Axum API routers
│   │   └── services/         # Business logic & MongoDB operations
│   ├── uploads/              # Local image storage (served at /uploads/*)
│   ├── Cargo.toml
│   └── .env.example
├── frontend/                 # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── assets/           # Brand logo & Chennai locality constants
│   │   ├── components/       # Cards, Leaflet map, uploader, gallery, modals
│   │   ├── context/          # AuthContext & ToastContext
│   │   ├── hooks/            # useFavorites, useDebounce
│   │   ├── layouts/          # MainLayout & DashboardLayout
│   │   ├── pages/            # Home, Explore, Details, Dashboards, Auth, etc.
│   │   ├── routes/           # ProtectedRoute & AppRoutes
│   │   └── services/         # Axios API clients & OSM Nominatim/Overpass
│   ├── package.json
│   ├── vite.config.js        # Dev proxy (/api & /uploads -> :8080)
│   └── .env.example
├── docker-compose.yml        # Optional local MongoDB 7 container
└── .gitignore
```

---

## Prerequisites

- **Node.js** 18+ and **npm**
- **Rust & Cargo** (stable toolchain)
- **MongoDB** (local MongoDB 6/7+, Docker via `docker-compose.yml`, or MongoDB Atlas)

---

## Setup & Execution Instructions

### 1. Start MongoDB
Using a local MongoDB instance on `mongodb://127.0.0.1:27017` (or MongoDB Atlas):
```bash
# Option A: Using Docker Compose from RENTORA/
docker compose up -d

# Option B: Use your locally installed MongoDB service or Atlas URI in backend/.env
```

### 2. Configure & Run the Rust Backend
```bash
cd backend
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
# Edit .env with your MONGODB_URI and a strong JWT_SECRET
cargo run
```
The backend starts at `http://127.0.0.1:8080`, verifies MongoDB connectivity, automatically creates all MongoDB indexes (including the `2dsphere` geospatial index on `properties.geo` and unique index on `users.email` / `favorites`), and serves uploaded images under `/uploads/*`.

### 3. Configure & Run the React Frontend
```bash
cd frontend
npm install
npm run dev
```
The frontend runs at `http://localhost:5173` and proxies `/api/*` and `/uploads/*` requests directly to `http://127.0.0.1:8080`.

---

## REST API Endpoints

### Authentication
- `POST /api/auth/register` — Register as `tenant` or `owner` (Argon2 hashed password)
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Fetch current authenticated user

### Properties & Search
- `GET /api/properties` — List available properties with pagination & filters
- `GET /api/properties/search` — Search by keyword, locality, rent range, BHK, type, furnishing, geo radius, and sort
- `GET /api/properties/locations` — Aggregated Chennai neighborhood counts & average rents
- `GET /api/properties/:id` — Property details, owner contact info, and similar listings
- `GET /api/properties/owner/me` — Authenticated owner's listings (all statuses)
- `POST /api/properties` — Create property *(Owner role required)*
- `PUT /api/properties/:id` — Update property *(Listing owner required)*
- `DELETE /api/properties/:id` — Delete property *(Listing owner required)*

### Uploads
- `POST /api/uploads` — Multi-file JPEG/PNG/WebP image upload with magic-byte & size validation *(Auth required)*

### Favorites
- `POST /api/favorites/:property_id` — Save property *(Auth required)*
- `GET /api/favorites` — List saved properties *(Auth required)*
- `DELETE /api/favorites/:property_id` — Remove saved property *(Auth required)*

### Enquiries & Profile
- `POST /api/enquiries` — Submit property enquiry *(Auth required)*
- `GET /api/enquiries` — Tenant's sent enquiries *(Auth required)*
- `GET /api/owner/enquiries` — Owner's received enquiries *(Owner role required)*
- `PATCH /api/owner/enquiries/:id` — Update enquiry status *(Owner role required)*
- `GET /api/users/profile` — Get user profile *(Auth required)*
- `PUT /api/users/profile` — Update profile & password *(Auth required)*
- `POST /api/contact` — Submit general contact message
