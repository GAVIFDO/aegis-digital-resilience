# AEGIS (Digital Resilience Lab)

> **AI Usage Disclosure:** AI tools were used to assist with brainstorming, copy and paragraph drafting, generating this `README.md` and the accompanying User Manual PDF documentation, and code/styling assistance during development. No external AI-generated image assets are stored in this repository (there is no `public/` directory and no `.png`/`.jpg`/`.webp`/`.svg` asset files in `src/`); all visual elements—including the shield mark, Resilience Shield radar assembly, custom cursor, grain texture, and ember particle background—are rendered programmatically with inline SVG, CSS, and HTML5 Canvas.

## Links

- Live Site: https://aegis-digital-resilience.vercel.app/
- GitHub Repository: https://github.com/GAVIFDO/aegis-digital-resilience

## Overview

AEGIS is a client-side Digital Resilience web application built to help users practice safer, calmer, and more intentional habits online. Every interactive module contributes to a live `0–100` Resilience Score ring in the Hero (`44` baseline + `18` Threat Lab + `18` Defense + `10` Wellbeing + `10` Pledge).

How AEGIS covers the Digital Resilience competition theme:

- **Think Before You Click**: Scam & Phishing X-Ray Simulator with inline red-flag highlighting and a real-time URL Anatomy Dissector exposing deceptive subdomains, protocols, and risky paths.
- **Strong Passwords**: Local-memory Password Entropy Analyzer (length, character pool, entropy bits, crack-time estimate, and pattern warnings) paired with a Web Crypto CSPRNG Passphrase Builder.
- **Be Kind Online**: Branching upstander chat simulator exploring mute/block, reporting, private support, and safe escalation responses with outcome metrics.
- **Balance Screen Time**: Interactive Screen-Time Reclaim Calculator (daily, weekly, and yearly hours plus waking days recovered) and a working `20-20-20` eye-break countdown timer.
- **Digital Detox**: Interactive 7-day detox checklist (`Day 01`–`Day 07`) that tracks daily rituals and updates the live Resilience Score.
- **My Digital Rules**: Customizable personal resilience pledge with cloud/local saving and a clean `@media print` certificate view.

## Features

- Interactive 3D-tilted **Resilience Shield** with concentric radar arcs, pulsing sonar rings, symmetric orbit pills, and animated live score ring (`0–100`).
- Dual-track velocity-reactive kinetic marquee and three 3D-tilt frosted-glass Core Pillar cards.
- **Sticky Stacking Threat Lab** deck (Phishing X-Ray, URL Anatomy Dissector, Upstander Chat Simulator).
- **Account Defense & Password Entropy Studio** running strictly in browser memory with zero password transmission.
- **Wellbeing & 7-Day Digital Detox** module with slider calculator, `20-20-20` countdown ring, and daily checklist.
- **Firebase Authentication** (Email/Password sign-up & sign-in, Google sign-in popup, and `sendPasswordResetEmail` flow).
- **Cloud Firestore Profiles** (`profiles/{uid}`) automatically persisting score, Threat Lab answers, 7-day detox check-ins, and personal pledge rules, with automatic `localStorage` fallback for guests.
- **Real-Time Community Safety Board** (`tips` collection) with category filtering (`All`, `Scams`, `Passwords`, `Kindness`, `Detox`), `Newest` / `Top Upvoted` sorting, authenticated posting, upvoting, own-post deletion, and a `CREATOR` badge on posts from `imgavirufdo@gmail.com`.
- **Printable Pledge Card** formatted via `@media print` CSS for clean landscape certificate output.

## Tech Stack

- **Framework & Build**: React 19, Vite 6
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`), custom smoked-glass utilities, `Space Grotesk`, `Inter`, and `JetBrains Mono`
- **Animation & Icons**: Framer Motion 12, Lucide React
- **Backend Services**: Firebase Authentication and Cloud Firestore

## Project File Guide

```text
AEGIS-Digital Resilience Lab/
├── .gitignore                        Ignores node_modules, dist, .env, .env.*, and local files.
├── index.html                        HTML entry loading Google Fonts, favicon, and #root mount.
├── package.json                      Project metadata, author info, dependencies, and npm scripts.
├── package-lock.json                 Locked dependency tree for reproducible installs.
├── README.md                         Competition documentation, setup guide, and AI disclosure.
├── vite.config.js                    Vite config with React, Tailwind v4, and manual vendor chunks.
└── src/
    ├── main.jsx                      React root wrapped in StrictMode and MotionConfig.
    ├── index.css                     Theme tokens, grain overlay, smoked-glass, spotlight, and print CSS.
    ├── App.jsx                       Shared state, scroll-spy, localStorage fallback, and Firestore sync.
    ├── hooks/
    │   └── useAuth.js                Firebase Auth hook (email, Google, reset, sign-out, error mapping).
    ├── lib/
    │   ├── firebase.js               Initializes Firebase app, Auth, Firestore, and Google provider.
    │   └── profileStore.js           localStorage and Firestore profiles/{uid} read/write helpers.
    └── components/
        ├── AmbientCanvas.jsx         3-layer additive molten ember and bokeh background canvas.
        ├── AnimatedNumber.jsx        Spring-interpolated numeric counter for live telemetry stats.
        ├── AuthModal.jsx             Frosted-glass modal for Sign In, Sign Up, Google, and Reset flows.
        ├── CommunitySection.jsx      Prism Seam, My Digital Rules pledge, print cert, and tips board.
        ├── DefenseSection.jsx        Local password entropy analyzer and CSPRNG passphrase builder.
        ├── Footer.jsx                Contact pills (WhatsApp, Gmail compose + copy, Instagram) and top link.
        ├── Hero.jsx                  Centered hero, radar Resilience Shield, orbit pills, and quick dock.
        ├── Navbar.jsx                Scroll-progress bar, glass navbar, gliding active pill, and CTAs.
        ├── PillarsSection.jsx        Velocity-reactive dual marquee and 3D-tilt Core Pillar cards.
        ├── SectionPill.jsx           Floating glass status badge with live pulsing indicator dot.
        ├── ShieldMark.jsx            Minimal geometric inline SVG logo mark used across the app.
        ├── SpotlightCard.jsx         Cursor-tracking radial glow and masked 1px border highlight wrapper.
        ├── TechCursor.jsx            Desktop-only 3D beveled pointer with fading micro-ember trail.
        ├── ThreatLab.jsx             Sticky stacking deck: Phishing X-Ray, URL dissector, chat sim.
        └── WellbeingSection.jsx      Screen-time calculator, 20-20-20 timer, and 7-day detox checklist.
```

## Local Setup

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/GAVIFDO/aegis-digital-resilience.git
   cd aegis-digital-resilience
   npm install
   ```

2. Create a `.env` file in the project root (already excluded by `.gitignore`) with the six Firebase web configuration keys:

   ```env
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   ```

   Without `.env`, the app still runs in guest mode with progress saved to `localStorage`.

3. Start the local development server:

   ```bash
   npm run dev
   ```

4. Build the production bundle:

   ```bash
   npm run build
   ```

5. Preview the production build locally (optional):

   ```bash
   npm run preview
   ```

## Author

Designed & Developed by **Gaviru Fernando**.
