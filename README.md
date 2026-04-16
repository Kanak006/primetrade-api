# PrimeTrade API — Scalable REST API with Auth & RBAC

A production-ready REST API built with **Node.js + Express + MongoDB**, featuring JWT authentication, role-based access control, full CRUD for tasks, Swagger documentation, and a vanilla JS frontend.

---

## 🚀 Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Runtime     | Node.js 18+                         |
| Framework   | Express.js                          |
| Database    | MongoDB (via Mongoose)              |
| Auth        | JWT + bcryptjs (12 salt rounds)     |
| Validation  | express-validator                   |
| Security    | Helmet, CORS, Rate Limiting         |
| API Docs    | Swagger UI (swagger-jsdoc)          |
| Frontend    | Vanilla JS + HTML + CSS             |

---

## 📁 Project Structure

```
primetrade-api/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js              # MongoDB connection
│   │   │   └── swagger.js         # Swagger/OpenAPI config
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT protect + restrictTo (RBAC)
│   │   │   ├── errorHandler.js    # Global error handler
│   │   │   └── validate.js        # express-validator middleware
│   │   ├── models/
│   │   │   └── user.model.js      # User schema (bcrypt pre-save)
│   │   ├── modules/
│   │   │   ├── auth/              # Auth module (register/login/me)
│   │   │   └── tasks/             # Tasks CRUD module
│   │   └── app.js                 # Express app + middleware setup
│   ├── server.js                  # Entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── index.html                 # Single-page app
│   ├── style.css                  # Dark dashboard styles
│   └── app.js                     # Vanilla JS (auth + CRUD)
├── postman/
│   └── PrimeTrade_API.postman_collection.json
├── SCALABILITY_NOTE.md
└── README.md
```

---

## ⚙️ Setup & Run

### Prerequisites
- Node.js 18+
- MongoDB running locally OR a MongoDB Atlas URI

### 1. Clone & install
```bash
cd backend
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your values:
# MONGO_URI=mongodb://localhost:27017/primetrade_db
# JWT_SECRET=your_super_secret_key
```

### 3. Start the server
```bash
npm run dev       # development (nodemon)
npm start         # production
```

### 4. Open the frontend
Open `frontend/index.html` directly in your browser (no build step needed).

---

## 📄 API Endpoints

### Base URL: `http://localhost:5000/api/v1`

#### Authentication (no token required)
| Method | Endpoint         | Description             |
|--------|-----------------|-------------------------|
| POST   | /auth/register  | Register a new user     |
| POST   | /auth/login     | Login, receive JWT      |

#### Auth (token required)
| Method | Endpoint         | Description                |
|--------|-----------------|----------------------------|
| GET    | /auth/me        | Get current user profile   |
| GET    | /auth/users     | Get all users (admin only) |

#### Tasks (token required)
| Method | Endpoint         | Description                       |
|--------|-----------------|-----------------------------------|
| POST   | /tasks          | Create a task                     |
| GET    | /tasks          | Get tasks (paginated, filterable) |
| GET    | /tasks/:id      | Get single task                   |
| PATCH  | /tasks/:id      | Update task                       |
| DELETE | /tasks/:id      | Delete task                       |

**Query params for GET /tasks:** `status`, `priority`, `page`, `limit`

---

## 📖 API Documentation

Swagger UI available at: **http://localhost:5000/api-docs**

Import `postman/PrimeTrade_API.postman_collection.json` into Postman for a ready-to-use collection. The Login request auto-saves the JWT token as a collection variable.

---

## 🔐 Security Features

- **Password hashing**: bcryptjs with 12 salt rounds
- **JWT**: HS256, configurable expiry (default 7d), sent in Authorization header
- **RBAC**: `protect` middleware verifies JWT; `restrictTo('admin')` guards admin routes
- **Input validation**: express-validator on all POST/PATCH bodies
- **Rate limiting**: 100 req/15min globally; 10 req/15min on auth endpoints
- **Helmet**: sets 14+ security HTTP headers
- **Input size limit**: 10kb max request body

---

## 🎯 Role-Based Access

| Action                 | User | Admin |
|------------------------|------|-------|
| Register / Login       | ✅   | ✅    |
| View own tasks         | ✅   | ✅    |
| View ALL tasks         | ❌   | ✅    |
| Create / Edit / Delete own tasks | ✅ | ✅ |
| Edit / Delete any task | ❌   | ✅    |
| View all users         | ❌   | ✅    |

---

## 🌐 Frontend Features

- Register & login with form validation
- JWT stored in localStorage, sent on all API calls
- Protected dashboard (redirects to login if no token)
- Task board with status & priority filters, pagination
- Create / Edit / Delete tasks via modal
- Role-aware UI (admin sees all tasks + Users panel)
- Toast notifications & error messages from API responses

---

## 📈 Scalability

See [SCALABILITY_NOTE.md](./SCALABILITY_NOTE.md) for the full breakdown covering horizontal scaling, Redis caching, microservices decomposition, and Docker/K8s deployment.