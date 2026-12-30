import { BRAND } from '../brand'
import { burger, chatBubble, cheeseDrip, clock, drink, fries, hotBox, pizza, rain, steam } from './art'
import {
  FONTS,
  burst,
  font,
  glow,
  label,
  inlineOffer,
  linear,
  offerPill,
  parseOffer,
  pill,
  rng,
  rr,
  sparkle,
  struck,
  text,
  type Ctx,
  type TextOpts,
} from './canvas'
import { wordmark } from './render'
import type { Layout, PosterTemplate } from './types'

const ORANGE = '#FF5500'
const RED = '#FF2E00'
const fire = (ctx: Ctx, x0: number, y0: number, x1: number, y1: number) =>
  linear(ctx, x0, y0, x1, y1, [
    [0, ORANGE],
    [1, RED],
  ])

// ---------- vertical stack layout ----------
interface Item {
  h: number
  gap?: number // space before this item
  draw: (y: number) => void
}

function stack(L: Layout, items: Item[], from = L.top, to = L.bottom) {
  const total = items.reduce((s, it, i) => s + it.h + (i ? (it.gap ?? 0) : 0), 0)
  let y = from + Math.max(0, (to - from - total) / 2)
  items.forEach((it, i) => {
    if (i) y += it.gap ?? 0
    it.draw(y)
    y += it.h
  })
}

const T = (ctx: Ctx, s: string, o: Omit<TextOpts, 'y'>, gap = 0): Item => {
  if (!s.trim()) return { h: 0, gap: 0, draw: () => {} }
  const m = text(ctx, s, { ...o, y: 0, dry: true })
  return { h: m.height, gap, draw: (y) => text(ctx, s, { ...o, y }) }
}
const art = (h: number, gap: number, draw: (cy: number) => void): Item => ({ h, gap, draw: (y) => draw(y + h / 2) })

/** Offer line with optional ~struck~ old price shown before it. */
function offerItem(
  ctx: Ctx,
  offer: string,
  o: Omit<TextOpts, 'y'>,
  gap: number,
  struckColor: string,
  slash: string,
): Item {
  const { was, now } = parseOffer(offer)
  const main = T(ctx, now, o)
  if (!was) return { ...main, gap }
  const ws = Math.round(o.size * 0.42)
  return {
    h: ws + 14 + main.h,
    gap,
    draw: (y) => {
      struck(ctx, was, o.x, y + ws / 2, ws, struckColor, slash, o.align ?? 'center')
      main.draw(y + ws + 14)
    },
  }
}

function skyline(ctx: Ctx, L: Layout, baseY: number, color: string, windows: string, seed = 4) {
  const r = rng(seed)
  ctx.save()
  let x = -20
  while (x < L.W + 20) {
    const w = 60 + r() * 110
    const h = 120 + r() * 300
    ctx.fillStyle = color
    ctx.fillRect(x, baseY - h, w, h + 400)
    ctx.fillStyle = windows
    for (let wy = baseY - h + 24; wy < baseY - 10; wy += 34) {
      for (let wx = x + 14; wx < x + w - 14; wx += 26) {
        if (r() > 0.78) {
          ctx.globalAlpha = 0.4 + r() * 0.6
          ctx.fillRect(wx, wy, 10, 14)
        }
      }
    }
    ctx.globalAlpha = 1
    x += w + 4
  }
  ctx.restore()
}

