# VREF — Veterans Re-employment & Empowerment Foundation

A full-stack platform connecting Indian military and paramilitary veterans with civilian employers. Built with React 18, Node.js/Express, PostgreSQL, and Redis.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, TailwindCSS, Framer Motion |
| State | Zustand (persist) + TanStack Query v5 |
| Forms | React Hook Form + Zod |
| Backend | Node.js, Express, TypeScript |
| ORM | Prisma v5 |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| Auth | JWT (access 15m + refresh 7d) |
| File Storage | Local (Multer + Sharp) |
| Email | Nodemailer |
| Proxy | Nginx |
| Process Manager | PM2 |

---

## Prerequisites

- Docker & Docker Compose v2+
- Node.js 20+ (for local dev)
- Git

---

## Quick Start (Docker)

```bash
# 1. Clone and enter directory
git clone <repo-url> vref && cd vref

# 2. Copy environment file
cp .env.example .env
# Edit .env — set your JWT secrets, SMTP credentials, etc.

# 3. Start all services
docker compose up -d

# 4. Run database migrations
docker compose exec backend npx prisma migrate deploy

# 5. Seed the database
docker compose exec backend npx prisma db seed

# App is now live at http://localhost
```

---

## Local Development

### Backend

```bash
cd backend
npm install
cp ../.env.example .env   # or symlink

# Start PostgreSQL and Redis via Docker
docker compose up -d postgres redis

# Apply migrations and seed
npx prisma migrate dev
npx prisma db seed

# Start dev server (ts-node-dev with hot reload)
npm run dev
# → http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install

# Start Vite dev server
npm run dev
# → http://localhost:5173
```

---

## Environment Variables

Copy `.env.example` to `.env` in the project root and fill in the required values:

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | ✅ |
| `REDIS_URL` | Redis connection string | ✅ |
| `JWT_ACCESS_SECRET` | Secret for access tokens (min 32 chars) | ✅ |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens (min 32 chars) | ✅ |
| `SMTP_HOST` | SMTP server hostname | ✅ |
| `SMTP_PORT` | SMTP port (usually 587) | ✅ |
| `SMTP_USER` | SMTP username / email | ✅ |
| `SMTP_PASS` | SMTP password | ✅ |
| `FRONTEND_URL` | Public frontend URL (for CORS + email links) | ✅ |
| `ADMIN_EMAIL` | Initial admin account email | ✅ |
| `ADMIN_PASSWORD` | Initial admin account password | ✅ |
| `PORT` | Backend port (default: 5000) | ❌ |
| `NODE_ENV` | `development` or `production` | ❌ |
| `MAX_FILE_SIZE_MB` | Max upload size in MB (default: 10) | ❌ |

---

## Seed Data

The seed file creates a complete demo dataset:

| Type | Count | Details |
|------|-------|---------|
| Admin | 1 | admin@vref.in |
| Board Members | 5 | Ret. Lt Gen, DIG CRPF, Air Cdre, IG BSF, Brig |
| Welfare Organisations | 8 | AWWA, CRPF Welfare, MoD ESM Dept, etc. |
| Employers | 5 | The Leela, Fortis, G4S India, Wipro, Mahindra Logistics |
| Veterans | 15 | All rank categories, all skill areas, ages 38–62 |
| Job Listings | 12 | Across hospitality, security, tech, healthcare, logistics |
| Success Stories | 3 | Published, approved |

---

## API Overview

Base URL: `http://localhost:5000/api/v1`

| Route Group | Prefix | Auth |
|-------------|--------|------|
| Authentication | `/auth` | Public / Mixed |
| Veterans | `/veterans` | Mixed |
| Jobs | `/jobs` | Mixed |
| Board | `/board` | Mixed |
| Network | `/network` | Required |
| Feed | `/feed` | Mixed |
| Organisations | `/organisations` | Mixed |
| Notifications | `/notifications` | Required |
| Admin | `/admin` | Admin only |

### Auth Endpoints

```
POST   /auth/register              Register veteran or employer
POST   /auth/login                 Login → { accessToken, refreshToken }
POST   /auth/refresh-token         Refresh access token
POST   /auth/logout                Invalidate refresh token
GET    /auth/me                    Get current user
POST   /auth/forgot-password       Send password reset email
POST   /auth/reset-password        Reset password with token
GET    /auth/verify-email/:token   Verify email address
POST   /auth/change-password       Change password (authenticated)
```

### Response Format

All responses follow this shape:

```json
{
  "success": true,
  "data": { ... },
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

Errors:

```json
{
  "success": false,
  "error": "Human-readable error message"
}
```

---

## Project Structure

```
vref/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # 31-table schema
│   │   └── seed.ts             # Full seed data
│   ├── src/
│   │   ├── controllers/        # Route handlers
│   │   ├── middlewares/        # auth, upload, etc.
│   │   ├── routes/             # Express routers
│   │   ├── utils/              # jwt, mailer, response helpers
│   │   ├── types/              # TypeScript types
│   │   ├── app.ts              # Express app config
│   │   └── server.ts           # Server bootstrap
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/         # UI components + common layouts
│   │   ├── constants/          # Forces, skills, states
│   │   ├── layouts/            # DashboardLayout, MainLayout
│   │   ├── pages/              # 18 page components
│   │   ├── services/           # Axios API client
│   │   ├── store/              # Zustand stores
│   │   ├── types/              # Frontend TypeScript types
│   │   └── utils/              # cn, format helpers
│   ├── tailwind.config.js
│   └── package.json
├── nginx/
│   └── nginx.conf
├── docker-compose.yml
├── ecosystem.config.js         # PM2 config
└── .env.example
```

---

## Production Deployment

### With Docker Compose

```bash
# Build and start in production mode
docker compose -f docker-compose.yml up -d --build

# View logs
docker compose logs -f backend

# Run migrations
docker compose exec backend npx prisma migrate deploy
```

### With PM2 (without Docker)

```bash
# Build backend
cd backend && npm run build

# Start with PM2
pm2 start /path/to/vref/ecosystem.config.js
pm2 save
pm2 startup   # enable startup on reboot
```

---

## Default Credentials (after seed)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@vref.in | Admin@VREF2024! |
| Board Member | ltgen.rajinder@vref.in | Board@VREF2024! |
| Employer | talent@theleela.com | Employer@2024! |
| Veteran | rambhadur.rana@gmail.com | Veteran@2024! |

> **Change all default passwords immediately after first login.**

---

## Contributing

This platform is built for India's veterans. Contributions that improve accessibility, Hindi/regional language support, or offline capability for low-connectivity areas are especially welcome.

1. Fork the repository
2. Create a feature branch
3. Make your changes with tests
4. Submit a pull request

---

## License

Proprietary — Veterans Re-employment & Empowerment Foundation. All rights reserved.

For partnership or licensing inquiries: legal@vref.in
