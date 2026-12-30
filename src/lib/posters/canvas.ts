// Low-level Canvas 2D helpers shared by all poster templates. No dependencies, works offline.

export type Ctx = CanvasRenderingContext2D

// System font stacks only (no network). Android has Roboto / Roboto Condensed / Noto Serif built in.
export const FONTS = {
  sans: '"Inter", "Roboto", "Noto Sans", "Helvetica Neue", Arial, sans-serif',
  display: '"Roboto Condensed", "sans-serif-condensed", "Arial Narrow", "Noto Sans", sans-serif',
  serif: '"Playfair Display", "Noto Serif", Georgia, "Times New Roman", serif',
  mono: '"Roboto Mono", "Noto Sans Mono", ui-monospace, monospace',
}

export function font(size: number, weight = 800, family = FONTS.sans, style = '') {
  return `${style} ${weight} ${Math.round(size)}px ${family}`.trim()
}

/** Deterministic RNG so the preview and the exported PNG are identical. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const k = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + k, y)
  ctx.arcTo(x + w, y, x + w, y + h, k)
  ctx.arcTo(x + w, y + h, x, y + h, k)
  ctx.arcTo(x, y + h, x, y, k)
  ctx.arcTo(x, y, x + w, y, k)
  ctx.closePath()
}

export function glow(ctx: Ctx, x: number, y: number, r: number, color: string, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
  ctx.restore()
}

export function linear(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1)
  for (const [o, c] of stops) g.addColorStop(o, c)
  return g
}

/** Fine film grain for a premium print feel. */
export function grain(ctx: Ctx, w: number, h: number, alpha = 0.05, seed = 7) {
  const r = rng(seed)
  ctx.save()
  const n = Math.round((w * h) / 380)
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = alpha * (0.4 + r() * 0.6)
    ctx.fillStyle = r() > 0.5 ? '#fff' : '#000'
    ctx.fillRect(r() * w, r() * h, 1.6, 1.6)
  }
  ctx.restore()
}

export function sparkle(ctx: Ctx, x: number, y: number, r: number, color: string) {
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

export function burst(ctx: Ctx, cx: number, cy: number, ro: number, ri: number, points: number, rot = 0) {
  ctx.beginPath()
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? ri : ro
    const a = rot + (Math.PI * i) / points
    const px = cx + Math.cos(a) * r
    const py = cy + Math.sin(a) * r
    if (i) ctx.lineTo(px, py)
    else ctx.moveTo(px, py)
  }
  ctx.closePath()
}

// ---------- Text ----------

export interface TextOpts {
  x: number
  y: number // top of the text block
  maxW: number
  size: number
  minSize?: number
  maxLines?: number
  weight?: number
  family?: string
  style?: string
  color?: string | CanvasGradient | null
  stroke?: { color: string; width: number }
  align?: 'left' | 'center' | 'right'
  lineHeight?: number // multiplier
  upper?: boolean
  spacing?: number // letter spacing px
  shadow?: { color: string; blur: number }
  dry?: boolean // measure only
}

export interface TextResult {
  height: number
  size: number
  lines: string[]
  width: number
  bottom: number
}

function wrap(ctx: Ctx, text: string, maxW: number): string[] {
  const out: string[] = []
  for (const para of text.split('\n')) {
    const words = para.split(/\s+/).filter(Boolean)
    let line = ''
    for (const w of words) {
      const t = line ? `${line} ${w}` : w
      if (!line || ctx.measureText(t).width <= maxW) line = t
      else {
        out.push(line)
        line = w
      }
    }
    if (line) out.push(line)
  }
  return out.length ? out : ['']
}

function setSpacing(ctx: Ctx, px: number) {
  if ('letterSpacing' in ctx) (ctx as Ctx & { letterSpacing: string }).letterSpacing = `${px}px`
}

