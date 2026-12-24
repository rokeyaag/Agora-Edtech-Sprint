# Agora Edtech Sprint (HCM)

> Real-time interactive EdTech web application built for the **Agora Edtech Sprint (HCM)** hackathon on Devpost.

## Repository Structure

```text
Agora-Edtech-Sprint/
├── .github/workflows/ci.yml   # Automated CI checks
├── apps/
│   ├── web/                   # Web frontend (Next.js + Agora Web SDK)
│   └── api/                   # Backend API (Node.js + Agora Token + Billing)
├── packages/
│   └── shared/                # Shared TypeScript types & validation schemas
├── infra/
│   └── docker-compose.yml     # Local PostgreSQL & Redis services
├── submission/
│   ├── pitch-deck/            # Pitch deck slides / PDF
│   ├── demo-script.md         # Demo video script
│   └── project-description.md # Devpost submission draft
├── ARCHITECTURE.md            # System architecture & scaling notes
├── ACKNOWLEDGMENTS.md         # Third-party tools, SDKs, and libraries
└── README.md
```

## Quick Start (Local Infrastructure)

Start PostgreSQL and Redis locally:

```bash
docker compose -f infra/docker-compose.yml up -d
```

## Submission Checklist

- [ ] Functional MVP deployed & live
- [ ] Source code pushed to GitHub (`main`)
- [ ] Business model & monetization strategy documented
- [ ] Pitch deck uploaded to `submission/pitch-deck/`
- [ ] Demo video recorded (2–3 minutes)
- [ ] All third-party tools & libraries listed in `ACKNOWLEDGMENTS.md`
