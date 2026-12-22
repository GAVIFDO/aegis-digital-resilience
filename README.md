# AEGIS

AEGIS is a client-side Digital Resilience web application built with React, Tailwind CSS, Framer Motion, and Firebase. It combines interactive security exercises, local password analysis, digital wellbeing tools, a personal pledge certificate, and a real-time community tips board.

## Theme Areas

- Threat detection: phishing and scam X-ray simulator, URL anatomy dissector, and branching upstander chat scenario.
- Account defense: local-memory password entropy analyzer, pattern warnings, crack-time estimate, and CSPRNG passphrase builder.
- Digital wellbeing: screen-time reclaim calculator, 20-20-20 eye-break timer, and 7-day detox checklist.
- Community and accountability: customizable "My Digital Rules" pledge with printable certificate and a Firestore-backed safety tips board.

## Tech Stack

- React 19 and Vite 6
- Tailwind CSS v4
- Framer Motion 12
- Lucide React
- Firebase Authentication and Cloud Firestore

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root (ignored by `.gitignore`) with your Firebase project values:

   ```env
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   ```

   Without `.env`, the app runs in guest mode using `localStorage`.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Build for production:

   ```bash
   npm run build
   ```

## Author

Designed and developed by Gaviru Fernando.
