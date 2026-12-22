# AEGIS — Digital Resilience Lab

AEGIS is a client-side interactive Digital Resilience web application designed to help users inspect scams and deceptive URLs, measure password entropy locally, cultivate healthier screen habits, sign a printable digital rules pledge, and share verified safety tips on a real-time community board.

## Project Overview

- **Overview & Live Resilience Shield**: Interactive SVG Resilience Shield with a live `0–100` score ring that responds to mouse tilt and updates automatically from user actions across the lab (`44` baseline + `18` Threat Lab + `18` Defense + `10` Wellbeing + `10` Pledge = `100`).
- **Kinetic Marquee & Core Pillars**: Dual-track infinite marquee reacting subtly to scroll velocity, followed by three 3D-tilt frosted-glass pillar cards (`Threat Detection`, `Account Defense`, `Healthy Habits`).
- **Threat Lab (Sticky Stacking Deck)**:
  - **Card 01 — Think Before You Click**: Scam & Phishing X-Ray Simulator with 4 realistic samples, inline red-flag highlighting, `Safe` / `Scam` classification, and instant explanations.
  - **Card 02 — URL Anatomy Dissector**: Live parser and presets separating protocol, subdomain, true root domain, and risky path/query keywords.
  - **Card 03 — Be Kind Online**: Branching upstander chat simulator covering mute/block, reporting, private support, and safe escalation outcomes.
- **Account Defense & Password Entropy Studio**: Local-memory-only password analyzer (length, character pool, entropy bits, crack-time estimate, pattern warnings) paired with a Web Crypto CSPRNG passphrase builder.
- **Wellbeing & 7-Day Digital Detox**: Screen-time reclaim calculator, working `20-20-20` eye-break countdown timer, and interactive 7-day detox checklist.
- **My Digital Rules & Community Safety Board**: Cursor-tracking Prism Seam divider, customizable pledge card with magnetic CTA and `@media print` certificate view, and a real-time Firestore `tips` feed with category filters, sorting (`Newest` / `Top Upvoted`), authenticated posting, upvoting, own-post deletion, and a `CREATOR` badge for `imgavirufdo@gmail.com`.
- **Cloud Sync with Guest Fallback**: Authenticated users sync progress to Firestore `profiles/{uid}`; guests keep progress automatically in `localStorage`.

## Theme Alignment

| Token | Value | Role |
| --- | --- | --- |
| Background | `#0A0A0B` | Obsidian primary canvas |
| Surface | `#141416` | Frosted panels and elevated controls |
| Border | `#232328` | Crisp hairline dividers |
| Primary Text | `#F4F4F5` | Headings and primary copy |
| Muted Text | `#8A8A93` | Secondary copy and metadata |
| Accent | `#FF4D00` | Signal Orange highlights, glows, and CTAs |
| Headings | `Space Grotesk` | Display headlines and section titles |
| Body | `Inter` | Interface and descriptive copy |
| Telemetry | `JetBrains Mono` | Scores, entropy bits, URL badges, and timers |

## Tech Stack

- **UI**: React 19, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`)
- **Motion & Icons**: Framer Motion 12, Lucide React
- **Backend (Optional / Live Sync)**: Firebase Authentication (Email/Password, Google Sign-In, Password Reset) and Cloud Firestore (`profiles` and `tips` collections)
- **Privacy Design**: Password entropy analysis and passphrase generation run strictly in browser memory with Web Crypto (`window.crypto.getRandomValues`).

## Local Setup

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/GAVIFDO/aegis-digital-resilience.git
   cd aegis-digital-resilience
   npm install
   ```

2. Create a `.env` file in the project root using the variables listed below.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Build for production:

   ```bash
   npm run build
   npm run preview
   ```

## Environment Variables (`.env`)

`.env` and `.env.*` are excluded in `.gitignore` so credentials are never committed.

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Without a `.env` file, the app runs smoothly in guest/local-first mode with `localStorage` persistence.

## Deployment

### Firebase Setup

1. In the Firebase Console, enable **Authentication → Sign-in method** for **Email/Password** and **Google**.
2. Add your production hostname (and `localhost` / `127.0.0.1` for local dev) under **Authentication → Settings → Authorized domains**.
3. Create a Cloud Firestore database and publish security rules for:
   - `profiles/{uid}`: allow read/write only where `request.auth != null && request.auth.uid == uid`.
   - `tips/{tipId}`: allow public read, authenticated create, authenticated upvote updates, and author-only delete.

### Hosting Options

- **Vercel / Netlify**: Connect the GitHub repository, set build command `npm run build`, output directory `dist`, and add all six `VITE_FIREBASE_*` keys as environment variables in the dashboard.
- **Firebase Hosting**: Run `npm run build`, initialize Hosting pointing at `dist` with SPA rewrites to `/index.html`, and run `npx firebase-tools deploy --only hosting`.

## Author

Designed & Developed by **Gaviru Fernando**.

- WhatsApp: https://wa.me/94719537757
- Email: mailto:imgavirufdo@gmail.com
- Instagram: https://www.instagram.com/gaviya_fdo/
