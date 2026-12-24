# ClassArena — Gamified Live Classroom

> Interactive EdTech & real-time engagement platform built for **Agora Edtech Sprint (HCM)**.  
> Combines Agora live audio/video classrooms, real-time quiz battles with speed-bonus XP leaderboards, and tiered SaaS cohort monetization.

## Key Features

- **1-Click Demo Access:** Jump in immediately as a **Teacher (Host)** or **Student (Learner)**.
- **Live Agora Classroom Stage:** Server-side Agora RTC token generation (`agora-token`) with automatic **Studio Demo Mode** fallback when Agora keys are not yet set.
- **Gamified Quiz & XP Leaderboard:** Teachers launch timed live questions over Socket.io; learners earn base + speed-bonus XP on a live-updating leaderboard.
- **Live Chat & Emoji Reactions:** Real-time classroom Q&A and animated reaction bursts (`🔥`, `👏`, `💡`, `🎉`).
- **SaaS Monetization & Plan Limits:** Starter Free (20 seats), Pro Educator (\$19/mo, 100 seats), and Academy (\$99/mo, 500 seats) with instant demo checkout and server-enforced room capacity.

## Repository Structure

```text
Agora-Edtech-Sprint/
├── .github/workflows/ci.yml   # Automated CI (build, typecheck, test)
├── apps/
│   ├── web/                   # Next.js 15 + Tailwind CSS + Agora Web SDK
│   └── api/                   # Express + Socket.io + Agora Token Builder
├── packages/
│   └── shared/                # Shared TypeScript types & SaaS plan definitions
├── infra/
│   └── docker-compose.yml     # Optional PostgreSQL & Redis local services
├── submission/
│   ├── pitch-deck/            # Pitch deck slides / PDF
│   ├── demo-script.md         # 2–3 minute demo video script
│   └── project-description.md # Devpost project description draft
├── ARCHITECTURE.md            # System architecture & scaling notes
├── ACKNOWLEDGMENTS.md         # Third-party tools, SDKs, and libraries
└── README.md
```

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure Agora (Optional for live WebRTC; works in Studio Demo Mode without keys):**
   Copy `apps/api/.env.example` to `apps/api/.env` and set `AGORA_APP_ID` and `AGORA_APP_CERTIFICATE`.
3. **Run API & Web concurrently:**
   ```bash
   npm run dev
   ```
   - Web App: `http://localhost:3000`
   - API Health: `http://localhost:4000/health`
4. **Verify build, typecheck, and tests:**
   ```bash
   npm run build
   npm run typecheck
   npm test
   ```
