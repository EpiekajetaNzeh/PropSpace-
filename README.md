# 🚀 PropSpace — Property Listing Application

PropSpace is a full-stack real-time web application where users can list, view, update, and delete properties for rent or sale. It includes user authentication, dynamic search filters, a personal dashboard to manage listings, and user account management.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React (Vite) + Vanilla CSS |
| **Backend** | Node.js + Express.js |
| **Database** | MongoDB (Mongoose ODM) |
| **Auth** | JWT (JSON Web Tokens) + bcryptjs |

---

## Project Structure

```
PropertyListingApp/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Auth business logic
│   │   └── propertyController.js # Property CRUD logic
│   ├── middleware/
│   │   ├── auth.js               # JWT verification guard
│   │   └── validator.js          # Request body validation
│   ├── models/
│   │   ├── User.js               # User Mongoose schema
│   │   └── Property.js           # Property Mongoose schema
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth/* endpoints
│   │   └── propertyRoutes.js     # /api/properties/* endpoints
│   ├── .env                      # Environment config (not committed)
│   ├── server.js                 # Express entry point
│   ├── test-api.js               # Automated API integration tests
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx         # Navigation bar
    │   │   ├── PropertyCard.jsx   # Property listing card
    │   │   ├── FilterSidebar.jsx  # Search/filter sidebar
    │   │   └── RouteGuard.jsx     # Auth route guard
    │   ├── context/
    │   │   └── AuthContext.jsx    # Global auth state
    │   ├── pages/
    │   │   ├── Home.jsx           # Public property feed
    │   │   ├── Login.jsx          # Login page
    │   │   ├── Register.jsx       # Registration page
    │   │   ├── MyListings.jsx     # Private user dashboard
    │   │   ├── PropertyForm.jsx   # Create / Edit listing
    │   │   ├── PropertyDetails.jsx# Single property detail
    │   │   └── Profile.jsx        # Account settings
    │   ├── utils/
    │   │   └── api.js             # Centralized HTTP client (JWT interceptor)
    │   ├── App.jsx                # Route configuration
    │   ├── index.css              # Global design system
    │   └── main.jsx
    └── package.json
```

---

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (running locally on port 27017)

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd PropertyListingApp
```

### 2. Setup & Run the Backend

```bash
cd backend
npm install
# Edit .env to confirm MongoDB URI and JWT secret (defaults provided)
npm start
```

The backend API runs at `http://localhost:5000`.

### 3. Setup & Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend app runs at `http://localhost:5173`.

---

## API Reference

### Auth Endpoints

| Method | URL | Access | Description |
|--------|-----|--------|-------------|
| `POST` | `/api/auth/register` | Public | Register new user |
| `POST` | `/api/auth/login` | Public | Login and receive JWT |
| `GET` | `/api/auth/profile` | Protected | Get current user profile |
| `PUT` | `/api/auth/profile` | Protected | Update name, phone, avatar |
| `PUT` | `/api/auth/password` | Protected | Update password (verifies old) |

### Property Endpoints

| Method | URL | Access | Description |
|--------|-----|--------|-------------|
| `POST` | `/api/properties` | Protected | Create new listing |
| `GET` | `/api/properties` | Public | Get all listings (filter by city/price/type) |
| `GET` | `/api/properties/my-listings` | Protected | Get authenticated user's listings |
| `GET` | `/api/properties/:id` | Public | Get single property details |
| `PUT` | `/api/properties/:id` | Protected (Owner only) | Update a listing |
| `DELETE` | `/api/properties/:id` | Protected (Owner only) | Delete a listing |

### Filter Query Parameters (`GET /api/properties`)

| Parameter | Type | Description |
|-----------|------|-------------|
| `city` | string | Filter by city name (case-insensitive, partial match) |
| `minPrice` | number | Minimum price filter |
| `maxPrice` | number | Maximum price filter |
| `type` | string | `Apartment`, `House`, or `Studio` |

---

## HTTP Status Code Mapping

| Status | Meaning |
|--------|---------|
| `200 OK` | Success |
| `201 Created` | Resource successfully created |
| `400 Bad Request` | Invalid schema or malformed data |
| `401 Unauthorized` | Missing or expired JWT token |
| `403 Forbidden` | Cross-user modification attempt |
| `404 Not Found` | Resource not found in database |

---

## Running API Tests

With the backend server running, execute the automated integration test suite:

```bash
cd backend
node test-api.js
```

All 19 assertions are tested including registration, login, validation guards, filters, ownership checks (403 Forbidden), and 404 lookups.

---

## Features

- ✅ User registration with salted & hashed passwords (bcrypt)
- ✅ JWT-based authentication with 30-day expiry
- ✅ Protected route guards (client & server-side)
- ✅ Property CRUD with ownership enforcement
- ✅ Public feed with city, price range & type filters
- ✅ Private dashboard ("My Listings")
- ✅ Account profile management (name, phone, avatar)
- ✅ Secure password change (verifies old password first)
- ✅ Glassmorphic premium dark UI with micro-animations
- ✅ Async loading/error/empty states on all pages
- ✅ Client-side form validations (all forms)
- ✅ Centralized JWT API interceptor
- ✅ Auth context with lifecycle cleanup (memory leak prevention)