/** Wraps and auto-shrinks text to fit maxW × maxLines, then draws it. */
export function text(ctx: Ctx, raw: string, o: TextOpts): TextResult {
  const str = (o.upper ? raw.toUpperCase() : raw).trim()
  const maxLines = o.maxLines ?? 3
  const min = o.minSize ?? Math.round(o.size * 0.5)
  const lh = o.lineHeight ?? 1.05
  const family = o.family ?? FONTS.sans
  const weight = o.weight ?? 800

  ctx.save()
  let size = o.size
  let lines: string[] = []
  let width = 0
  for (;;) {
    ctx.font = font(size, weight, family, o.style)
    setSpacing(ctx, (o.spacing ?? 0) * (size / o.size))
    lines = wrap(ctx, str, o.maxW)
    width = Math.max(...lines.map((l) => ctx.measureText(l).width))
    if ((lines.length <= maxLines && width <= o.maxW) || size <= min) break
    size = Math.max(min, size - 2)
  }
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines)
    let last = lines[maxLines - 1]
    while (last.length > 1 && ctx.measureText(`${last}…`).width > o.maxW) last = last.slice(0, -1)
    lines[maxLines - 1] = `${last}…`
  }
  // Single very long word still too wide at min size: squeeze horizontally.
  const squeeze = width > o.maxW ? o.maxW / width : 1

  const height = lines.length ? size * (0.78 + (lines.length - 1) * lh) : 0
  if (!o.dry && str) {
    ctx.textBaseline = 'alphabetic'
    ctx.textAlign = 'left'
    if (o.shadow) {
      ctx.shadowColor = o.shadow.color
      ctx.shadowBlur = o.shadow.blur
    }
    lines.forEach((line, i) => {
      const lw = ctx.measureText(line).width * squeeze
      const align = o.align ?? 'left'
      const lx = align === 'center' ? o.x - lw / 2 : align === 'right' ? o.x - lw : o.x
      const ly = o.y + size * 0.78 + i * size * lh
      ctx.save()
      ctx.translate(lx, ly)
      if (squeeze < 1) ctx.scale(squeeze, 1)
      if (o.stroke) {
        ctx.lineJoin = 'round'
        ctx.strokeStyle = o.stroke.color
        ctx.lineWidth = o.stroke.width
        ctx.strokeText(line, 0, 0)
      }
      if (o.color !== null) {
        ctx.fillStyle = o.color ?? '#fff'
        ctx.fillText(line, 0, 0)
      }
      ctx.restore()
    })
  }
  ctx.restore()
  return { height, size, lines, width: width * squeeze, bottom: o.y + height }
}

/** Single-line label, returns its width. */
export function label(
  ctx: Ctx,
  str: string,
  x: number,
  y: number,
  size: number,
  color: string,
  opts: { weight?: number; family?: string; spacing?: number; align?: CanvasTextAlign; upper?: boolean } = {},
) {
  ctx.save()
  ctx.font = font(size, opts.weight ?? 700, opts.family ?? FONTS.sans)
  setSpacing(ctx, opts.spacing ?? 0)
  ctx.fillStyle = color
  ctx.textAlign = opts.align ?? 'left'
  ctx.textBaseline = 'middle'
  const s = opts.upper ? str.toUpperCase() : str
  ctx.fillText(s, x, y)
  const w = ctx.measureText(s).width
  ctx.restore()
  return w
}

/** Pill/badge with centred text. Returns its width. */
export function pill(
  ctx: Ctx,
  str: string,
  cx: number,
  cy: number,
  size: number,
  fill: string | CanvasGradient,
  color: string,
  opts: { padX?: number; padY?: number; weight?: number; family?: string; spacing?: number; stroke?: string; align?: 'center' | 'left' } = {},
) {
  ctx.save()
  ctx.font = font(size, opts.weight ?? 800, opts.family ?? FONTS.sans)
  setSpacing(ctx, opts.spacing ?? 0)
  const tw = ctx.measureText(str).width
  const padX = opts.padX ?? size * 0.9
  const padY = opts.padY ?? size * 0.55
  const w = tw + padX * 2
  const h = size + padY * 2
  const x = opts.align === 'left' ? cx : cx - w / 2
  rr(ctx, x, cy - h / 2, w, h, h / 2)
  ctx.fillStyle = fill
  ctx.fill()
  if (opts.stroke) {
    ctx.strokeStyle = opts.stroke
    ctx.lineWidth = 2
    ctx.stroke()
  }
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(str, x + w / 2, cy + size * 0.04)
  ctx.restore()
  return w
}

