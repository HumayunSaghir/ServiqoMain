# Serviqo

**Find a trusted electrician, plumber or AC technician nearby, by speaking instead of typing.**

Serviqo is a voice-first marketplace that connects households in Islamabad and Rawalpindi with skilled trade workers who are nearby and free right now. Most of these workers find jobs by word of mouth and struggle with typed forms and CVs, so everything on the worker side can be done by voice, in Urdu.

## Two-minute booking walkthrough

1. Open **Log in** in two browser windows with separate sessions, such as a regular and a private window.
2. In the first window, choose **Try as Customer (Sana Khan)**. The demo opens tomorrow's electrician results. Select **Muhammad Arif** and choose **Chat** to send the request and initial price.
3. In the second window, choose **Try as Worker (Muhammad Arif)**. Select Sana's request, choose **Counter by voice**, adjust the price with **+**, and select **Send**.
4. As Sana, select **Agree**, then **Confirm booking**. As Arif, refresh the dashboard and select **Mark job complete** on Sana's booking. If multiple bookings are shown, choose Sana's from **Confirmed bookings**.
5. Refresh Sana's booking, select five stars, and submit the review. Completing a booking releases the slot for a subsequent walkthrough.

The walkthrough uses synthetic accounts and demo records. On a shared demo, visitors use the same two accounts. Finish or cancel an existing booking if someone started a walkthrough and left its slot occupied.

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
- Email and password sign-in with one-click seeded demos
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
| Frontend | React, Vite, React Router, Tailwind CSS 4, lucide-react |
| Backend | Node.js, Express 5 |
| Database | MongoDB (Atlas) with Mongoose, geospatial indexes |
| Auth | Email and password, JWT in an httpOnly cookie |
| AI | Google Gemini (speech-to-text, structured extraction, image understanding, embeddings, summaries), browser Web Speech API |
| Media | Cloudinary for photos, voice notes and ID documents |
| Hosting | AWS EC2 behind CloudFront (HTTPS), Nginx, auto-deploy on push |

### AI services used
1. **Google Gemini API** (optional, `GEMINI_API_KEY`): Urdu audio transcription, structured extraction of worker profiles and job requests, photo understanding, review tags and summaries, and embeddings for worker recommendations.
2. **Browser Web Speech API** (`SpeechRecognition`, ur-PK): live transcription fallback when no Gemini key is set.
3. **Browser `speechSynthesis`**: reads Urdu and Roman Urdu text aloud.
4. **Rule-based fallback parsers** (`backend/services/ai.js`): keyword extraction for trades, areas, prices, times and review tags.

## Getting Started

**Prerequisites:** Node.js 20.19+ or 22.12+ and a MongoDB database (local or Atlas).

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
| `DEMO_LOGIN` | One-click demo sign-in (on by default; set `DEMO_LOGIN=false` to turn it off) |

### Sign-in and demo mode

- Customers and workers create an account with their email and a password. They can add an optional contact phone in their profile for confirmed bookings. Workers then complete onboarding and identity review.
- The sign-in page includes one-click demos for Sana Khan and Muhammad Arif. Seed an empty development database to populate the demos. Re-seeding replaces previously seeded records.
- Existing phone sessions expire at migration. For an existing phone-only account, confirm the account owner's identity and use `npm run account:provision` from `backend/` with `ACCOUNT_ID`, `ACCOUNT_EMAIL`, and `ACCOUNT_PASSWORD` in the environment. The MongoDB user ID keeps the existing role, profile, and booking history. For a new admin, omit `ACCOUNT_ID` and optionally set `ACCOUNT_NAME`.
- Vite proxies `/api` and `/uploads` to the local API on port 5000. Set `API_PROXY_TARGET` to use a different backend in development. In production, route both paths to Express and everything else to the React web server.

## Project Structure

```
backend/
├── app.js            Express app, CORS, health check
├── routes/           API routes (auth, workers, bookings, jobs, reviews, AI, admin)
├── controllers/      Request handlers
├── models/           Users, bookings, slot locks, messages, jobs, bids, reviews, notifications
├── services/         Gemini AI, geo search, slot locking, trust scores, email credentials, Cloudinary
└── scripts/seed.js   Demo data
frontend/
├── src/main.jsx      React Router and route guards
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
- A real map and road-based travel times would replace the stylised map.
- Some server-generated messages are English only.
## Automated booking checks

With local MongoDB running on port 27017 and dependencies installed:

```sh
npm test --prefix backend
npm run build --prefix frontend
cd frontend
npx playwright install chromium
npm run test:e2e
```

Set `SERVIQO_TEST_MONGO_PORT` to test against a different local MongoDB port. The tests use separate temporary databases. The API check races two booking confirmations for the same slot and verifies exactly one wins. The Playwright check exercises both demo accounts through a saved review. GitHub Actions runs both checks, lint, and the production build on pushes and pull requests.

## Background
Serviqo started at the **CUI Tech Fest AI Web Forge hackathon** (COMSATS University Islamabad), built for the "Roshan Rozgar" problem statement: a hyper-local marketplace for skilled trade workers. The logo mark and colour palette come from the hackathon brand kit. Claude Code (Anthropic) assisted with the architecture, backend services, frontend pages and documentation; all code was reviewed and tested by the team.

Icons: lucide-react. Fonts: Figtree and Noto Nastaliq Urdu (Google Fonts).
