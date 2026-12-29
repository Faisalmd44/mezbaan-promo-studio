# Mezbaan Promo Studio 🔥

Mobile-first promo content generator for **Mezbaan Fast Food** (@mezbaann_, Jamia Nagar / Okhla, 10 PM – 4 AM).
Type tonight's idea, pick a vibe, and get 4 ready-to-copy cards:

1. Instagram Caption & Hashtags
2. 30-Sec Reel Script
3. Google Flow (Veo) 9:16 Video Prompt
4. ElevenLabs Voiceover Script

Stack: React 19 + Vite + TypeScript + Tailwind CSS v4. No backend. Bring your own free Gemini or Groq key.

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

```bash
npm install @capacitor/core @capacitor/android
npm install -D @capacitor/cli
npm run build
npx cap add android        # uses capacitor.config.json (appId in.mezbaaan.promostudio)
npx cap sync android
npx cap open android       # then Build → Build APK(s)
```

After any code change: `npm run build && npx cap sync android`.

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
| `src/components/*` | Form, output cards, settings sheet, history list |
