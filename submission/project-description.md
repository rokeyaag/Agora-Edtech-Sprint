# ClassArena — Devpost Project Description Draft

## Inspiration
Online classes often feel passive—students mute their cameras, lose focus, and educators struggle to keep learners engaged while managing cohort capacity and monetization. We built **ClassArena** to transform live video classes into interactive, competitive learning arenas.

## What It Does
- **Live Video Classrooms:** Educators launch classrooms powered by Agora RTC with server-signed short-lived access tokens.
- **Real-Time Quiz Battles:** Teachers push timed questions during the live stream; students earn base + speed-bonus XP on a real-time leaderboard.
- **Live Chat & Reactions:** Learners participate with instant chat and animated emoji bursts.
- **SaaS Monetization:** Tiered plans (`Starter Free`, `Pro Educator`, `Academy`) enforce room seat capacities on the backend and unlock larger cohorts through an integrated checkout flow.

## How We Built It
- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS, `agora-rtc-sdk-ng`, `socket.io-client`.
- **Backend:** Node.js, Express, Socket.io, `agora-token`, Zod, and a modular monorepo (`@classarena/shared`).
- **DevOps:** GitHub Actions CI (`build`, `typecheck`, `test`) and Dockerfiles / Docker Compose configs for containerized deployment.

## Business Model & Monetization
- **Starter Free (\$0/mo):** Up to 20 seats per room — drives organic educator adoption.
- **Pro Educator (\$19/mo):** Up to 100 seats per room, unlimited interactive quizzes, and priority Agora routing.
- **Academy / Cohort (\$99/mo):** Up to 500 seats per room, multi-instructor support, and dedicated SLA.

## Third-Party Acknowledgments
See [ACKNOWLEDGMENTS.md](../ACKNOWLEDGMENTS.md) for the complete list of SDKs and open-source libraries.
