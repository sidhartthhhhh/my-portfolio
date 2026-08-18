# Sidhartha Singh — Portfolio

Interactive 3D portfolio for Sidhartha Singh, a software engineer focused on backend systems, logistics platforms, integrations, and production reliability.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

## Production build

```bash
npm run build
npm run preview
```

## Content

Portfolio content is maintained in [`src/config.ts`](src/config.ts). Featured work currently includes:

- Inventory Management
- Real Estate Assistant
- LeetCode Judge
- URL Shortener

The `/play` route includes the original interactive chess experience and a Gemini-powered portfolio chat customized with Sidhartha's verified professional details. Set `GOOGLE_API_KEY` in Vercel using a key from Google AI Studio.

## Stack

React, TypeScript, Three.js, GSAP, Lenis, and Vite.

## Attribution

The 3D character and cinematic interaction layer are adapted from an MIT-licensed project. See [`NOTICE.md`](NOTICE.md) and [`LICENSE`](LICENSE) for attribution and license terms.
