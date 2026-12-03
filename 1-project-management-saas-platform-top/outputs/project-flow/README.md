# Orbit — project management workspace

Live app: https://project-management-saas-platform.onrender.com/

A full-stack project and team workspace built with React, Vite, Express and PostgreSQL. It includes real account registration and login, secure cookie sessions, workspace role checks, projects, tasks, a drag-and-drop Kanban board, team views, activity history, notifications and an invitation-token flow.

## Run locally

Requirements: Node.js 20+, npm, and Docker with Compose.

1. From this directory, copy `server/.env.example` to `server/.env`. Set `JWT_SECRET` to a fresh random value (at least 32 bytes). Example: `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`.
2. Start PostgreSQL: `docker compose up -d db`.
3. Install dependencies: `npm install`, `npm --prefix server install`, and `npm --prefix client install`.
4. Apply schema: `npm run db:migrate`.
5. Start app and API: `npm run dev`.
6. Open http://localhost:5173. Register the first account; registration creates its workspace and owner membership.

The development Vite server proxies `/api` to Express on port 4000. PostgreSQL defaults in `server/.env.example` match the Compose database.

## Deploy with Docker Compose

1. Create a production `.env` beside `docker-compose.yml` with `JWT_SECRET` set to a long random secret, `CLIENT_ORIGIN` set to the public app origin, and `COOKIE_SECURE=true` when served over HTTPS.
2. Run `docker compose up --build -d`.
3. Visit port 8080 or put a TLS reverse proxy in front of it. The API is private to the Docker network; Nginx serves the React build and proxies `/api` to Express.
4. Back up the `orbit-db` volume. Keep the JWT secret stable across restarts. Apply database migrations before serving traffic when changing the schema.

For a managed platform, deploy PostgreSQL and the API as separate services, then deploy the client container. Set `DATABASE_URL`, `JWT_SECRET`, `CLIENT_ORIGIN`, `COOKIE_SECURE=true`, `NODE_ENV=production`, and `PORT` on the API. Configure the web reverse proxy to forward `/api/*` to the API service on port 4000. Set PostgreSQL SSL requirements using `DATABASE_SSL=true` if required by your host.

## Live app

[Open Orbit](https://project-management-saas-platform.onrender.com/)

## GitHub

Create a repository, then from this folder run:

```sh
git init
git add .
git commit -m "Build Orbit project management app"
git branch -M main
git remote add origin https://github.com/USER/REPOSITORY.git
git push -u origin main
```

Never commit `.env`, credentials, production secrets, or database dumps. Set deployment environment variables in your hosting provider.

## Roles

- **Owner:** all workspace capabilities.
- **Admin:** manage projects, invite members, and manage work.
- **Member:** create and update projects and tasks.
- **Viewer:** read workspace data.

The first registrant is the workspace owner. Admins and owners can create a one-time, seven-day invitation token from Team. Share it securely with the invitee. The invitee registers using the invited email, signs in, then submits the token to `POST /api/team/accept`. The app does not send email; configure a mail provider before using this flow beyond a demo or internal pilot.

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/dashboard` (projects, tasks, team, notifications, recent activity)
- `POST/PATCH/DELETE /api/projects`
- `POST/PATCH/DELETE /api/tasks`
- `POST /api/team/invitations`, `POST /api/team/accept`
- `PATCH /api/notifications/:id/read`
- `GET /api/health`

Authentication uses an HTTP-only, SameSite=Lax cookie; passwords are bcrypt hashed. Workspace membership and role checks are enforced by the API. The browser receives no JWT secret or password hash. Validate your hosting provider's proxy, HTTPS, database backup, secret rotation, email delivery, and monitoring setup before opening a public production instance.

## Project layout

- `client/` — React/Vite app and Nginx production container
- `server/` — Express API, auth and PostgreSQL access
- `server/migrations/` — initial PostgreSQL schema
- `docker-compose.yml` — local and single-host deployment
