# EdTech Platform — Zoho Catalyst Node.js Backend

Multi-tenant B2B EdTech backend built for **Zoho Catalyst** (Serverless Advanced I/O Functions + Catalyst Data Store / ZCQL + Catalyst Cache + Cron Jobs + Catalyst AppSail Socket.io).

## Folder Structure

```text
backend/
├── catalyst.json                    # Zoho Catalyst project target configuration
├── .env.example                     # Required environment variables & secrets
├── schema/
│   └── datastore-schema.json        # 12 Catalyst Data Store tables + 2 Cache segments
├── scripts/
│   ├── sync-shared.js               # Syncs functions/_shared into each function folder
│   └── install-all.js               # Installs npm dependencies across all services
├── functions/
│   ├── _shared/                     # Shared auth, tenant, subscription guards & ZCQL helpers
│   ├── auth-service/                # /register/school, /register/teacher, /register/student, /login
│   ├── school-teacher-service/      # /school/summary, /school/members/*, /teacher/class-strength, /teacher/roster
│   ├── attendance-service/          # /attendance/mark, /attendance/pin, /attendance/checkin, /attendance/report
│   ├── billing-service/             # /billing/webhook, /billing/upgrade, /school/subscription
│   ├── contest-service/             # /questions, /contests, /contests/:id/submit, /contests/:id/report, /contests/results
│   ├── game-service/                # /teams, /games/schedule, /games/:sessionId/move
│   ├── ai-service/                  # /ai/debate-turn, /ai/science-lab
│   ├── cron-attendance-alarm/       # Every 15m: missed attendance check + failed alert retries
│   ├── cron-contest-closer/         # Every 5m: closes expired SCHEDULED/ACTIVE contests
│   └── cron-subscription-check/     # Daily: TRIAL/ACTIVE -> 7d GRACE_PERIOD -> SUSPENDED
└── appsail-games/                   # Catalyst AppSail Node.js + Socket.io live multiplayer server
```

## Setup & Deployment on Zoho Catalyst

1. **Create Catalyst Project & Data Store**:
   - Create the 12 tables and search indexes listed in `schema/datastore-schema.json` in the Zoho Catalyst Console (Data Store).
   - Create the 2 Cache segments (`attendance_pins`, `ai_rate_limit`).
2. **Configure Environment Variables**:
   - Copy `.env.example` values into Zoho Catalyst Console -> Functions / AppSail Environment Variables.
3. **Sync Shared Code & Install Dependencies**:
   ```bash
   cd backend
   npm run sync:shared
   npm run install:all
   ```
4. **Deploy to Zoho Catalyst**:
   ```bash
   catalyst deploy
   ```
   *(Always run `npm run sync:shared` before `catalyst deploy` so every function includes `_shared/` in its deployment bundle.)*
