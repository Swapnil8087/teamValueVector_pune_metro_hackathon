# One Pass Pune (OPP)

**One Pass. Every Ride. One Seamless Journey.**

A mobile-first urban mobility prototype unifying Pune auto-rickshaws (HOP), Pune Metro, and PMPML feeder buses under a single simulated Digital One Pass QR & Google Wallet experience.

> **Simulation Notice:** All trip bookings, Google Wallet passes, QR validations, and wallet/escrow settlements in this hackathon prototype are simulated for demonstration purposes.

---

## Features

1. **Commuter App**: Plan multimodal journeys (e.g. `Wakad, Pune` → `Shivajinagar, Pune`) with 3 route options (`Auto + Metro + Auto`, `Auto + Metro + PMPML`, `Direct Auto`), Gemini AI route recommendation (with built-in fallback), interactive Pune corridor map (Google Maps JS API + built-in schematic fallback), Nearby Nodal Points, Available Autos, and Metro/PMPML schedules.
2. **Digital One Pass**: Generates a unique Journey ID (`OPP-PUN-2026-XXXX`) and QR code (Journey ID only — zero payment credentials), simulated Google Wallet card, locked escrow summary, 3 transport legs, and interactive lifecycle controls (`Start First Mile`, `Complete Auto Trip`, `Enter Metro`, `Exit Metro`, `Start Last Mile`, `Complete Journey`).
3. **Driver Mode**: Rajesh (`Auto MH12 AB 1234`) availability toggle, incoming HOP request synced with commuter booking, camera QR scanner (`html5-qrcode`) + one-click simulated QR scan fallback, `Accept Ride`, `Complete Ride`, and simulated earnings & trip history.
4. **Admin Dashboard**: Live-updating metrics (Total Journeys, Active Journeys, Available Autos, Completed Journeys, Total Simulated Fare Collection, Driver & Metro Settlements, Nodal Point Utilisation, and full Simulated Wallet Ledger).
5. **Persistence & Demo Controls**: All state persists in `localStorage`, with toast notifications and a **Reset Demo** button in the top bar.

---

## Local Development

```bash
npm install
npm run dev
```

Optional environment variables in `.env` (also configurable live in the app via the Key icon in the header):

```env
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_js_api_key
```

If omitted, the app runs seamlessly with built-in AI demo recommendations and the interactive Pune corridor map.

---

## Deploy to Google Cloud Run

### Option 1: Deploy directly from source using Cloud Build + Cloud Run

```bash
gcloud run deploy one-pass-pune \
  --source . \
  --region asia-south1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080
```

### Option 2: Build container locally / with Cloud Build & pass Vite build-time keys

```bash
# Build image with optional API keys
docker build \
  --build-arg VITE_GEMINI_API_KEY="YOUR_GEMINI_KEY" \
  --build-arg VITE_GOOGLE_MAPS_API_KEY="YOUR_MAPS_KEY" \
  -t gcr.io/YOUR_PROJECT_ID/one-pass-pune:latest .

# Test locally on port 8080
docker run -p 8080:8080 gcr.io/YOUR_PROJECT_ID/one-pass-pune:latest

# Push and deploy to Cloud Run
docker push gcr.io/YOUR_PROJECT_ID/one-pass-pune:latest
gcloud run deploy one-pass-pune \
  --image gcr.io/YOUR_PROJECT_ID/one-pass-pune:latest \
  --region asia-south1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080
```
