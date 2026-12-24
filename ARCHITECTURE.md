# System Architecture

## High-Level Overview

```text
+-------------------------------------------------------------------+
|                        Client (Web Browser)                       |
|         Next.js (TypeScript) + Tailwind + Agora Web SDK           |
+--------------------+---------------------------+------------------+
                     | HTTPS / REST              | WebRTC / RTM
                     v                           v
+----------------------------------+   +----------------------------+
|       Backend API Server         |   |    Agora Cloud Network     |
|  Node.js (TypeScript)            |   |  (Live Audio/Video/Chat)   |
|  - Auth & RBAC                   |   +----------------------------+
|  - Server-Side Agora Token Gen   |
|  - Room & Session Manager        |
|  - Billing / Monetization Logic  |
+--------+---------------+---------+
         |               |
         v               v
+----------------+  +------------------+
|  PostgreSQL    |  |      Redis       |
| (Primary DB)   |  | (Room State /    |
|                |  |  Rate Limiting)  |
+----------------+  +------------------+
```

## Core Design Principles

1. **Security First:** Agora App Certificate stays strictly on the backend; clients request short-lived RTC/RTM tokens via authenticated API endpoints.
2. **Stateless API:** Session metadata and rate limits are externalized to PostgreSQL and Redis so API instances can scale horizontally.
3. **Commercial Readiness:** Built-in room access checks and transaction tracking support Freemium, per-session, and B2B subscription models.
4. **DevOps Parity:** Local Postgres/Redis via `infra/docker-compose.yml` and automated validation via `.github/workflows/ci.yml`.