// ======================================================================
export const TEMPLATES: PosterTemplate[] = [
  // 1 ────────────────────────────────────────────────────────────────
  {
    id: 'midnight-cravings',
    name: '2 AM Midnight Cravings',
    categories: ['Late Night'],
    defaults: { headline: '2 AM Cravings?', offer: 'OPEN 10 PM – 4 AM', subtext: 'Sab band hai. Mezbaan nahi.' },
    stamp: { fg: '#FFFFFF', muted: 'rgba(255,255,255,0.6)', accent: ORANGE, line: 'rgba(255,85,0,0.35)' },
    draw(ctx, L, f) {
      const { W, H, cx } = L
      ctx.fillStyle = linear(ctx, 0, 0, 0, H, [
        [0, '#05040C'],
        [0.6, '#120A24'],
        [1, '#05040A'],
      ])
      ctx.fillRect(0, 0, W, H)
      glow(ctx, W * 0.85, H * 0.12, 700, 'rgba(255,46,136,0.35)')
      glow(ctx, W * 0.1, H * 0.7, 800, 'rgba(255,85,0,0.28)')
      // stars
      const r = rng(2)
      for (let i = 0; i < 70; i++) {
        ctx.globalAlpha = 0.2 + r() * 0.6
        ctx.fillStyle = '#fff'
        ctx.fillRect(r() * W, r() * H * 0.55, 2, 2)
      }
      ctx.globalAlpha = 1
      skyline(ctx, L, L.stampTop - 10, '#0B0716', 'rgba(255,170,90,0.75)')
      ctx.fillStyle = linear(ctx, 0, L.stampTop - 260, 0, H, [
        [0, 'rgba(5,4,10,0)'],
        [0.4, 'rgba(5,4,10,0.9)'],
        [1, '#05040A'],
      ])
      ctx.fillRect(0, L.stampTop - 260, W, H)

      const R = Math.min(170, L.avail * 0.15)
      stack(L, [
        art(56, 0, (cy) => wordmark(ctx, cx, cy, 40, '#fff', ORANGE)),
        art(R * 2 + 40, 50, (cy) => {
          glow(ctx, cx, cy, R * 2.2, 'rgba(255,85,0,0.35)')
          clock(ctx, cx, cy, R, '#FF7A2E', 2, 0)
        }),
        T(
          ctx,
          f.headline,
          {
            x: cx,
            maxW: W - 160,
            size: 168,
            maxLines: 2,
            align: 'center',
            family: FONTS.display,
            weight: 900,
            upper: true,
            color: '#FFF4EC',
            shadow: { color: 'rgba(255,90,20,0.95)', blur: 38 },
          },
          56,
        ),
        art(96, 44, (cy) =>
          offerPill(ctx, f.offer, cx, cy, 40, 'rgba(255,85,0,0.12)', {
            color: '#FFB37A',
            wasColor: 'rgba(255,255,255,0.5)',
            slash: '#FF7A2E',
            stroke: 'rgba(255,122,46,0.9)',
            padX: 44,
            maxW: W - 160,
          }),
        ),
        T(ctx, f.subtext, { x: cx, maxW: W - 200, size: 46, maxLines: 2, align: 'center', weight: 500, color: 'rgba(255,255,255,0.72)' }, 36),
      ])
    },
  },

  // 2 ────────────────────────────────────────────────────────────────
  {
    id: 'buy2-fries-free',
    name: 'Buy 2 Get Fries FREE',
    categories: ['Burgers', 'Offers', 'Combos'],
    defaults: { headline: 'Buy 2 Burgers', offer: '~₹50~ FRIES FREE', subtext: 'Sirf aaj raat. Har burger pe valid.' },
    stamp: { fg: '#FFFFFF', muted: 'rgba(255,255,255,0.55)', accent: ORANGE, line: 'rgba(255,255,255,0.1)' },
    draw(ctx, L, f) {
      const { W, H, pad, cx } = L
      ctx.fillStyle = '#0A0A0B'
      ctx.fillRect(0, 0, W, H)
      const x = pad - 30
      const w = W - x * 2
      const y = L.top - 20
      const h = L.bottom - y + 10
      const split = y + h * 0.54

      // top: fire panel
      ctx.save()
      rr(ctx, x, y, w, h, 56)
      ctx.clip()
      ctx.fillStyle = fire(ctx, x, y, x + w, split)
      ctx.fillRect(x, y, w, split - y)
      // diagonal stripes texture
      ctx.globalAlpha = 0.08
      ctx.strokeStyle = '#000'
      ctx.lineWidth = 26
      for (let i = -H; i < W + H; i += 70) {
        ctx.beginPath()
        ctx.moveTo(i, y)
        ctx.lineTo(i + (split - y), split)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.fillStyle = '#141416'
      ctx.fillRect(x, split, w, y + h - split)
      ctx.restore()
      ctx.strokeStyle = 'rgba(255,255,255,0.08)'
      ctx.lineWidth = 2
      rr(ctx, x, y, w, h, 56)
      ctx.stroke()

      wordmark(ctx, x + 56, y + 70, 30, '#0A0A0B', '#0A0A0B', 'left')
      label(ctx, 'LIMITED', x + w - 56, y + 70, 26, 'rgba(10,10,11,0.75)', { weight: 800, spacing: 6, align: 'right' })

      const head = text(ctx, f.headline, {
        x: x + 56,
        y: y + 130,
        maxW: w - 112,
        size: 150,
        maxLines: 2,
        family: FONTS.display,
        weight: 900,
        upper: true,
        color: '#0A0A0B',
        lineHeight: 0.95,
      })

      // food on the split line
      const s = Math.min(330, (split - head.bottom) * 1.05)
      burger(ctx, cx - s * 0.62, split - s * 0.08, s, 3)
      burger(ctx, cx + s * 0.62, split - s * 0.08, s, 8)
      fries(ctx, cx, split + s * 0.1, s * 0.8, '#E11D2E')

      // bottom half
      const { was, now } = parseOffer(f.offer)
      const by = split + s * 0.62
      const o = text(ctx, now, {
        x: x + 56,
        y: by,
        maxW: w - 112 - (was ? 220 : 0),
        size: 132,
        maxLines: 2,
        family: FONTS.display,
        weight: 900,
        upper: true,
        color: fire(ctx, x, by, x + w, by),
        lineHeight: 0.95,
      })
      text(ctx, f.subtext, { x: x + 56, y: o.bottom + 30, maxW: w - 112, size: 40, maxLines: 2, weight: 500, color: 'rgba(255,255,255,0.65)' })

      if (was) {
        // price-slash badge
        const bx = x + w - 140
        const bcy = by + 70
        ctx.save()
        ctx.translate(bx, bcy)
        ctx.rotate(-0.2)
        burst(ctx, 0, 0, 112, 98, 18)
        ctx.fillStyle = '#FFFFFF'
        ctx.fill()
        struck(ctx, was, 0, -22, 48, '#55555B', RED)
        label(ctx, 'FREE', 0, 30, 46, RED, { weight: 900, align: 'center', family: FONTS.display })
        ctx.restore()
      }
    },
  },

  // 3 ────────────────────────────────────────────────────────────────
  {
    id: 'pizza-199',
    name: '₹199 Pizza Combo',
    categories: ['Pizza', 'Combos', 'Offers'],
    defaults: { headline: 'Pizza Combo', offer: '₹199', subtext: 'Late night value deal for the Jamia squad' },
    stamp: { fg: '#FFFFFF', muted: 'rgba(255,255,255,0.7)', accent: '#FFFFFF', line: 'rgba(255,255,255,0.25)' },
    draw(ctx, L, f) {
      const { W, H, cx } = L
      const bg = ctx.createRadialGradient(cx, H * 0.38, 40, cx, H * 0.45, H * 0.8)
      bg.addColorStop(0, '#FF6A1A')
      bg.addColorStop(0.35, '#E02A00')
      bg.addColorStop(0.7, '#5A0C02')
      bg.addColorStop(1, '#140302')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, W, H)
      // spotlight beam
      ctx.save()
      ctx.globalCompositeOperation = 'screen'
      ctx.fillStyle = linear(ctx, 0, 0, 0, H * 0.6, [
        [0, 'rgba(255,235,200,0.45)'],
        [1, 'rgba(255,235,200,0)'],
      ])
      ctx.beginPath()
      ctx.moveTo(cx - 70, -10)
      ctx.lineTo(cx + 70, -10)
      ctx.lineTo(cx + 520, H * 0.62)
      ctx.lineTo(cx - 520, H * 0.62)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
      // embers
      const r = rng(13)
      for (let i = 0; i < 46; i++) {
        ctx.globalAlpha = 0.3 + r() * 0.6
        ctx.fillStyle = r() > 0.5 ? '#FFD08A' : '#FF8A3D'
        ctx.beginPath()
        ctx.arc(r() * W, r() * H * 0.8, 2 + r() * 4, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      const R = Math.min(300, L.avail * (L.story ? 0.24 : 0.2))
      stack(L, [
        art(52, 0, (cy) => wordmark(ctx, cx, cy, 38, '#fff', '#FFE0C2')),
        art(R * 2 + 30, 40, (cy) => {
          glow(ctx, cx, cy, R * 1.6, 'rgba(255,220,150,0.35)')
          pizza(ctx, cx, cy, R)
        }),
        T(ctx, f.headline, { x: cx, maxW: W - 160, size: 104, maxLines: 2, align: 'center', family: FONTS.display, weight: 900, upper: true, spacing: 6, color: '#FFFFFF' }, 50),
        offerItem(
          ctx,
          f.offer,
          {
            x: cx,
            maxW: W - 160,
            size: L.story ? 260 : 220,
            minSize: 90,
            maxLines: 1,
            align: 'center',
            family: FONTS.display,
            weight: 900,
            color: '#FFFFFF',
            shadow: { color: 'rgba(60,0,0,0.7)', blur: 40 },
          },
          10,
          'rgba(255,255,255,0.7)',
          '#FFFFFF',
        ),
        T(ctx, f.subtext, { x: cx, maxW: W - 220, size: 42, maxLines: 2, align: 'center', weight: 500, color: 'rgba(255,240,230,0.85)' }, 24),
      ])
    },
  },

  // 4 ────────────────────────────────────────────────────────────────
  {
    id: 'zinger-drop',
    name: 'Zinger Crunch Drop',
    categories: ['Burgers'],
    defaults: { headline: 'Zinger Crunch Drop', offer: 'M ₹99 / L ₹130', subtext: 'Crispy fried chicken. Loud crunch. Late night only.' },
    stamp: { fg: '#F2F2F0', muted: 'rgba(242,242,240,0.55)', accent: ORANGE, line: 'rgba(242,242,240,0.15)' },
    draw(ctx, L, f) {
      const { W, H, pad } = L
      ctx.fillStyle = '#0E0E0F'
      ctx.fillRect(0, 0, W, H)
      // giant vertical outline type
      ctx.save()
      ctx.translate(pad + 10, L.bottom)
      ctx.rotate(-Math.PI / 2)
      text(ctx, 'ZINGER', { x: 0, y: -20, maxW: L.avail + 200, size: 300, maxLines: 1, family: FONTS.display, weight: 900, color: null, stroke: { color: 'rgba(255,255,255,0.09)', width: 3 } })
      ctx.restore()

      // top meta row
      const my = L.top + 10
      label(ctx, 'DROP Nº 01', pad, my, 26, 'rgba(255,255,255,0.6)', { family: FONTS.mono, spacing: 3 })
      label(ctx, 'JAMIA NAGAR — DEL', W - pad, my, 26, 'rgba(255,255,255,0.6)', { family: FONTS.mono, spacing: 3, align: 'right' })
      ctx.fillStyle = 'rgba(255,255,255,0.15)'
      ctx.fillRect(pad, my + 30, W - pad * 2, 2)

      // orange block + burger
      const bw = W - pad * 2 - 140
      const bh = Math.min(560, L.avail * (L.story ? 0.42 : 0.33))
      const bx = pad + 140
      const by = my + 70
      ctx.fillStyle = fire(ctx, bx, by, bx + bw, by + bh)
      ctx.fillRect(bx, by, bw, bh)
      label(ctx, 'CRUNCH', bx + 34, by + 50, 30, 'rgba(10,10,11,0.8)', { weight: 900, spacing: 8, family: FONTS.display })
      label(ctx, '2026 / NIGHT EDITION', bx + bw - 34, by + bh - 40, 22, 'rgba(10,10,11,0.75)', { weight: 700, spacing: 3, family: FONTS.mono, align: 'right' })
      const s = Math.min(bw * 0.75, bh * 1.25)
      burger(ctx, bx + bw * 0.46, by + bh * 0.58, s, 6)

      // headline, left aligned
      const head = text(ctx, f.headline, {
        x: pad,
        y: by + bh + 56,
        maxW: W - pad * 2,
        size: L.story ? 172 : 112,
        maxLines: 3,
        family: FONTS.display,
        weight: 900,
        upper: true,
        lineHeight: 0.9,
        color: '#F2F2F0',
      })
      // price tag
      const tagO = { color: '#0E0E0F', wasColor: '#6B6B70', slash: ORANGE, weight: 900, family: FONTS.display, upper: true, maxW: W - pad * 2 - 56 }
      const tw = inlineOffer(ctx, f.offer, 0, 0, 52, tagO, true)
      const ty = head.bottom + 40
      ctx.fillStyle = '#F2F2F0'
      ctx.fillRect(pad, ty, tw + 56, 84)
      inlineOffer(ctx, f.offer, pad + 28, ty + 42, 52, tagO)
      const sub = text(ctx, f.subtext, { x: pad, y: ty + 116, maxW: W - pad * 2 - 220, size: 32, maxLines: L.story ? 3 : 2, family: FONTS.mono, weight: 500, lineHeight: 1.35, color: 'rgba(242,242,240,0.6)' })

      // barcode
      const r = rng(31)
      let x = W - pad - 180
      const bcy = Math.max(sub.bottom - 70, ty + 120)
      while (x < W - pad) {
        const w = 2 + Math.floor(r() * 7)
        ctx.fillStyle = '#F2F2F0'
        ctx.fillRect(x, bcy, w, 70)
        x += w + 3 + Math.floor(r() * 5)
      }
    },
  },

  // 5 ────────────────────────────────────────────────────────────────
  {
    id: 'gaming-squad',
    name: 'Weekend Gaming Squad',
    categories: ['Late Night', 'Combos'],
    defaults: { headline: 'Weekend Gaming Squad', offer: 'FREE DELIVERY ON ₹300+', subtext: 'Match ke beech bhook? Squad order karo, hum laate hain.' },
    stamp: { fg: '#FFFFFF', muted: 'rgba(220,200,255,0.7)', accent: ORANGE, line: 'rgba(180,90,255,0.35)' },
    draw(ctx, L, f) {
      const { W, H, cx } = L
      ctx.fillStyle = linear(ctx, 0, 0, 0, H, [
        [0, '#07020F'],
        [0.55, '#1B0638'],
        [1, '#07020F'],
      ])
      ctx.fillRect(0, 0, W, H)
      glow(ctx, W * 0.15, H * 0.2, 600, 'rgba(160,60,255,0.35)')
      glow(ctx, W * 0.9, H * 0.55, 600, 'rgba(255,85,0,0.3)')

      // perspective grid floor
      const horizon = L.top + L.avail * 0.6
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, horizon, W, H - horizon)
      ctx.clip()
      ctx.strokeStyle = 'rgba(200,80,255,0.55)'
      ctx.lineWidth = 2
      for (let i = -12; i <= 12; i++) {
        ctx.beginPath()
        ctx.moveTo(cx + i * 30, horizon)
        ctx.lineTo(cx + i * 260, H)
        ctx.stroke()
      }
      for (let k = 1; k < 16; k++) {
        const y = horizon + Math.pow(k / 15, 2.2) * (H - horizon)
        ctx.globalAlpha = 0.25 + (k / 15) * 0.6
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(W, y)
        ctx.stroke()
      }
      ctx.restore()

      // synthwave sun
      const sr = Math.min(260, L.avail * 0.21)
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, horizon, sr, Math.PI, 0)
      ctx.closePath()
      ctx.clip()
      ctx.fillStyle = linear(ctx, 0, horizon - sr, 0, horizon, [
        [0, '#FFB347'],
        [0.5, ORANGE],
        [1, '#FF2E88'],
      ])
      ctx.fillRect(cx - sr, horizon - sr, sr * 2, sr)
      ctx.fillStyle = '#1B0638'
      for (let i = 0; i < 6; i++) ctx.fillRect(cx - sr, horizon - sr * 0.42 + i * sr * 0.08, sr * 2, 4 + i * 2.4)
      ctx.restore()
      burger(ctx, cx, horizon - sr * 0.2, sr * 1.25, 4)
      ctx.fillStyle = linear(ctx, 0, L.stampTop - 200, 0, H, [
        [0, 'rgba(7,2,15,0)'],
        [0.5, 'rgba(7,2,15,0.9)'],
        [1, '#07020F'],
      ])
      ctx.fillRect(0, L.stampTop - 200, W, H)

      // top text block
      let y = L.top
      wordmark(ctx, cx, y + 26, 34, '#fff', ORANGE)
      y += 90
      pill(ctx, '▶  SQUAD MODE: ON', cx, y + 26, 28, 'rgba(160,60,255,0.18)', '#E2C6FF', { stroke: 'rgba(190,120,255,0.7)', family: FONTS.mono, spacing: 3 })
      y += 92
      const maxHead = horizon - sr - 40 - y
      text(ctx, f.headline, {
        x: cx,
        y,
        maxW: W - 140,
        size: Math.min(150, maxHead / 2.1),
        maxLines: 2,
        align: 'center',
        family: FONTS.display,
        weight: 900,
        upper: true,
        lineHeight: 0.95,
        color: '#FFFFFF',
        shadow: { color: 'rgba(190,80,255,1)', blur: 30 },
      })

      // below horizon
      const oy = horizon + sr * 0.55
      offerPill(ctx, f.offer, cx, oy + 40, 38, fire(ctx, 0, oy, W, oy), { color: '#FFFFFF', wasColor: 'rgba(255,255,255,0.7)', slash: '#1B0638', weight: 900, family: FONTS.display, upper: true, padX: 40, maxW: W - 140 })
      text(ctx, f.subtext, { x: cx, y: oy + 112, maxW: W - 220, size: 38, maxLines: 2, align: 'center', weight: 500, color: 'rgba(230,215,255,0.85)' })
    },
  },

  // 6 ────────────────────────────────────────────────────────────────
  {
    id: 'whatsapp-15',
    name: 'Direct WhatsApp 15% OFF',
    categories: ['Offers'],
    defaults: { headline: 'Order direct on WhatsApp', offer: '15% OFF', subtext: 'No app fees. Seedha Mezbaan se, garam-garam.' },
    stamp: { fg: '#FFFFFF', muted: 'rgba(255,255,255,0.55)', accent: '#25D366', line: 'rgba(255,255,255,0.1)' },
    draw(ctx, L, f) {
      const { W, H, pad, cx } = L
      ctx.fillStyle = '#0A0A0B'
      ctx.fillRect(0, 0, W, H)
      glow(ctx, cx, L.top + L.avail * 0.55, 800, 'rgba(37,211,102,0.16)')
      glow(ctx, W, 0, 600, 'rgba(255,85,0,0.18)')

      wordmark(ctx, cx, L.top + 24, 36, '#fff', ORANGE)
      const x = pad - 10
      const w = W - x * 2
      const inner = buildInner()
      const total = inner.reduce((a, it, i) => a + it.h + (i ? (it.gap ?? 0) : 0), 0)
      const h = Math.min(L.bottom - L.top - 100, total + 140)
      const y = L.top + 100 + (L.bottom - L.top - 100 - h) / 2
      ctx.save()
      ctx.shadowColor = 'rgba(0,0,0,0.6)'
      ctx.shadowBlur = 60
      ctx.shadowOffsetY = 20
      rr(ctx, x, y, w, h, 56)
      ctx.fillStyle = '#F7F6F2'
      ctx.fill()
      ctx.restore()

      function buildInner(): Item[] {
        return [
        art(48, 0, (cy) => pill(ctx, 'DIRECT ORDER EXCLUSIVE', cx, cy, 24, 'rgba(255,85,0,0.12)', '#D94400', { spacing: 4, weight: 800 })),
        offerItem(
          ctx,
          f.offer,
          { x: cx, maxW: w - 120, size: 250, minSize: 90, maxLines: 1, align: 'center', family: FONTS.display, weight: 900, upper: true, color: fire(ctx, x, 0, x + w, 0) },
          30,
          '#8A8A90',
          RED,
        ),
        T(ctx, f.headline, { x: cx, maxW: w - 140, size: 64, maxLines: 2, align: 'center', weight: 800, color: '#111113' }, 26),
        T(ctx, f.subtext, { x: cx, maxW: w - 160, size: 36, maxLines: 2, align: 'center', weight: 500, color: '#5B5B63', lineHeight: 1.25 }, 20),
        art(130, 50, (cy) => {
          const bw = w - 120
          ctx.save()
          ctx.shadowColor = 'rgba(37,211,102,0.45)'
          ctx.shadowBlur = 30
          ctx.shadowOffsetY = 10
          rr(ctx, cx - bw / 2, cy - 65, bw, 130, 65)
          ctx.fillStyle = '#25D366'
          ctx.fill()
          ctx.restore()
          ctx.font = font(64, 900)
          const nw = ctx.measureText(BRAND.whatsapp).width
          const gx = cx - (nw + 76) / 2
          chatBubble(ctx, gx + 28, cy, 28, '#FFFFFF', '#25D366')
          label(ctx, BRAND.whatsapp, gx + 76, cy + 2, 64, '#FFFFFF', { weight: 900 })
        }),
        art(40, 22, (cy) => label(ctx, 'TAP  •  MESSAGE  •  EAT', cx, cy, 24, '#8A8A90', { align: 'center', spacing: 5, weight: 700 })),
        ]
      }
      stack(L, inner, y + 30, y + h - 30)
    },
  },

  // 7 ────────────────────────────────────────────────────────────────
  {
    id: 'rainy-hot-box',
    name: 'Rainy Night Hot Box',
    categories: ['Late Night'],
    defaults: { headline: 'Rainy Night Hot Box', offer: 'Garam. Crispy. Ghar tak.', subtext: 'Baarish mein bahar mat jao, Mezbaan aa raha hai.' },
    stamp: { fg: '#FFEBD2', muted: 'rgba(255,235,210,0.6)', accent: '#FF9A3D', line: 'rgba(255,170,90,0.3)' },
    draw(ctx, L, f) {
      const { W, H, cx } = L
      ctx.fillStyle = linear(ctx, 0, 0, 0, H, [
        [0, '#0B0705'],
        [0.5, '#2A1307'],
        [1, '#0B0604'],
      ])
      ctx.fillRect(0, 0, W, H)
      // bokeh
      const r = rng(17)
      for (let i = 0; i < 22; i++) {
        glow(ctx, r() * W, r() * H * 0.7, 40 + r() * 90, r() > 0.5 ? 'rgba(255,170,80,0.35)' : 'rgba(255,120,40,0.3)')
      }
      const by = L.top + L.avail * 0.46
      glow(ctx, cx, by, 620, 'rgba(255,140,50,0.55)')
      rain(ctx, W, H, 'rgba(210,225,255,0.9)')

      const s = Math.min(520, L.avail * 0.42)
      stack(L, [
        art(50, 0, (cy) => wordmark(ctx, cx, cy, 36, '#FFEBD2', '#FF9A3D')),
        T(
          ctx,
          f.headline,
          { x: cx, maxW: W - 160, size: 128, maxLines: 2, align: 'center', family: FONTS.serif, weight: 800, style: 'italic', lineHeight: 1.0, color: '#FFEBD2', shadow: { color: 'rgba(255,130,40,0.7)', blur: 30 } },
          50,
        ),
        art(s * 0.9, 40, (cy) => {
          hotBox(ctx, cx, cy + s * 0.12, s)
          steam(ctx, cx, cy - s * 0.24, s * 0.5, 'rgba(255,240,225,0.6)')
        }),
        art(96, 30, (cy) =>
          offerPill(ctx, f.offer, cx, cy, 40, 'rgba(255,154,61,0.16)', { color: '#FFC890', wasColor: 'rgba(255,235,210,0.5)', slash: '#FF9A3D', stroke: 'rgba(255,154,61,0.75)', weight: 700, padX: 44, maxW: W - 160 }),
        ),
        T(ctx, f.subtext, { x: cx, maxW: W - 200, size: 42, maxLines: 2, align: 'center', weight: 500, color: 'rgba(255,235,210,0.75)', lineHeight: 1.2 }, 30),
      ])
    },
  },

  // 8 ────────────────────────────────────────────────────────────────
  {
    id: 'free-delivery',
    name: 'Free Delivery ₹300+',
    categories: ['Offers'],
    defaults: { headline: 'Free Delivery', offer: 'on orders ₹300+', subtext: 'Jamia Nagar • Okhla • Batla House • Shaheen Bagh • Abul Fazal' },
    stamp: { fg: '#FFFFFF', muted: 'rgba(255,255,255,0.5)', accent: ORANGE, line: 'rgba(255,255,255,0.12)' },
    draw(ctx, L, f) {
      const { W, H, pad } = L
      ctx.fillStyle = '#0A0A0B'
      ctx.fillRect(0, 0, W, H)
      // background numeral from offer
      const digits = (parseOffer(f.offer).now.match(/₹?\s?\d+\+?/) ?? ['₹300+'])[0].replace(/\s/g, '')
      ctx.save()
      ctx.globalAlpha = 1
      text(ctx, digits, { x: W + 40, y: L.top + L.avail * 0.36, maxW: W * 1.4, size: 520, maxLines: 1, align: 'right', family: FONTS.display, weight: 900, color: null, stroke: { color: 'rgba(255,85,0,0.22)', width: 4 } })
      ctx.restore()

      const my = L.top + 10
      wordmark(ctx, pad, my + 4, 30, '#fff', ORANGE, 'left')
      label(ctx, 'DELIVERY  /  10 PM – 4 AM', W - pad, my + 4, 24, 'rgba(255,255,255,0.5)', { align: 'right', spacing: 3, family: FONTS.mono })
      ctx.fillStyle = 'rgba(255,255,255,0.12)'
      ctx.fillRect(pad, my + 44, W - pad * 2, 2)

      const head = text(ctx, f.headline, {
        x: pad - 6,
        y: my + 44 + L.avail * (L.story ? 0.22 : 0.14),
        maxW: W - pad * 2,
        size: 260,
        maxLines: 3,
        family: FONTS.display,
        weight: 900,
        upper: true,
        lineHeight: 0.86,
        color: '#FFFFFF',
      })
      ctx.fillStyle = fire(ctx, pad, 0, pad + 260, 0)
      ctx.fillRect(pad, head.bottom + 46, 180, 14)
      const fd = parseOffer(f.offer)
      if (fd.was) struck(ctx, fd.was, pad, head.bottom + 104, 54, 'rgba(255,255,255,0.45)', ORANGE, 'left')
      const off = text(ctx, fd.now, {
        x: pad,
        y: head.bottom + (fd.was ? 150 : 100),
        maxW: W - pad * 2,
        size: 120,
        maxLines: 2,
        family: FONTS.display,
        weight: 800,
        lineHeight: 0.95,
        color: fire(ctx, pad, 0, W - pad, 0),
      })
      text(ctx, f.subtext, { x: pad, y: off.bottom + 46, maxW: W - pad * 2, size: 36, maxLines: 3, weight: 500, lineHeight: 1.35, color: 'rgba(255,255,255,0.6)' })
    },
  },

  // 9 ────────────────────────────────────────────────────────────────
  {
    id: 'cheese-pull',
    name: 'Cheese Pull Special',
    categories: ['Pizza'],
    defaults: { headline: 'Cheese Pull Special', offer: 'Loaded Chicken Feast  •  S ₹219  |  M ₹299', subtext: 'Extra chicken. Extra cheese. Zero regrets.' },
    stamp: { fg: '#F3E3B5', muted: 'rgba(243,227,181,0.6)', accent: '#D4AF37', line: 'rgba(212,175,55,0.35)' },
    draw(ctx, L, f) {
      const { W, H, cx } = L
      const gold = (y0: number, y1: number) =>
        linear(ctx, 0, y0, 0, y1, [
          [0, '#FBE7A1'],
          [0.45, '#D4AF37'],
          [1, '#9C7A1E'],
        ])
      ctx.fillStyle = '#070707'
      ctx.fillRect(0, 0, W, H)
      glow(ctx, cx, L.top + L.avail * 0.55, 700, 'rgba(212,175,55,0.14)')
      // cheese drip from top edge
      cheeseDrip(ctx, 0, W, 54, 54, linear(ctx, 0, 0, 0, 200, [
        [0, '#FFE08A'],
        [1, '#E0A526'],
      ]))
      // double frame
      ctx.strokeStyle = 'rgba(212,175,55,0.6)'
      ctx.lineWidth = 2
      ctx.strokeRect(40, 150, W - 80, H - 190)
      ctx.strokeStyle = 'rgba(212,175,55,0.25)'
      ctx.strokeRect(54, 164, W - 108, H - 218)

      const ornament = (cy: number) => {
        ctx.fillStyle = 'rgba(212,175,55,0.8)'
        ctx.fillRect(cx - 220, cy, 170, 2)
        ctx.fillRect(cx + 50, cy, 170, 2)
        ctx.save()
        ctx.translate(cx, cy + 1)
        ctx.rotate(Math.PI / 4)
        ctx.fillRect(-10, -10, 20, 20)
        ctx.restore()
      }
      const R = Math.min(250, L.avail * (L.story ? 0.2 : 0.14))
      stack(
        L,
        [
          art(40, 0, (cy) => label(ctx, 'M E Z B A A N   ·   P R I V É', cx, cy, 26, '#D4AF37', { align: 'center', family: FONTS.serif, weight: 600 })),
          T(ctx, f.headline, { x: cx, maxW: W - 220, size: L.story ? 132 : 108, maxLines: 2, align: 'center', family: FONTS.serif, weight: 700, style: 'italic', lineHeight: 1.0, color: gold(L.top, L.top + 300) }, 36),
          art(30, 30, (cy) => ornament(cy)),
          art(R * 2 + 60, 40, (cy) => {
            ctx.save()
            ctx.strokeStyle = 'rgba(212,175,55,0.5)'
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.arc(cx, cy, R + 24, 0, Math.PI * 2)
            ctx.stroke()
            ctx.restore()
            pizza(ctx, cx, cy, R, 19)
            sparkle(ctx, cx + R + 10, cy - R + 10, 22, '#FBE7A1')
            sparkle(ctx, cx - R - 4, cy + R * 0.4, 14, '#FBE7A1')
          }),
          offerItem(ctx, f.offer, { x: cx, maxW: W - 220, size: 50, maxLines: 2, align: 'center', family: FONTS.serif, weight: 600, color: '#F3E3B5', lineHeight: 1.2 }, 50, 'rgba(243,227,181,0.5)', '#D4AF37'),
          T(ctx, f.subtext, { x: cx, maxW: W - 240, size: 38, maxLines: 2, align: 'center', family: FONTS.serif, weight: 400, style: 'italic', color: 'rgba(243,227,181,0.65)' }, 22),
        ],
        L.top + 30,
      )
    },
  },

  // 10 ───────────────────────────────────────────────────────────────
  {
    id: 'combo-masti',
    name: 'Combo Masti ₹349',
    categories: ['Combos', 'Pizza', 'Offers'],
    defaults: { headline: 'Combo Masti', offer: '₹349', subtext: 'Chicken Loaded Feast Pizza + Fries + Drink' },
    stamp: { fg: '#FFFFFF', muted: 'rgba(255,255,255,0.65)', accent: '#FFC400', line: 'transparent', panel: 'rgba(10,10,11,0.94)' },
    draw(ctx, L, f) {
      const { W, H, cx } = L
      ctx.fillStyle = '#FFC400'
      ctx.fillRect(0, 0, W, H)
      // sunburst rays
      const oy = L.top + L.avail * 0.55
      ctx.save()
      ctx.translate(cx, oy)
      ctx.fillStyle = 'rgba(255,46,0,0.9)'
      for (let i = 0; i < 18; i++) {
        ctx.rotate((Math.PI * 2) / 18)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(-90, -H * 1.2)
        ctx.lineTo(90, -H * 1.2)
        ctx.closePath()
        ctx.fill()
      }
      ctx.restore()
      glow(ctx, cx, oy, 520, 'rgba(255,230,120,0.9)')

      const headY = L.top + 10
      const head = text(ctx, f.headline, {
        x: cx,
        y: headY + 70,
        maxW: W - 120,
        size: 210,
        maxLines: 2,
        align: 'center',
        family: FONTS.display,
        weight: 900,
        upper: true,
        lineHeight: 0.9,
        color: '#0A0A0B',
        stroke: { color: '#FFFFFF', width: 22 },
      })
      pill(ctx, 'MEZBAAN', cx, headY + 26, 30, '#0A0A0B', '#FFC400', { spacing: 10, weight: 900, padX: 30 })

      // food group
      const s = Math.min(560, (L.bottom - head.bottom) * 0.62)
      const fy = head.bottom + 40 + s * 0.5
      pizza(ctx, cx - s * 0.14, fy, s * 0.42, 23)
      fries(ctx, cx + s * 0.44, fy + s * 0.02, s * 0.5, '#E11D2E')
      drink(ctx, cx - s * 0.66, fy + s * 0.02, s * 0.42, '#0A0A0B')

      // price burst
      const { was, now } = parseOffer(f.offer)
      const bx = W - 190
      const bcy = Math.max(fy - s * 0.2, head.bottom + 160)
      ctx.save()
      ctx.translate(bx, bcy)
      ctx.rotate(0.15)
      burst(ctx, 0, 0, 135, 116, 20)
      ctx.fillStyle = RED
      ctx.shadowColor = 'rgba(0,0,0,0.35)'
      ctx.shadowBlur = 20
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.lineWidth = 6
      ctx.strokeStyle = '#FFFFFF'
      ctx.stroke()
      if (was) struck(ctx, was, 0, -54, 38, 'rgba(255,255,255,0.8)', '#FFC400')
      text(ctx, now, { x: 0, y: was ? -26 : -50, maxW: 200, size: 96, maxLines: 1, align: 'center', family: FONTS.display, weight: 900, color: '#FFFFFF' })
      label(ctx, 'ONLY', 0, was ? 90 : 70, 26, '#FFC400', { align: 'center', weight: 900, spacing: 6 })
      ctx.restore()

      // subtext strip
      if (!f.subtext.trim()) return
      const sy = fy + s * 0.5 + 34
      ctx.font = font(40, 800)
      const m = text(ctx, f.subtext, { x: cx, y: 0, maxW: W - 220, size: 40, maxLines: 2, align: 'center', weight: 800, dry: true })
      const sh = m.height + 56
      ctx.save()
      ctx.translate(cx, sy + sh / 2)
      ctx.rotate(-0.025)
      rr(ctx, -(W - 160) / 2, -sh / 2, W - 160, sh, 18)
      ctx.fillStyle = '#0A0A0B'
      ctx.fill()
      text(ctx, f.subtext, { x: 0, y: -m.height / 2, maxW: W - 220, size: 40, maxLines: 2, align: 'center', weight: 800, color: '#FFFFFF' })
      ctx.restore()
    },
  },
]
