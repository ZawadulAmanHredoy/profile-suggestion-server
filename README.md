# Profile Suggestion — Backend API

REST API powering the **AI-Powered LinkedIn Profile Builder & Optimization Assistant**. It
collects a user's professional information, sends it to OpenAI for analysis, and generates
optimized, LinkedIn-ready content — headlines, About sections, experience descriptions,
tiered skill recommendations, project write-ups, and certification presentations.

> This service never writes to LinkedIn automatically. It has no scraping, no browser
> automation, and no LinkedIn write-back endpoint. The only LinkedIn integration is the
> official OpenID Connect "Sign in with LinkedIn" flow used for optional, read-only profile
> import.

---

## Features

- **JWT authentication** with register, login, logout, and session introspection (`/me`).
- **Profile management** — introduction, About, experiences, education, projects,
  certifications, skills, and approval/checklist tracking.
- **AI content generation** — headline, About, per-experience analysis, skills
  recommendations, project/education/certification write-ups (OpenAI + Zod-validated output).
- **Rate limiting** per route group (Redis-backed when available, with graceful in-memory
  fallback).
- **Swagger / OpenAPI** documentation served at `/docs`.
- **Health check** endpoint reporting database and Redis dependency status.
- **Security** — Helmet, CORS allow-list, Pino structured logging, and server-side-only
  secrets.

## Tech Stack

| Layer      | Technology                                                            |
| ---------- | --------------------------------------------------------------------- |
| Runtime    | Node.js ≥ 22                                                          |
| Language   | TypeScript (strict)                                                   |
| Framework  | Express 5                                                             |
| Database   | MongoDB + Mongoose ODM                                               |
| Cache      | Redis via `ioredis` (optional, graceful degrade)                     |
| AI         | OpenAI Node SDK (`gpt-4o-mini` by default)                           |
| Validation | Zod                                                                  |
| Auth       | `jsonwebtoken` + `bcryptjs` (HTTP-only cookies)                      |
| Logging    | Pino + `pino-http`                                                   |
| Testing    | Jest + Supertest + `mongodb-memory-server`                           |
| Docs       | Swagger UI + `swagger-jsdoc`                                         |

## Getting Started

### Prerequisites

