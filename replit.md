# EduConnect — Live Tutoring Platform

## Overview

Full-stack live tutoring platform where students book 1-on-1 sessions with approved instructors.

pnpm workspace monorepo using TypeScript.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec at `lib/api-spec/openapi.yaml`)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui + Wouter routing
- **Auth**: Session-based (express-session + bcryptjs)

## Key Packages

| Package | Path | Purpose |
|---------|------|---------|
| `@workspace/api-server` | `artifacts/api-server` | Express API backend |
| `@workspace/educonnect` | `artifacts/educonnect` | React frontend |
| `@workspace/db` | `lib/db` | Drizzle ORM schema + client |
| `@workspace/api-client-react` | `lib/api-client-react` | Generated React Query hooks |
| `@workspace/api-zod` | `lib/api-zod` | Generated Zod schemas |

## Credentials (Development)

- Admin: `admin@educonnect.com` / `admin123`

## Features Implemented

### Public
- Landing page with hero, how-it-works, disciplines, instructors
- Disciplines browsing with search and category grouping
- Instructor listing with search + discipline filter
- Instructor profile with availability calendar and booking dialog

### Auth
- Student registration
- Instructor registration (requires admin approval)
- Login / Logout (session-based)

### Student Dashboard
- Overview with stats + upcoming classes
- Bookings management (confirm, cancel, join Meet)
- Messaging (send to admin, view replies)

### Instructor Dashboard
- Stats overview (total/upcoming/completed classes, earnings)
- Schedule management (calendar, add/remove availability slots)
- Classes list with confirm/join Meet actions
- Profile editing (bio, skills, hourly rate, disciplines)
- Messaging

### Admin Dashboard
- Platform summary stats
- Instructor approval/rejection workflow
- All bookings view
- Disciplines CRUD
- Messages with reply

## DB Schema

Tables: `users`, `disciplines`, `instructors`, `instructor_disciplines`, `students`, `availability`, `bookings`, `messages`

## Environment Variables

- `SESSION_SECRET` — required for express-session
- `DATABASE_URL` — PostgreSQL connection string

## Seeding

Run seed to create admin user and disciplines:
```bash
/home/runner/workspace/scripts/node_modules/.bin/tsx artifacts/api-server/src/seed.ts
```

## API

OpenAPI spec at `lib/api-spec/openapi.yaml`. Run codegen with:
```bash
pnpm --filter @workspace/api-client-react run codegen
```

Do NOT change `info.title: Api` in the spec — codegen output filenames depend on it.
