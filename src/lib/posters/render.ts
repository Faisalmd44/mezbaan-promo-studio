import { BRAND } from '../brand'
import { FONTS, font, grain, rr, type Ctx } from './canvas'
import { chatBubble } from './art'
import { SIZES, type Layout, type PosterFields, type PosterTemplate, type Ratio, type StampTheme } from './types'

export function layoutFor(ratio: Ratio): Layout {
  const { w: W, h: H } = SIZES[ratio]
  const story = ratio === 'story'
  const pad = 80
  // Stories: keep text out of the top ~220px (profile bar) and bottom ~250px (reply box).
  const stampBottom = story ? H - 250 : H - 64
  const stampTop = stampBottom - 132
  const top = story ? 230 : 84
  const bottom = stampTop - 36
  return { W, H, story, pad, cx: W / 2, top, bottom, avail: bottom - top, stampTop, stampBottom }
}

const FLAME = 'M32 8c4 10 14 14 14 28a14 14 0 0 1-28 0c0-8 4-12 7-16 1 5 3 7 5 8-1-8 0-14 2-20z'

/** Restaurant wordmark (text-based so it stays crisp at any size). */
export function wordmark(
  ctx: Ctx,
  x: number,
  cy: number,
  size: number,
  color: string,
  accent: string | CanvasGradient,
  align: 'left' | 'center' = 'center',
  family = FONTS.sans,
) {
  ctx.save()
  ctx.font = font(size, 900, family)
  if ('letterSpacing' in ctx) (ctx as Ctx & { letterSpacing: string }).letterSpacing = `${size * 0.22}px`
  const word = 'MEZBAAN'
  const tw = ctx.measureText(word).width - size * 0.22
  const fs = size * 1.15 // flame size
  const gap = size * 0.4
  const total = fs * 0.62 + gap + tw
  const x0 = align === 'center' ? x - total / 2 : x
  // flame
  ctx.save()
  ctx.translate(x0 - fs * 0.22, cy - fs * 0.56)
  ctx.scale(fs / 64, fs / 64)
  ctx.fillStyle = accent
  ctx.fill(new Path2D(FLAME))
  ctx.restore()
  ctx.fillStyle = color
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.fillText(word, x0 + fs * 0.62 + gap, cy + size * 0.04)
  ctx.restore()
  return total
}

/** Always-on branding: @handle, WhatsApp, timings, website. */
function stamp(ctx: Ctx, L: Layout, t: StampTheme) {
  const { W, pad, stampTop, stampBottom } = L
  ctx.save()
  if (t.panel) {
    rr(ctx, pad - 24, stampTop - 8, W - (pad - 24) * 2, stampBottom - stampTop + 16, 36)
    ctx.fillStyle = t.panel
    ctx.fill()
  } else {
    ctx.fillStyle = t.line
    ctx.fillRect(pad, stampTop, W - pad * 2, 2)
  }

  const row1 = stampTop + 48
  const row2 = stampTop + 104

  // Row 1: WhatsApp number (the conversion line), centred
  ctx.font = font(40, 800)
  const num = `WhatsApp ${BRAND.whatsapp}`
  const nw = ctx.measureText(num).width
  const icon = 40
  const gx = W / 2 - (nw + icon + 16) / 2
  chatBubble(ctx, gx + icon / 2, row1, icon / 2, t.accent, t.panel ?? '#0A0A0B')
  ctx.fillStyle = t.fg
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.fillText(num, gx + icon + 16, row1 + 2)

  // Row 2: handle · hours · website
  ctx.font = font(27, 600)
  ctx.fillStyle = t.muted
  ctx.textAlign = 'center'
  const hours = BRAND.hours.split(' (')[0]
  const line = `${BRAND.instagram}   •   ${hours}   •   ${BRAND.website}`
  const lw = ctx.measureText(line).width
  const max = W - pad * 2
  if (lw > max) {
    ctx.save()
    ctx.translate(W / 2, row2)
    ctx.scale(max / lw, 1)
    ctx.fillText(line, 0, 0)
    ctx.restore()
  } else ctx.fillText(line, W / 2, row2)
  ctx.restore()
}

export function renderPoster(
  canvas: HTMLCanvasElement,
  tpl: PosterTemplate,
  fields: PosterFields,
  ratio: Ratio,
  scale = 1,
) {
  const L = layoutFor(ratio)
  canvas.width = Math.round(L.W * scale)
  canvas.height = Math.round(L.H * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.clearRect(0, 0, L.W, L.H)
  ctx.save()
  tpl.draw(ctx, L, fields)
  ctx.restore()
  stamp(ctx, L, tpl.stamp)
  if (scale >= 0.5) grain(ctx, L.W, L.H, 0.035)
}