- Node.js ≥ 22
- MongoDB running locally (or a `MONGODB_URI` pointing anywhere reachable)
- An [OpenAI API key](https://platform.openai.com/api-keys)
- Redis is **optional** — the API degrades gracefully when absent

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env      # then edit the values (see below)

# 3. Start the dev server (http://localhost:4000)
npm run dev
```

### Environment Variables

| Variable                 | Required | Default                        | Description                                             |
| ------------------------ | -------- | ------------------------------ | ------------------------------------------------------- |
| `NODE_ENV`               | No       | `development`                  | Runtime environment.                                    |
| `PORT`                   | No       | `4000`                         | HTTP port.                                              |
| `MONGODB_URI`            | Yes      | `mongodb://127.0.0.1:27017/…`  | MongoDB connection string.                              |
| `OPENAI_API_KEY`         | Yes      | —                              | OpenAI API key (server-side only, never sent to client).|
| `OPENAI_MODEL`           | No       | `gpt-4o-mini`                  | OpenAI model to use for generation.                     |
| `JWT_SECRET`             | Yes      | —                              | Long, random signing secret.                            |
| `JWT_EXPIRES_IN`         | No       | `7d`                           | JWT lifetime.                                           |
| `REDIS_URL`              | No       | —                              | Optional Redis for caching + rate-limit store.          |
| `CORS_ORIGIN`            | No       | `http://localhost:5173`        | Comma-separated allowed frontend origins.               |
| `LINKEDIN_CLIENT_ID`     | No       | —                              | Optional LinkedIn OAuth client ID.                      |
| `LINKEDIN_CLIENT_SECRET` | No       | —                              | Optional LinkedIn OAuth client secret.                  |
| `LINKEDIN_REDIRECT_URI`  | No       | `http://localhost:4000/…`      | OAuth callback URL.                                     |
| `SWAGGER_ENABLED`        | No       | `true`                         | Serve Swagger UI at `/docs`.                            |

## Available Scripts

```bash
npm run dev            # Start dev server with hot reload (tsx watch)
npm run build          # Compile TypeScript to dist/
npm start              # Run the compiled build
npm run typecheck      # Type-check the codebase (tsc --noEmit)
npm run lint           # ESLint on src/**/*.ts
npm test               # Run the test suite (Jest, in-band)
npm run test:coverage  # Run tests with coverage report
```

## API Overview

Base URL: `http://localhost:4000`. Interactive docs: [http://localhost:4000/docs](http://localhost:4000/docs).

### Health

| Method | Path       | Description                                        |
| ------ | ---------- | -------------------------------------------------- |
| GET    | `/health`  | `{ status, dependencies: { database, redis } }`    |

### Auth

| Method | Path           | Auth  | Description                       |
| ------ | -------------- | ----- | --------------------------------- |
| POST   | `/api/auth/register` | No | Create a new account.             |
| POST   | `/api/auth/login`    | No | Log in, issues an HTTP-only cookie.|
| POST   | `/api/auth/logout`   | Yes | Invalidate the current session.   |
| GET    | `/api/auth/me`       | Yes | Return the current user.          |

### Profile (all routes require auth)

| Method   | Path                                     | Description                     |
| -------- | ---------------------------------------- | ------------------------------- |
| GET      | `/api/profile`                           | Fetch the user's profile.       |
| PUT      | `/api/profile`                           | Update introduction.            |
| PUT      | `/api/profile/about`                     | Update About section.           |
| POST     | `/api/profile/experiences`               | Add an experience.              |
| PUT      | `/api/profile/experiences/reorder`       | Reorder experiences.            |
| PUT/DELETE | `/api/profile/experiences/:id`         | Update / remove an experience.  |
| POST     | `/api/profile/education`                 | Add an education entry.         |
| PUT/DELETE | `/api/profile/education/:id`           | Update / remove education.      |
| POST     | `/api/profile/projects`                  | Add a project.                  |
| PUT/DELETE | `/api/profile/projects/:id`            | Update / remove a project.      |
| POST     | `/api/profile/certifications`            | Add a certification.            |
| PUT/DELETE | `/api/profile/certifications/:id`      | Update / remove a certification.|
| POST/DELETE | `/api/profile/skills`                 | Add / remove a skill.           |
| PUT      | `/api/profile/approved`                  | Mark AI-generated content approved.|
| PUT      | `/api/profile/checklist`                 | Update the completion checklist.|

### AI Content Generation (all routes require auth)

| Method | Path                                   | Description                             |
| ------ | -------------------------------------- | --------------------------------------- |
| POST   | `/api/ai/headline`                     | Generate a LinkedIn headline.           |
| POST   | `/api/ai/about`                        | Generate an About section.              |
| POST   | `/api/ai/experience/:id`               | Analyze/rewrite an experience entry.    |
| POST   | `/api/ai/experience/:id/skills`        | Recommend skills for an experience.     |
| POST   | `/api/ai/project/:id`                  | Analyze/rewrite a project.              |
| POST   | `/api/ai/education/:id`                | Analyze/rewrite an education entry.     |
| POST   | `/api/ai/certification/:id`            | Generate a certification description.   |
| POST   | `/api/ai/skills`                       | Tiered skill recommendations for the full profile. |
| POST   | `/api/ai/analyze`                      | Full-profile AI analysis.               |

### LinkedIn Import (optional)

| Method | Path                  | Auth | Description                        |
| ------ | --------------------- | ---- | ---------------------------------- |
| GET    | `/api/linkedin/status` | No  | Whether LinkedIn OAuth is enabled. |
| GET    | `/api/linkedin/auth`   | Yes | Start "Sign in with LinkedIn".     |
| GET    | `/api/linkedin/callback` | Yes | OAuth callback (read-only import).|

## Project Structure

```
server/
├── src/
│   ├── app.ts              # Express app wiring, middleware, routers
│   ├── server.ts           # Entry point
│   ├── config/             # Environment + service configuration
│   ├── middleware/         # Auth, validation, error handling, rate limiting
│   ├── modules/
│   │   ├── auth/           # Authentication (register/login/logout/me)
│   │   ├── profile/        # Profile CRUD
│   │   ├── ai/             # OpenAI integration + prompt templates
│   │   ├── linkedin/       # Optional LinkedIn OAuth import
│   │   └── health/         # Health check endpoint
│   ├── types/              # Shared type definitions
│   └── utils/              # Helpers
├── tests/                  # Integration tests (Jest + Supertest)
├── Dockerfile              # Multi-stage production build
├── docker-compose.yml      # (parent repo) MongoDB + Redis + API + client
└── .env.example            # Documented environment template
```

## Testing

```bash
npm test            # Integration + unit tests (Jest, in-band)
npm run test:coverage
```

Tests use `mongodb-memory-server`, so no external MongoDB instance is required.

## Deployment

### Docker

```bash
docker build -t profile-suggestion-server .
docker run -p 4000:4000 --env-file .env profile-suggestion-server
```

The Dockerfile is a multi-stage build: dependencies are installed with `npm ci`, the app is
compiled with `tsc`, and the production image ships only `--omit=dev` dependencies plus the
compiled output. A Docker `HEALTHCHECK` pings `/health`.

### Render

1. Create a **Web Service** from this repository using the `Dockerfile`.
2. Set environment variables from `.env.example` (`MONGODB_URI`, `OPENAI_API_KEY`,
   `JWT_SECRET`, `CORS_ORIGIN`, and optionally the `LINKEDIN_*` values).
3. Use Render's managed MongoDB/Redis add-ons (or Atlas / Upstash) instead of local
   containers.
4. Set `SWAGGER_ENABLED=false` and `NODE_ENV=production`.
5. Health check path: `/health`.

## Security

- `OPENAI_API_KEY` and `JWT_SECRET` are read only on the server and never sent to the client.
- Every `/api/profile*` and `/api/ai/*` route requires a valid JWT and only operates on the
  authenticated user's own profile.
- AI responses are validated with Zod before being returned; invalid responses are treated
  as generation failures rather than passed through.
- General, auth, and AI route groups have dedicated rate limiters (Redis-backed when
  configured).
