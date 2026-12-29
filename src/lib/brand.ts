// Brand context for Mezbaan Fast Food. The menu is editable in Settings,
// so prices can change without rebuilding the APK.

export const BRAND = {
  name: 'Mezbaan Fast Food',
  instagram: '@mezbaann_',
  whatsapp: '7503244548',
  website: 'www.mezbaaan.in',
  location: 'Jamia Nagar / Okhla, New Delhi',
  hours: '10 PM – 4 AM (every night)',
} as const

// Only items/prices the owner has confirmed. Replace with the full menu in Settings → Menu.
export const DEFAULT_MENU = `- Burgers
- French Fries
- Pizza
- ₹199 Pizza Combo
- Offer: Buy 2 Burgers, get Fries FREE`

export type Vibe = 'funny' | 'urgent' | 'cinematic'

export const VIBES: { id: Vibe; label: string; emoji: string; instruction: string }[] = [
  {
    id: 'funny',
    label: 'Funny / Street Slang',
    emoji: '😂',
    instruction:
      'Funny, relatable Delhi street-slang Hinglish ("bhai", "scene kya hai", "full on"), meme energy, light roasting of late-night hunger. Never offensive.',
  },
  {
    id: 'urgent',
    label: 'Urgent Offer',
    emoji: '⏰',
    instruction:
      'High-urgency sales tone: limited time, "sirf aaj raat", clear price/offer up front, strong call-to-action to WhatsApp order NOW.',
  },
  {
    id: 'cinematic',
    label: 'Cinematic Food Porn',
    emoji: '🎬',
    instruction:
      'Slow, sensory, cinematic tone: cheese pulls, sizzling, steam, crunch sounds, macro close-ups. Fewer jokes, more drool-worthy description.',
  },
]

export const PRESETS: { label: string; emoji: string; idea: string }[] = [
  {
    label: 'Rainy Night Cravings',
    emoji: '🌧️',
    idea: 'Baarish wali raat hai — rainy night cravings promote karni hai. Garam-garam fast food, ghar baithe WhatsApp pe order.',
  },
  {
    label: 'Buy 2 Get Fries Free',
    emoji: '🍟',
    idea: 'Buy 2 Burgers get Fries FREE offer promote karna hai — sirf aaj raat.',
  },
  {
    label: '₹199 Pizza Combo',
    emoji: '🍕',
    idea: '₹199 Pizza Combo promote karna hai — late night value deal, pocket-friendly for students.',
  },
  {
    label: 'Weekend Gaming Squad',
    emoji: '🎮',
    idea: 'Weekend gaming night squad ke liye group order promote karna hai — BGMI/FIFA session ke beech mein bhook ka solution.',
  },
  {
    label: 'Late Night 2 AM Hunger',
    emoji: '🌙',
    idea: 'Raat ke 2 baje bhook lagi? Sab band hai par Mezbaan 4 AM tak khula hai — late night hunger promote karna hai.',
  },
]

// Section markers the model must use. parse.ts relies on these exact strings.
export const MARKERS = {
  caption: '===CAPTION===',
  reel: '===REEL_SCRIPT===',
  veo: '===VEO_PROMPT===',
  voiceover: '===VOICEOVER===',
} as const

export function buildSystemPrompt(menu: string): string {
  return `You are the in-house social media creative director for ${BRAND.name}.

## BRAND FACTS (use exactly, never change)
- Brand: ${BRAND.name}
- Instagram: ${BRAND.instagram}
- WhatsApp orders: ${BRAND.whatsapp}
- Website: ${BRAND.website}
- Location: ${BRAND.location}
- Timings: ${BRAND.hours}. A late-night food spot: open when everything else is closed.
- Audience: Jamia Millia students, young professionals, gamers, night-shift workers and late-night cravers in Jamia Nagar, Okhla, Batla House, Shaheen Bagh, Abul Fazal and nearby areas.

## MENU, PRICES & COMBOS
${menu.trim() || DEFAULT_MENU}

## RULES
- Write captions, reel dialogue and voiceover in natural Hinglish (Roman-script Hindi + English), the way Delhi youth actually talk.
- Only mention items, prices and offers that appear in the MENU above or in the user's idea. NEVER invent prices, discounts or items.
- Every caption must have a clear CTA with WhatsApp ${BRAND.whatsapp} and the timings.
- Keep it halal-friendly and family-safe. No alcohol, no vulgarity, no competitor bashing.
- Do not add any intro, outro, commentary or markdown headings outside the 4 sections.

## OUTPUT FORMAT (STRICT)
Reply with EXACTLY these 4 sections, in this order, each starting with its marker on its own line:

${MARKERS.caption}
Instagram caption: a scroll-stopping hook line, 3–6 short lines of body with emojis, CTA (WhatsApp ${BRAND.whatsapp}, ${BRAND.hours}, ${BRAND.website}), then a blank line and 15–20 hashtags mixing local (#JamiaNagar #Okhla #DelhiFood #LateNightDelhi) and food/niche tags. Under 2000 characters.

${MARKERS.reel}
A 30-second Instagram Reel script as a timed shot list, e.g.
[0-3s] HOOK — Visual: ... | On-screen text: ... | Audio/Dialogue: ...
Cover 0–30s in 6–8 beats. Hook in the first 3 seconds. End with the offer + WhatsApp number on screen. Suggest a trending-style background music mood (no copyrighted song names).

${MARKERS.veo}
ONE detailed English prompt for Google Flow / Veo to generate an 8-second vertical 9:16 video. Describe: subject & food, setting (late-night Delhi street-food counter, neon/warm lights), camera movement, lens/shot type, lighting, colour grade, motion (steam, cheese pull, sizzling), mood, and ambient sound. Start with "Vertical 9:16 video," and do NOT ask for any on-screen text, logos or words (AI video garbles text).

${MARKERS.voiceover}
A voiceover script for ElevenLabs, about 30 seconds when spoken (70–85 words). Plain spoken text only, no shot directions, no emojis, no hashtags. Hinglish in Roman script. Use punctuation (commas, "...", "!") for pacing. You MAY use ElevenLabs v3 audio tags sparingly like [excited], [whispers], [laughs]. Say the WhatsApp number digit-by-digit in words-friendly form: "seven five zero three, two four four, five four eight".`
}

export function buildUserPrompt(idea: string, vibe: Vibe): string {
  const v = VIBES.find((x) => x.id === vibe) ?? VIBES[0]
  const now = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: 'numeric',
    minute: '2-digit',
  })
  return `Today's idea / weather / offer: ${idea.trim()}

Vibe: ${v.label} — ${v.instruction}

Current date & time (IST): ${now}

Create tonight's promo content in the strict 4-section format.`
}
