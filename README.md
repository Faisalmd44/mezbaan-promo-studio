# Mezbaan Promo Studio 🔥

Mobile-first promo content generator for **Mezbaan Fast Food** (@mezbaann_, Jamia Nagar / Okhla, 10 PM – 4 AM).
Type tonight's idea, pick a vibe, and get 4 ready-to-copy cards:

1. Instagram Caption & Hashtags
2. 30-Sec Reel Script
3. Google Flow (Veo) 9:16 Video Prompt
4. ElevenLabs Voiceover Script

Plus a **Poster Studio**: 10 fast-food poster templates (2 AM Cravings, Buy 2 Get Fries Free, ₹199 Pizza Combo, Zinger Drop, Gaming Squad, WhatsApp 15% OFF, Rainy Hot Box, Free Delivery, Cheese Pull, Combo Masti). Edit headline / offer / subtext, pick 9:16 Story or 4:5 Post, download a 1080px PNG. Drawn with HTML5 Canvas, 100% offline, no AI image API. Mezbaan branding (@mezbaann_, WhatsApp, 10 PM – 4 AM, website) is stamped on every poster.

Stack: React 19 + Vite + TypeScript + Tailwind CSS v4 + Lucide icons. No backend. Bring your own free Gemini or Groq key.

![Story templates](docs/templates-story.png)

## Logo

Put the app logo at **`public/logo.png`** (square, 1024×1024). It is used for the header, the favicon and, in the CI build, the Android launcher icon. If it's missing the app shows a flame icon instead.

Posters use a text "MEZBAAN" wordmark rather than this image, because the logo says "Promo Studio" (that's the app's name, not the restaurant's).

## Poster tips

- In **Price / Offer**, wrap an old price in tildes to slash it: `~₹249~ ₹199`.
- Edits are remembered per template on the phone.
- In the APK, **Download PNG** saves to `Documents/Mezbaan`; **Share** opens Android's share sheet (Instagram, WhatsApp, Save to Gallery).

## Run locally

```bash
npm install
npm run dev          # opens on your LAN too, so you can test on your phone
npm run build        # outputs to dist/
npm run test:parser  # tests for the 4-section parser (plain Node)
```

On first launch tap ⚙️ and paste a key:

- Gemini (default `gemini-2.5-flash`): https://aistudio.google.com/apikey
- Groq (default `llama-3.3-70b-versatile`): https://console.groq.com/keys

Keys live only in the phone's `localStorage`. None are in the code.
If you hit a rate limit, the error box offers **Switch to Groq/Gemini & retry**, or flip the provider toggle in Settings.

**Edit your menu in Settings → Menu, Prices & Combos.** The AI is told to only quote prices listed there, so add your real items and prices.

## Build the Android APK (Capacitor)

Needs Android Studio + JDK 17+.

Capacitor 7 (core, android, filesystem, share) is already in `package.json`.

```bash
npm install
npm run build
npx cap add android        # uses capacitor.config.json (appId in.mezbaaan.promostudio)
npx cap sync android
npx cap open android       # then Build → Build APK(s)
```

After any code change: `npm run cap:sync`.

The GitHub Actions workflow (`.github/workflows/build-apk.yml`) also builds a debug APK on every push to `main` and on pull requests; download it from the run's **Artifacts**.

If an API call is ever blocked by CORS inside the APK, add this to `capacitor.config.json` to route `fetch` through native HTTP:

```json
"plugins": { "CapacitorHttp": { "enabled": true } }
```

## Where things live

| File | What |
|------|------|
| `src/lib/brand.ts` | Brand facts, presets, vibes, the **system prompt** and output format |
| `src/lib/ai.ts` | Gemini + Groq REST calls, error / rate-limit handling |
| `src/lib/parse.ts` | Splits the AI reply into the 4 cards (`===CAPTION===` markers, heading fallback) |
| `src/lib/storage.ts` | `localStorage` settings + last 20 history items |
| `src/lib/posters/` | Poster Studio: canvas helpers, food illustrations, the 10 templates, PNG export |
| `src/components/*` | Form, output cards, templates gallery, poster editor, settings sheet, history, bottom nav |
