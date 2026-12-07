# Autonomus.AI — Testing & Deployment Guide

## 1. Automated Tests (Run Before Deploying)

**Backend API, Auth, PDF & Security Tests:**
```powershell
cd server
npm test
```

**Frontend Validation Tests & Production Build:**
```powershell
cd client
npm test
npm run build
```

---

## 2. Environment Variables Checklist

### Backend (`server/`)
Configure these in your hosting dashboard (Render / Railway / Fly.io) — **never commit `.env`**:
- `PORT=5000` (or platform-assigned `PORT`)
- `CLIENT_URL=https://your-frontend.vercel.app`
- `MONGO_URI=mongodb+srv://...` (MongoDB Atlas connection string)
- `JWT_SECRET=<64-char random secret>`
- `TOKEN_ENCRYPTION_KEY=<64-char random secret>` *(optional; falls back to `JWT_SECRET`)*
- `GEMINI_API_KEY=<your Google AI Studio key>`
- `GOOGLE_CLIENT_ID=<Google Cloud OAuth 2.0 Web Client ID>`
- `GOOGLE_CLIENT_SECRET=<Google Cloud OAuth 2.0 Client Secret>`
- `GOOGLE_REDIRECT_URI=https://your-backend.onrender.com/api/gmail/callback`

### Frontend (`client/`)
Configure in Vercel Project Settings → Environment Variables:
- `VITE_API_URL=https://your-backend.onrender.com/api`

---

## 3. Google Cloud Console Setup (Gmail OAuth 2.0)
1. Enable the **Gmail API** in Google Cloud Console.
2. Configure the **OAuth Consent Screen** (add `gmail.send` and `userinfo.email` scopes, and add your test Gmail accounts while in Testing mode).
3. Create an **OAuth 2.0 Client ID (Web application)** with Authorized Redirect URIs:
   - Local: `http://localhost:5000/api/gmail/callback`
   - Production: `https://your-backend.onrender.com/api/gmail/callback`

---

## 4. Deploy Steps
1. **Backend (`server/`):** Deploy to Render or Railway with Root Directory `server`, Build Command `npm install`, Start Command `npm start`.
2. **Frontend (`client/`):** Deploy to Vercel with Root Directory `client`, Build Command `npm run build`, Output Directory `dist` (`vercel.json` handles React Router SPA fallback).
