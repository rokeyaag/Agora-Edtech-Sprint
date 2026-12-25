# ClassArena Live Deployment Guide (Render + Vercel)

ClassArena runs as a two-service architecture:
- **Backend (`apps/api`):** Express + Socket.io + Agora RTC Token Server -> deploy on **Render** (persistent Node process for WebSockets).
- **Frontend (`apps/web`):** Next.js 15 App Router -> deploy on **Vercel**.

---

## Step 1: Deploy Backend API on Render (Free Tier)

1. Open https://dashboard.render.com/blueprints and sign in with GitHub.
2. Click **New Blueprint Instance** and select `rokeyaag/Agora-Edtech-Sprint`.
3. Render automatically reads `render.yaml`. When prompted, enter your Agora environment variables:
   - `AGORA_APP_ID` = your Agora App ID
   - `AGORA_APP_CERTIFICATE` = your Agora Primary Certificate
4. Click **Apply** and wait ~2 minutes for the deploy to finish.
5. Copy your live Render URL (e.g. `https://classarena-api.onrender.com`) and verify `https://classarena-api.onrender.com/health` returns `{"status":"ok","agoraConfigured":true}`.

---

## Step 2: Deploy Frontend on Vercel

### Option A: Using Vercel CLI (from `apps/web`)
```powershell
cd f:\ICTBD_02\DEV_POST\Agora-Edtech-Sprint\apps\web
vercel --prod
```
Set Environment Variable `NEXT_PUBLIC_API_URL` to your Render URL (e.g. `https://classarena-api.onrender.com`) in Vercel Dashboard -> Project Settings -> Environment Variables, then redeploy (`vercel --prod`).

### Option B: Using Vercel Dashboard
1. Import `rokeyaag/Agora-Edtech-Sprint` on https://vercel.com/new.
2. Set **Root Directory** to `apps/web`.
3. Add Environment Variable:
   - `NEXT_PUBLIC_API_URL` = `https://classarena-api.onrender.com`
4. Click **Deploy**.

---

## Step 3: Lock Down CORS (Optional Production Hardening)
In Render Dashboard -> `classarena-api` -> **Environment**, update `CORS_ORIGIN` from `*` to your exact Vercel URL (e.g. `https://classarena.vercel.app`).
