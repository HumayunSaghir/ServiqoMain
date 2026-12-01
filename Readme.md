# Serviqo

**Find a trusted electrician, plumber or AC technician nearby, by speaking instead of typing.**

Serviqo is a voice-first marketplace that connects households in Islamabad and Rawalpindi with skilled trade workers who are nearby and free right now. Most of these workers find jobs by word of mouth and struggle with typed forms and CVs, so everything on the worker side can be done by voice, in Urdu.

**Live demo:** _being redeployed_ · **Try it without signing up:** use the **Try as Customer** or **Try as Worker** buttons on the sign-in page.

![Serviqo home page](docs/screenshots/landing.png)

## Features

**For customers**
- Describe the problem by voice, photo or text, and get a list of nearby workers with distance, travel time and live availability
- Chat with a worker using text or voice notes, then agree a price with offers and counter-offers
- Book a time slot, follow the job from "requested" to "done", and leave a star, tag or voice review
- Post a job and let nearby workers bid; the top 3 AI-recommended workers can be invited directly

**For workers**
- Create a complete profile by speaking for about 20 seconds in Urdu; AI fills in the trade, skills, experience, area and rate
- See new requests, today's schedule and earnings on a simple dashboard, and toggle availability
- Find and bid on jobs posted nearby
- Every screen can be read aloud, for workers who don't read comfortably

**Trust and safety**
- Phone sign-in with a WhatsApp code, no passwords
- Workers upload their CNIC and a selfie; an admin approves them before they can be booked, and approved workers get an "ID verified" badge
- Ratings, badges and an AI summary of reviews on every worker profile
- Double bookings are impossible: each worker's time slot is locked atomically when a booking is confirmed

**Everywhere**
- Full English and Urdu interface (right-to-left), switchable at any time
- Mobile-first design that also works on desktop
- In-app notifications for bids, new jobs and booking updates

## Screenshots

| Find workers nearby | Worker profile and reviews |
|---|---|
| ![Find workers](docs/screenshots/find-workers.png) | ![Worker profile](docs/screenshots/worker-profile.png) |

| Chat with voice notes and price offers | Worker dashboard |
|---|---|
| ![Messages](docs/screenshots/messages.png) | ![Worker dashboard](docs/screenshots/worker-dashboard.png) |

| Fully translated into Urdu | One-click demo sign-in |
|---|---|
| ![Urdu interface](docs/screenshots/urdu.png) | ![Demo sign-in](docs/screenshots/login-demo.png) |

**On a phone**

![Mobile views](docs/screenshots/mobile.png)

## How It Works

| Problem | Solution |
|---|---|
| Workers can't fill in sign-up forms | The worker speaks; Gemini transcribes the Urdu audio and extracts a structured profile, which the worker confirms by tapping chips |
| Customers need someone nearby *and* free | MongoDB `2dsphere` geo queries rank workers by distance; availability combines working hours, a manual toggle and booked time slots |
| Negotiating by typing is hard | Voice notes are transcribed automatically; prices are agreed with offer cards that both sides accept |
| The same worker could be booked twice | A `SlotLock` collection with a unique `worker + hour` key makes confirmation atomic; a clash returns the nearest free times instead |
| Customers don't know who to trust | Reviews feed ratings, badges and an AI review summary; workers are ID-checked by an admin before they appear in search |
| Matching a job to the right worker | Gemini embeddings compare the job with worker profiles, blended with distance, rating, availability and price |

Without a Gemini key the app still works end to end: the browser's speech recognition and rule-based parsers take over, and every AI result is labelled with its source.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React, Tailwind CSS 4, lucide-react |
| Backend | Node.js, Express 5 |
| Database | MongoDB (Atlas) with Mongoose, geospatial indexes |
| Auth | Phone + WhatsApp one-time code (Baileys), JWT in an httpOnly cookie |
| AI | Google Gemini (speech-to-text, structured extraction, image understanding, embeddings, summaries), browser Web Speech API |
| Media | Cloudinary for photos, voice notes and ID documents |
| Hosting | AWS EC2 behind CloudFront (HTTPS), Nginx, auto-deploy on push |

