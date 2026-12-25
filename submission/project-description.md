# ClassArena — Devpost Project Submission

## Live Links
- **Live App:** https://classarena-mu.vercel.app
- **Live API Health:** https://classarena-api.onrender.com/health
- **GitHub Repository:** https://github.com/rokeyaag/Agora-Edtech-Sprint
- **Pitch Deck PDF:** `submission/pitch-deck/ClassArena-Pitch-Deck.pdf`

## Tagline
Turn every live class into an interactive arena with Agora real-time video, live quiz battles, speed-bonus XP leaderboards, and built-in SaaS cohort monetization.

## Inspiration
Live online classes often suffer from low engagement—students turn off cameras, attention drops, and educators juggle separate video calls, external quiz links, and manual payment tracking. We built **ClassArena** to unify real-time communication, game-like interactivity, and scalable SaaS monetization in a single classroom platform.

## What It Does
- **1-Click Demo Access:** Instantly enter as a **Teacher (Host)** or **Student (Learner)** with zero friction.
- **Agora Live RTC Classrooms:** Real-time audio/video rooms backed by server-generated Agora `AccessToken2` tokens (`007` format, 3600s TTL), plus graceful audio-only / studio fallback when no webcam is attached.
- **Gamified Live Quiz Arena:** Teachers launch timed multiple-choice questions mid-session; learners compete for base XP plus speed bonuses on a real-time Socket.io leaderboard.
- **Live Chat & Emoji Bursts:** Instant classroom Q&A and animated emoji reactions (`🔥`, `👏`, `💡`, `🎉`).
- **Product-Led SaaS Monetization:** Three plans (**Starter Free \$0**, **Pro Educator \$19/mo**, **Academy \$99/mo**) with server-side seat limit enforcement and 1-click plan upgrades.

## How We Built It
- **Monorepo & Shared Contracts:** TypeScript npm workspaces (`@classarena/shared`, `@classarena/api`, `@classarena/web`) sharing domain types and SaaS pricing rules.
- **Frontend (`apps/web`):** Next.js 15 (App Router), React 19, Tailwind CSS v4, Lucide icons, `agora-rtc-sdk-ng`, and `socket.io-client`.
- **Backend (`apps/api`):** Node.js 22+, Express, Socket.io, Zod validation, and `agora-token` (`RtcTokenBuilder.buildTokenWithUid`).
- **DevOps & Verification:** GitHub Actions CI (`build`, `typecheck`, `test`), Node integration tests (`node:test`), Docker Compose (`infra/docker-compose.yml`), Render Blueprint (`render.yaml`), and Vercel deployment config.

## Business Model & Scalability
- **Freemium Acquisition:** Educators start free with up to 20 seats per room.
- **Recurring SaaS Upgrades:** Growing cohorts upgrade to **Pro Educator (\$19/mo, 100 seats)** or **Academy (\$99/mo, 500 seats)**. Room capacity is enforced directly by the backend API before issuing Agora tokens.
- **Scalability:** Agora's global SD-RTN scales media delivery, while the modular API is structured to swap in PostgreSQL and Redis for multi-instance horizontal scaling.

## Challenges We Ran Into
- Migrating from Unix-timestamp expirations to `agora-token` AccessToken2's relative TTL seconds (`3600`), which we caught, fixed, and locked down with automated token-parsing unit tests.
- Designing graceful media fallbacks so classrooms remain fully functional even when a participant joins without a physical webcam or microphone.

## What's Next for ClassArena
- Persistent PostgreSQL + Redis storage and live Stripe webhook billing.
- AI-generated comprehension quizzes created automatically from live classroom speech.
- Institution-level attendance and XP analytics dashboards.

## Built With
`Next.js`, `React`, `TypeScript`, `Tailwind CSS`, `Node.js`, `Express`, `Socket.io`, `Agora Web SDK (agora-rtc-sdk-ng)`, `Agora Token Builder (agora-token)`, `Zod`, `Docker`

## Third-Party Acknowledgments
All third-party SDKs, frameworks, and libraries are documented in [ACKNOWLEDGMENTS.md](../ACKNOWLEDGMENTS.md).
