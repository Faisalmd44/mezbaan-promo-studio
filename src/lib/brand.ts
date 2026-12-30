// Brand context for Mezbaan Fast Food. The menu is editable in Settings,
// so prices can change without rebuilding the APK.

export const BRAND = {
  name: 'Mezbaan Fast Food',
  instagram: '@mezbaann_',
  whatsapp: '7503244548',
  website: 'www.mezbaaan.in',
  email: 'contact@mezbaaan.in',
  location: 'Abul Fazal Enclave, Jamia Nagar (Okhla), New Delhi',
  hours: '10 PM – 4 AM (every night)',
  tagline: 'Freshly Crafted, Honestly Served.',
  delivery: 'FREE delivery on orders of ₹300+',
} as const

// Transcribed from the printed Mezbaan menu card. Editable in Settings → Menu.
export const DEFAULT_MENU = `BURGERS
- Veg Patty Burger ₹59
- Paneer Burger ₹79
- Chicken Patty Burger ₹89
- Chicken Zinger Burger: M ₹99 | L ₹130
- American Chicken Hot Burger: M ₹130 | L ₹140

WRAPS
- Chicken Wrap ₹79
- Chicken Cheesy Wrap ₹89
- American Chicken Hot Cheesy Wrap ₹99

PIZZA (Small | Medium)
- Veg Classic Corn & Cheese ₹99 | ₹149 (golden sweet corn, rich creamy cheese, freshly baked crust)
- Farmhouse Delight ₹119 | ₹169 (vegetables, olives, capsicum, sweet corn, gooey cheese blend)
- Mezbaan Royal Paneer ₹129 | ₹189 (soft marinated paneer cubes, fresh veggies, rich cheese)
- Mezbaan Tandoori ₹179 | ₹249 — NEW (tandoori chicken, onion, capsicum, cheese, fluffy crust)
- Mezbaan Loaded Chicken Feast ₹219 | ₹299 (extra chicken + extra cheese, for true chicken lovers)

NEW: MEZBAAN CHICKEN MOMOS
- Chicken Kurkure Momos, 6 pcs ₹100 (crispy outside, juicy inside, packed with flavour)

CHICKEN SIDES
- Chicken Popcorn (8 pcs) ₹99
- Chicken Wings (5 pcs) ₹119

SANDWICHES (Veg & Non-Veg)
- Classic Veg Sandwich ₹70
- Veg Cheese Sandwich ₹90
- Chicken Grill Sandwich ₹90
- Chicken Tandoori Sandwich ₹100

FRENCH FRIES
- Salted ₹50
- Peri Peri ₹60
- Loaded Fries ₹70
- Chicken Loaded Fries ₹120

REFRESHING DRINKS
- Black Currant Mojito ₹99
- Blueberry Mojito ₹119
- Drinks & water at MRP

COMBO MASTI
- Chicken Loaded Feast Pizza + Fries + Drink ₹349

DELIVERY
- FREE delivery on orders of ₹300+`

export type Vibe = 'funny' | 'urgent' | 'cinematic'

export const VIBES: { id: Vibe; label: string; short: string; instruction: string }[] = [
  {
    id: 'funny',
    label: 'Funny / Street Slang',
    short: 'Street Slang',
    instruction:
      'Funny, relatable Delhi street-slang Hinglish ("bhai", "scene kya hai", "full on"), meme energy, light roasting of late-night hunger. Never offensive.',
  },
  {
    id: 'urgent',
    label: 'Urgent Offer',
    short: 'Urgent Offer',
    instruction:
      'High-urgency sales tone: limited time, "sirf aaj raat", clear price/offer up front, strong call-to-action to WhatsApp order NOW.',
  },
  {
    id: 'cinematic',
    label: 'Cinematic Food Porn',
    short: 'Cinematic',
    instruction:
      'Slow, sensory, cinematic tone: cheese pulls, sizzling, steam, crunch sounds, macro close-ups. Fewer jokes, more drool-worthy description.',
  },
]

export type PresetIcon = 'rain' | 'fries' | 'pizza' | 'gaming' | 'moon'

export const PRESETS: { label: string; icon: PresetIcon; idea: string }[] = [
  {
    label: 'Rainy Night Cravings',
    icon: 'rain',
    idea: 'Baarish wali raat hai — rainy night cravings promote karni hai. Garam-garam fast food, ghar baithe WhatsApp pe order.',
  },
  {
    label: 'Buy 2 Get Fries Free',
    icon: 'fries',
    idea: 'Buy 2 Burgers get Fries FREE offer promote karna hai — sirf aaj raat.',
  },
  {
    label: '₹199 Pizza Combo',
    icon: 'pizza',
    idea: '₹199 Pizza Combo promote karna hai — late night value deal, pocket-friendly for students.',
  },
  {
    label: 'Weekend Gaming Squad',
    icon: 'gaming',
    idea: 'Weekend gaming night squad ke liye group order promote karna hai — BGMI/FIFA session ke beech mein bhook ka solution.',
  },
  {
    label: 'Late Night 2 AM Hunger',
    icon: 'moon',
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
- Email: ${BRAND.email}
- Tagline: "${BRAND.tagline}"
- Delivery: ${BRAND.delivery}
- Location: ${BRAND.location}
- Timings: ${BRAND.hours}. A late-night food spot: open when everything else is closed.
- Audience: Jamia Millia students, young professionals, gamers, night-shift workers and late-night cravers in Jamia Nagar, Okhla, Batla House, Shaheen Bagh, Abul Fazal and nearby areas.

## MENU, PRICES & COMBOS
${menu.trim() || DEFAULT_MENU}

## RULES
- Write captions, reel dialogue and voiceover in natural Hinglish (Roman-script Hindi + English), the way Delhi youth actually talk.
- Only mention items, prices and offers that appear in the MENU above or in the user's idea. NEVER invent prices, discounts or items.
- Every caption must have a clear CTA with WhatsApp ${BRAND.whatsapp} and the timings.
- When it fits, mention ${BRAND.delivery} (great for pushing combos and group orders).
- Pizzas come in Small and Medium only. Quote the exact size price; never say "Large pizza".
- An offer that is in the user's idea but not on the menu (e.g. a special combo tonight) is allowed, but use exactly the price/terms the user wrote.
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
