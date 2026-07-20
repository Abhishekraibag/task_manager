# Task Manager — Full Stack MERN Application

A modern, real-time task management web application inspired by Notion, Linear, and Trello. Built with the MERN stack (MongoDB, Express, React, Node.js) plus Socket.io for live collaboration.

![Status](https://img.shields.io/badge/status-production--ready-brightgreen)

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Folder Structure](#folder-structure)
4. [Getting Started](#getting-started)
5. [Environment Variables](#environment-variables)
6. [Running Locally](#running-locally)
7. [API Documentation](#api-documentation)
8. [Deployment](#deployment)
9. [Testing](#testing)
10. [Screenshots](#screenshots)

## Features

**Authentication**
- Register, login, logout
- Email verification
- Forgot / reset password flow
- JWT authentication (httpOnly cookie + Bearer token support)
- Role-based access control (Admin / User)

**Dashboard**
- Welcome message, total/completed/pending/in-progress task counts
- Due-today counter
- Recent activity feed
- Status & priority breakdown charts (Chart.js)
- Real-time updates via Socket.io

**Task Management**
- Full CRUD (create, read, update, delete)
- Fields: title, description, priority, status, due date, category, tags, assigned user, attachment, color label
- Search, filter (status/priority), sort, and pagination
- File attachments via Cloudinary
- Real-time create/update/delete broadcasts

**Admin Panel**
- View, block, unblock, and delete users
- Platform-wide analytics
- Manage all tasks across the platform

**Profile**
- Update name/email, upload avatar
- Change password
- Delete account

**UI/UX**
- Tailwind CSS with glassmorphism and gradient cards
- Dark mode / light mode toggle
- Framer Motion animations
- Fully responsive (mobile, tablet, desktop)
- Skeleton loaders, empty states, custom 404 page

## Tech Stack

**Frontend:** React 19 · Vite · Tailwind CSS · React Router DOM · Axios · React Hook Form · React Hot Toast · Framer Motion · Chart.js

**Backend:** Node.js · Express.js · MongoDB Atlas · Mongoose · JWT · bcrypt · Multer · Socket.io

**Deployment:** Vercel (frontend) · Render (backend) · MongoDB Atlas (database) · Cloudinary (images/files)

## Folder Structure

```
task-manager/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route-level pages (auth, admin, etc.)
│   │   ├── hooks/          # Custom React hooks
│   │   ├── layouts/        # Page layout wrappers
│   │   ├── context/        # Auth, Theme, Socket providers
│   │   ├── services/       # Axios API service modules
│   │   ├── utils/          # Formatters, constants
│   │   ├── routes/         # Protected/Admin route guards
│   │   └── App.jsx
│   └── package.json
│
└── server/                 # Express backend
    ├── config/              # DB, Cloudinary, Multer config
    ├── controllers/         # Route handler logic
    ├── middleware/          # Auth, error handling, validation, rate limiting
    ├── models/               # Mongoose schemas (User, Task)
    ├── routes/               # Express route definitions
    ├── socket/                # Socket.io connection & event handling
    ├── utils/                 # Token generation, email, error class
    ├── app.js
    └── server.js
```

## Getting Started

### Prerequisites
- Node.js 18+
- A MongoDB Atlas account (or local MongoDB)
- A Cloudinary account (for file uploads)
- An SMTP-capable email account (for verification/reset emails)

### Clone & Install

```bash
git clone <your-repo-url>
cd task-manager

# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

## Environment Variables

### Backend (`server/.env`)

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/taskmanager
JWT_SECRET=replace_this_with_a_long_random_string
JWT_EXPIRES=7d
JWT_COOKIE_EXPIRES=7
CLIENT_URL=http://localhost:5173
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=Task Manager <no-reply@taskmanager.com>
CLOUDINARY_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_SECRET=your_api_secret
```

### Frontend (`client/.env`)

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

A `.env.example` file is included in both `client/` and `server/` — copy it to `.env` and fill in your values.

## Running Locally

```bash
# Terminal 1 — start the backend
cd server
npm run dev          # starts on http://localhost:5000

# Terminal 2 — start the frontend
cd client
npm run dev           # starts on http://localhost:5173

# Optional: seed an admin account
cd server
npm run seed          # creates admin@taskmanager.com / Admin@123
```

Open `http://localhost:5173` in your browser. Register a new account, or log in with the seeded admin credentials to access the Admin Panel.

## API Documentation

Base URL: `/api`

### Auth
| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/register` | Register new user | Public |
| POST | `/auth/login` | Login | Public |
| POST | `/auth/logout` | Logout | Private |
| GET | `/auth/me` | Get current user | Private |
| GET | `/auth/verify-email/:token` | Verify email | Public |
| POST | `/auth/forgot-password` | Request reset link | Public |
| POST | `/auth/reset-password/:token` | Reset password | Public |

### Tasks
| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/tasks` | List tasks (search/filter/sort/paginate) | Private |
| GET | `/tasks/stats/dashboard` | Dashboard statistics | Private |
| GET | `/tasks/:id` | Get single task | Private |
| POST | `/tasks` | Create task (multipart, supports `attachment`) | Private |
| PUT | `/tasks/:id` | Update task | Private |
| DELETE | `/tasks/:id` | Delete task | Private |

### Users
| Method | Endpoint | Description | Access |
|---|---|---|---|
| PUT | `/users/profile` | Update own profile / avatar | Private |
| PUT | `/users/change-password` | Change password | Private |
| DELETE | `/users/account` | Delete own account | Private |
| GET | `/users` | List all users | Admin |
| GET | `/users/:id` | Get single user | Admin |
| DELETE | `/users/:id` | Delete user | Admin |
| PUT | `/users/:id/block` | Block user | Admin |
| PUT | `/users/:id/unblock` | Unblock user | Admin |
| GET | `/users/analytics` | Platform analytics | Admin |

### Real-Time Events (Socket.io)
| Event | Direction | Description |
|---|---|---|
| `task:created` | server → client | New task broadcast |
| `task:updated` | server → client | Task update broadcast |
| `task:deleted` | server → client | Task deletion broadcast |
| `users:online` | server → client | Array of currently online user IDs |

Socket connections are authenticated using the same JWT as the REST API, passed via `socket.handshake.auth.token`.

## Deployment

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for the full step-by-step guide covering MongoDB Atlas, Cloudinary, Render (backend), and Vercel (frontend).

## Testing

Manual test checklist:

1. **Auth flow** — register a user, check the verification email link works, log in, log out, request a password reset and complete it.
2. **Task CRUD** — create a task with an attachment, edit it, filter/search/sort the list, delete it.
3. **Real-time** — open the app in two browser windows logged in as different users; confirm task changes appear live in both.
4. **Admin panel** — log in as the seeded admin, block/unblock a user, view analytics, delete a test user.
5. **Responsive/theme** — resize the browser to mobile width and toggle dark mode to confirm layout and contrast hold up.

For automated testing, you can add Jest + Supertest for the backend API and Vitest + React Testing Library for the frontend components (not included by default to keep the initial setup lean).

## Screenshots

_Add screenshots of the Dashboard, Task Board, and Admin Panel here once deployed._

```
docs/screenshots/dashboard.png
docs/screenshots/tasks.png
docs/screenshots/admin.png
```

## License

MIT