### AI services used
1. **Google Gemini API** (optional, `GEMINI_API_KEY`): Urdu audio transcription, structured extraction of worker profiles and job requests, photo understanding, review tags and summaries, and embeddings for worker recommendations.
2. **Browser Web Speech API** (`SpeechRecognition`, ur-PK): live transcription fallback when no Gemini key is set.
3. **Browser `speechSynthesis`**: reads Urdu and Roman Urdu text aloud.
4. **Rule-based fallback parsers** (`backend/services/ai.js`): keyword extraction for trades, areas, prices, times and review tags.

## Getting Started

**Prerequisites:** Node.js 20+ and a MongoDB database (local or Atlas).

```bash
# API (http://localhost:5000)
cd backend
cp .env.example .env      # set MONGODB_URI and JWT_SECRET at minimum
npm install
npm run seed              # demo workers, customers, reviews and bookings
npm run dev

# Web app (http://localhost:3000), in a second terminal
cd frontend
npm install
echo "NEXT_PUBLIC_API_BASE=http://localhost:5000/api" > .env.local
npm run dev
```

Then open http://localhost:3000 and use **Try as Customer** or **Try as Worker** on the sign-in page.

### Environment variables (`backend/.env`)

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Key used to sign session tokens |
| `FRONTEND_ORIGIN` | URL of the web app, for CORS |
| `CLOUDINARY_*` | Cloudinary credentials for uploads (local disk is used if missing) |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Optional; enables the AI features |
| `WHATSAPP_OTP_ENABLED`, `WHATSAPP_AUTH_DIR` | Send sign-in codes over WhatsApp |
| `OTP_DEMO_FALLBACK`, `DEMO_OTP` | Use an on-screen demo code while WhatsApp is not connected |
| `DEMO_LOGIN`, `DEMO_CUSTOMER_PHONE`, `DEMO_WORKER_PHONE` | One-click demo sign-in (on by default; set `DEMO_LOGIN=false` to turn it off) |
| `ADMIN_PHONES` | Comma-separated numbers that become admins on first sign-in |

### Sign-in and demo mode
- Codes are sent over WhatsApp. On first start the API prints a QR code; scan it from the sending phone (WhatsApp → Linked devices).
- While WhatsApp is not connected, the demo code `1234` is shown on screen. It works only for the seeded demo accounts and for new sign-ups made in demo mode. **Real accounts and admins always need a real WhatsApp code**, so no one can sign into someone else's number with the demo code.
- Admins are set with `ADMIN_PHONES` and review worker IDs at `/admin/dashboard`.

## Project Structure

```
backend/
├── app.js            Express app, CORS, health check
├── routes/           API routes (auth, workers, bookings, jobs, reviews, AI, admin)
├── controllers/      Request handlers
├── models/           Users, bookings, slot locks, messages, jobs, bids, reviews, notifications
├── services/         Gemini AI, geo search, slot locking, trust scores, WhatsApp, Cloudinary
└── scripts/seed.js   Demo data
frontend/
├── src/app/          Pages: home, workers, bookings, messages, jobs, join, worker area, admin
├── src/components/   Shared UI, voice recorder, map, chat, demo sign-in
└── src/lib/          API client and English/Urdu translations
deploy/               EC2 auto-deploy scripts
```

## Seeded and Mocked
- **Seeded:** 19 workers and 7 customers across Islamabad and Rawalpindi, with reviews, ratings, past bookings and booked time slots. Workers' voice intros are read by text-to-speech.
- **Mocked:** payments (cash on completion only), area coordinates (approximate area centres), the map (a stylised canvas, not map tiles) and travel time (about 5 minutes per km).
- **Manual by design:** ID checks are reviewed by an admin, not verified against government databases.

## Limitations and Next Steps
- Chat and booking status refresh every 8 seconds; WebSockets would make them instant.
- WhatsApp codes use an unofficial WhatsApp Web client; a production launch would use the WhatsApp Business API or SMS.
- A real map and road-based travel times would replace the stylised map.
- Some server-generated messages are English only.
- There is no automated test suite yet.

## Background
Serviqo started at the **CUI Tech Fest AI Web Forge hackathon** (COMSATS University Islamabad), built for the "Roshan Rozgar" problem statement: a hyper-local marketplace for skilled trade workers. The logo mark and colour palette come from the hackathon brand kit. Claude Code (Anthropic) assisted with the architecture, backend services, frontend pages and documentation; all code was reviewed and tested by the team.

Icons: lucide-react. Fonts: Figtree and Noto Nastaliq Urdu (Google Fonts).
