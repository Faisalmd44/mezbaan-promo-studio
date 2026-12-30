// Mezbaan Promo Studio launcher mark: neon ember ring with shutter blades and a burger.
// Drawn with Canvas 2D so every density is rendered crisp from the same source.
import { burger } from '../../src/lib/posters/art'

type Ctx = CanvasRenderingContext2D

export const BG = '#121212'
const EMBER = ['#FFC46B', '#FF8A2A', '#FF5A1F', '#FF2E00']

function ring(ctx: Ctx, R: number, mono: boolean) {
  const g = ctx.createLinearGradient(-R, -R, R, R)
  EMBER.forEach((c, i) => g.addColorStop(i / (EMBER.length - 1), c))
  const stroke = mono ? '#fff' : g
  const w = R * 0.085

  ctx.save()
  ctx.lineCap = 'round'
  ctx.strokeStyle = stroke
  if (!mono) {
    ctx.shadowColor = 'rgba(255,90,31,0.9)'
    ctx.shadowBlur = R * 0.22
  }
  // outer ring
  ctx.lineWidth = w
  ctx.beginPath()
  ctx.arc(0, 0, R, 0, Math.PI * 2)
  ctx.stroke()

  // shutter blades: chords from the inner rim, tangent to a smaller circle
  const r1 = R
  const r0 = R * 0.62
  const turn = Math.acos(r0 / r1)
  ctx.lineWidth = w * 0.62
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2
    const b = a + turn
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1)
    ctx.lineTo(Math.cos(b) * r0, Math.sin(b) * r0)
    ctx.stroke()
  }
  ctx.restore()
}

function sparkle(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.save()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(x, y - r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.quadraticCurveTo(x, y, x, y + r)
  ctx.quadraticCurveTo(x, y, x - r, y)
  ctx.quadraticCurveTo(x, y, x, y - r)
  ctx.fill()
  ctx.restore()
}

/** Draws the mark centred at (cx, cy). R = ring radius; total footprint incl. glow ≈ 1.15 R. */
export function drawMark(ctx: Ctx, cx: number, cy: number, R: number, mono = false) {
  ctx.save()
  ctx.translate(cx, cy)

  if (!mono) {
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.15)
    glow.addColorStop(0, 'rgba(255,90,31,0.22)')
    glow.addColorStop(0.7, 'rgba(255,90,31,0.06)')
    glow.addColorStop(1, 'rgba(255,90,31,0)')
    ctx.fillStyle = glow
    ctx.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4)
  }

  ring(ctx, R, mono)

  // dark disc so the burger reads cleanly over the blades
  ctx.beginPath()
  ctx.arc(0, 0, R * 0.6, 0, Math.PI * 2)
  if (mono) {
    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fill()
    ctx.restore()
  } else {
    ctx.fillStyle = BG
    ctx.fill()
  }

  // burger (art.burger draws ~100u wide, centred; nudge up to optical centre)
  const s = R * 1.08
  if (mono) {
    // draw into an offscreen canvas, then flatten to white silhouette with layer gaps
    const size = Math.ceil(s * 1.3)
    const off = document.createElement('canvas')
    off.width = off.height = size
    const o = off.getContext('2d')!
    burger(o, size / 2, size / 2, s, 3)
    o.globalCompositeOperation = 'source-in'
    o.fillStyle = '#fff'
    o.fillRect(0, 0, size, size)
    o.globalCompositeOperation = 'destination-out'
    const u = s / 100
    o.fillRect(0, size / 2 + 2.5 * u, size, 2 * u) // bun / filling gap
    o.fillRect(0, size / 2 + 12 * u, size, 1.6 * u) // cheese / patty gap
    o.fillRect(0, size / 2 + 29 * u, size, 1.6 * u) // patty / bun gap
    ctx.drawImage(off, -size / 2, -size / 2 - R * 0.04)
  } else {
    burger(ctx, 0, -R * 0.04, s, 3)
  }

  if (!mono) {
    sparkle(ctx, R * 0.86, -R * 0.86, R * 0.1, '#FFC46B')
    sparkle(ctx, R * 1.0, -R * 0.62, R * 0.055, '#FF8A2A')
    sparkle(ctx, -R * 0.9, R * 0.8, R * 0.07, '#FFC46B')
  }
  ctx.restore()
}

export type IconKind = 'legacy' | 'round' | 'foreground' | 'monochrome' | 'logo'

/** Renders one icon at `px` pixels. Geometry follows Android adaptive-icon specs. */
export function renderIcon(kind: IconKind, px: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = c.height = px
  const ctx = c.getContext('2d')!
  const half = px / 2

  if (kind === 'foreground' || kind === 'monochrome') {
    // 108dp canvas; launcher masks may clip anything outside the central 66dp circle.
    // Ring radius 25dp → footprint (ring + stroke + glow) ≈ 29dp radius, inside the 33dp safe radius.
    drawMark(ctx, half, half, px * (25 / 108), kind === 'monochrome')
    return c
  }

  // Legacy (pre-Android 8) and web logo: full-bleed tile.
  const bg = ctx.createRadialGradient(half, half * 0.9, 0, half, half, px * 0.75)
  bg.addColorStop(0, '#1E1A19')
  bg.addColorStop(1, BG)
  ctx.fillStyle = bg
  ctx.beginPath()
  if (kind === 'round') ctx.arc(half, half, half, 0, Math.PI * 2)
  else {
    const r = px * (kind === 'logo' ? 0.22 : 0.18)
    ctx.roundRect(0, 0, px, px, r)
  }
  ctx.fill()
  ctx.save()
  ctx.clip()
  drawMark(ctx, half, half, px * (kind === 'round' ? 0.33 : 0.35))
  ctx.restore()
  return c
}
