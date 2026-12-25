# ClassArena — Pitch Deck Speaker Notes (9 Slides)

> Open `submission/pitch-deck/index.html` in Chrome/Brave and click **Save as PDF** (or press `Ctrl + P`) to export a 16:9 PDF deck for Devpost.

1. **Slide 1 — Title:** Introduce **ClassArena**: turning passive online classes into interactive, gamified live arenas powered by Agora RTC.
2. **Slide 2 — Problem:** Online learners drop off because standard video calls are passive, tools are fragmented across tabs, and educators lack integrated cohort seat monetization.
3. **Slide 3 — Solution:** Unified live classroom combining Agora low-latency audio/video, Socket.io timed quiz battles with speed-bonus XP, and server-enforced SaaS plans.
4. **Slide 4 — MVP Demo Highlights:** 1-click Teacher/Student demo login, live classroom dashboard, Agora Live RTC stage with graceful audio-only/no-cam fallback, live quizzes, and XP leaderboard.
5. **Slide 5 — Technical Architecture:** Next.js 15 + Express + Socket.io + `@classarena/shared` monorepo, server-signed Agora AccessToken2 (`007`), GitHub Actions CI, and Docker/Render/Vercel readiness.
6. **Slide 6 — Market & Scalability:** Targets independent tutors (B2C creators) and bootcamps/academies (B2B SMB); Agora SD-RTN handles global media scaling while stateless APIs scale horizontally.
7. **Slide 7 — Business Model & Monetization:** Starter Free (\$0/mo, 20 seats), Pro Educator (\$19/mo, 100 seats), Academy (\$99/mo, 500 seats)—enforced directly in the API with live checkout upgrades.
8. **Slide 8 — Roadmap:** Month 1: PostgreSQL/Redis + Stripe webhooks; Month 2: AI auto-generated quizzes from lecture audio; Month 3: B2B academy pilots.
9. **Slide 9 — Closing & Acknowledgments:** Link to `https://github.com/rokeyaag/Agora-Edtech-Sprint` and `ACKNOWLEDGMENTS.md`.
