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

## App icon, name and splash

The launcher icon is drawn in code (`scripts/icon/mark.ts`): an ember ring with shutter blades and a burger on `#121212`. `resources/android/res/` holds the rendered PNGs for every density (`mdpi` to `xxxhdpi`): `ic_launcher`, `ic_launcher_round`, the adaptive `ic_launcher_foreground` and a `ic_launcher_monochrome` for Android 13 themed icons. The mark sits inside the 66dp adaptive-icon safe zone, so circle, squircle and teardrop masks don't crop it.

`scripts/android-res.mjs` (run by `npm run cap:sync` and by CI) copies those into `android/`. It also sets the launcher label to **Promo Studio**, and the splash, status bar and navigation bar colour to `#0B0B0D`.

`public/logo.png` (header and favicon) is rendered from the same mark. To regenerate everything after editing the mark, see `scripts/icon/generate.ts`.

## Poster tips

- In **Price / Offer**, wrap an old price in tildes to slash it: `~₹249~ ₹199`.
- Edits are remembered per template on the phone.
- In the APK, **Download PNG** saves to `Documents/Mezbaan`; **Share** opens Android's share sheet (Instagram, WhatsApp, Save to Gallery).

## Run locally

```bash
npm install
npm run dev          # opens on your LAN too, so you can test on your phone
npm run build        # outputs to dist/
npm test             # parser, Instagram flow (mocked fetch) and model-label tests (Node 22+)
```

On first launch tap ⚙️ and paste a key:

- Gemini (default `gemini-3.5-flash-lite`): https://aistudio.google.com/apikey
- Groq (default `llama-3.3-70b-versatile`): https://console.groq.com/keys

Keys live only in the phone's `localStorage`. None are in the code.
If you hit a rate limit, the error box offers **Switch to Groq/Gemini & retry**, or flip the provider toggle in Settings.

**Edit your menu in Settings → Menu, Prices & Combos.** The AI is told to only quote prices listed there, so add your real items and prices.

## 1-Tap Post to Instagram

In the poster editor, **Post to Instagram** uploads the poster to Supabase Storage (to get a public HTTPS URL) and publishes it with the Instagram Graph API (`v27.0`): `POST /{ig-user-id}/media`, wait until the container is `FINISHED`, then `POST /{ig-user-id}/media_publish`.

- **4:5 posters go to the feed** with the caption. **9:16 posters go to Stories** (Instagram feed posts can't be taller than 4:5, and Stories have no caption).
- The poster is uploaded as **JPEG**, because Instagram's publishing API doesn't accept PNG. Download PNG is unchanged.
- The caption box is pre-filled with your latest generated caption. Instagram limits: 2,200 characters, 30 hashtags.
- If publishing fails after the upload, **Retry publishing** reuses the same container and checks whether it already went live, so you won't get a duplicate post.

### Setup (once)

**Meta**
1. Your Instagram account must be a Business or Creator account linked to a Facebook Page.
2. In a Meta developer app, generate a user access token with `instagram_basic`, `instagram_content_publish` and `pages_read_engagement`, then exchange it for a long-lived token (about 60 days). Paste it in **Settings › Instagram Auto-Post**.
3. The Instagram Business Account ID defaults to `17841477887581467`.

**Supabase**
1. Storage › New bucket › name `posters`, tick **Public bucket**. Set the allowed MIME type to `image/jpeg` and the file size limit to `5 MB`.
2. In the SQL editor, allow uploads to that bucket only:

```sql
create policy "Anon can upload posters"
on storage.objects for insert to anon
with check (bucket_id = 'posters');
```

3. Paste the Project URL and anon (or publishable) key in Settings.

Supabase anon keys are public by design. With this policy, anyone who has your project URL and key can upload JPEGs (up to 5 MB) into the `posters` bucket, but can't read other buckets, overwrite files or delete anything. Uploaded posters stay in the bucket after posting. Clear them from the Supabase dashboard now and then.

The Meta token is stored in the phone's `localStorage`. Anyone who can open the app on your phone could post as @mezbaann_, so keep the phone locked.

 (Capacitor)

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
| `src/lib/instagram.ts` | Supabase upload + Instagram Graph API publishing, error messages |
| `src/lib/storage.ts` | `localStorage` settings + last 20 history items |
| `src/lib/posters/` | Poster Studio: canvas helpers, food illustrations, the 10 templates, PNG export |
| `src/components/*` | Form, output cards, templates gallery, poster editor, settings sheet, history, bottom nav |
