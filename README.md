# ClassArena — Gamified Live Classroom

![ClassArena Banner](./submission/thumbnail.png)

> Interactive EdTech & real-time engagement platform built for **Agora Edtech Sprint (HCM)**.  
> Combines Agora live audio/video classrooms, real-time quiz battles with speed-bonus XP leaderboards, and tiered SaaS cohort monetization.

## Live Deployment

- **Web App (Vercel):** https://classarena-mu.vercel.app
- **API & Socket.io Server (Render):** https://classarena-api.onrender.com (`/health`)
- **Pitch Deck PDF:** [ClassArena-Pitch-Deck.pdf](./submission/pitch-deck/ClassArena-Pitch-Deck.pdf)
- **Demo Video (1080p MP4):** [ClassArena-Demo.mp4](./submission/ClassArena-Demo.mp4)

## Screenshots

| Teacher Live Classroom & Quiz Launch | Student Speed-Bonus XP & Leaderboard |
| --- | --- |
| ![Teacher Live Classroom](./submission/screenshots/01-teacher-live-classroom.png) | ![Student XP Leaderboard](./submission/screenshots/02-student-quiz-xp-leaderboard.png) |

| Dashboard & Plan Seat Guard | SaaS Pricing & Instant Upgrade |
| --- | --- |
| ![Dashboard Seat Guard](./submission/screenshots/03-live-dashboard-seat-guard.png) | ![SaaS Pricing Upgrade](./submission/screenshots/04-saas-pricing-pro-upgrade.png) |

## Key Features

- **1-Click Demo Access:** Jump in immediately as a **Teacher (Host)** or **Student (Learner)**.
- **Live Agora Classroom Stage:** Server-side Agora RTC token generation (`agora-token`) with automatic audio-only and Studio Demo Mode fallbacks when camera/mic hardware is absent.
- **Gamified Quiz & XP Leaderboard:** Teachers launch timed live questions over Socket.io; learners earn base + speed-bonus XP on a live-updating leaderboard.
- **Live Chat & Emoji Reactions:** Real-time classroom Q&A and animated reaction bursts (`🔥`, `👏`, `💡`, `🎉`).
- **SaaS Monetization & Plan Limits:** Starter Free (\$0, 20 seats), Pro Educator (\$19/mo, 100 seats), and Academy (\$99/mo, 500 seats) with instant demo checkout and server-enforced room capacity.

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
│   ├── pitch-deck/            # Pitch deck HTML + exported 16:9 PDF
│   ├── screenshots/           # 4 live app screenshots (1080p PNG)
│   ├── thumbnail.html         # Editable Devpost thumbnail source
│   ├── thumbnail.png          # 1920x1080 Devpost project thumbnail
│   ├── ClassArena-Demo.mp4    # 1080p demo video with voiceover
│   ├── demo-script.md         # 2.5-minute demo video script
│   └── project-description.md # Devpost project description
├── ARCHITECTURE.md            # System architecture & scaling notes
├── ACKNOWLEDGMENTS.md         # Third-party tools, SDKs, and libraries
├── DEPLOYMENT.md              # Render + Vercel deployment guide
├── render.yaml                # Render Blueprint for classarena-api
└── README.md
```

## Quick Start (Local Development)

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

## Submission Checklist

- [x] Functional MVP deployed & live (`https://classarena-mu.vercel.app`)
- [x] Source code pushed to GitHub (`main`)
- [x] Business model & monetization strategy implemented and documented
- [x] Pitch deck PDF generated (`submission/pitch-deck/ClassArena-Pitch-Deck.pdf`)
- [x] Demo video rendered with voiceover (`submission/ClassArena-Demo.mp4`)
- [x] All third-party tools & libraries listed in `ACKNOWLEDGMENTS.md`
- [ ] Submit live links, Pitch Deck PDF, and Demo Video on Devpost