/** "~₹50~ FREE" → { was: "₹50", now: "FREE" }. Same strikethrough syntax as WhatsApp. */
export function parseOffer(offer: string): { was: string | null; now: string } {
  const m = offer.match(/~([^~]+)~\s*(.*)$/s)
  if (m) return { was: m[1].trim(), now: (m[2] || offer.replace(/~[^~]+~/, '')).trim() }
  return { was: null, now: offer.trim() }
}

/** Draws a struck-through "old price", centred or left-aligned. Returns width. */
export function struck(
  ctx: Ctx,
  str: string,
  x: number,
  cy: number,
  size: number,
  color: string,
  slash: string,
  align: 'left' | 'center' | 'right' = 'center',
) {
  ctx.save()
  ctx.font = font(size, 700, FONTS.sans)
  const w = ctx.measureText(str).width
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x
  ctx.fillStyle = color
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.fillText(str, x0, cy)
  ctx.strokeStyle = slash
  ctx.lineWidth = Math.max(3, size * 0.09)
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x0 - size * 0.12, cy + size * 0.22)
  ctx.lineTo(x0 + w + size * 0.12, cy - size * 0.22)
  ctx.stroke()
  ctx.restore()
  return w
}

export interface InlineOfferOpts {
  color: string | CanvasGradient
  wasColor: string
  slash: string
  weight?: number
  family?: string
  upper?: boolean
  maxW?: number
}

/** "~₹50~ FREE" drawn on one line: struck old price, then the new one. Left-aligned at x. */
export function inlineOffer(ctx: Ctx, offer: string, x: number, cy: number, size: number, o: InlineOfferOpts, dry = false) {
  const { was, now } = parseOffer(offer)
  const nowStr = o.upper ? now.toUpperCase() : now
  ctx.save()
  ctx.font = font(size * 0.78, 700, FONTS.sans)
  const ww = was ? ctx.measureText(was).width + size * 0.5 : 0
  ctx.font = font(size, o.weight ?? 800, o.family ?? FONTS.sans)
  let nw = ctx.measureText(nowStr).width
  const total = ww + nw
  const k = o.maxW && total > o.maxW ? o.maxW / total : 1
  if (!dry) {
    ctx.translate(x, cy)
    ctx.scale(k, 1)
    if (was) struck(ctx, was, 0, 0, size * 0.78, o.wasColor, o.slash, 'left')
    ctx.font = font(size, o.weight ?? 800, o.family ?? FONTS.sans)
    ctx.fillStyle = o.color
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'
    ctx.fillText(nowStr, ww, size * 0.04)
  }
  nw = total * k
  ctx.restore()
  return nw
}

/** Pill containing an offer, with optional struck old price. Centred on cx. */
export function offerPill(
  ctx: Ctx,
  offer: string,
  cx: number,
  cy: number,
  size: number,
  fill: string | CanvasGradient,
  o: InlineOfferOpts & { stroke?: string; padX?: number },
) {
  const padX = o.padX ?? size * 0.9
  const maxW = o.maxW ? o.maxW - padX * 2 : undefined
  const tw = inlineOffer(ctx, offer, 0, 0, size, { ...o, maxW }, true)
  const w = tw + padX * 2
  const h = size * 2.1
  ctx.save()
  rr(ctx, cx - w / 2, cy - h / 2, w, h, h / 2)
  ctx.fillStyle = fill
  ctx.fill()
  if (o.stroke) {
    ctx.strokeStyle = o.stroke
    ctx.lineWidth = 2
    ctx.stroke()
  }
  ctx.restore()
  inlineOffer(ctx, offer, cx - tw / 2, cy, size, { ...o, maxW })
  return w
}
