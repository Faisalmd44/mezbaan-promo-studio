// Vector food illustrations drawn with Canvas 2D. Each is centred on (cx, cy) and scaled by `s` (≈ width in px).
import { type Ctx, glow, linear, rng, rr } from './canvas'

export function shadow(ctx: Ctx, cx: number, cy: number, w: number, alpha = 0.45) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = '#000'
  ctx.filter = 'blur(14px)'
  ctx.beginPath()
  ctx.ellipse(cx, cy, w / 2, w / 12, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

export function burger(ctx: Ctx, cx: number, cy: number, s: number, seed = 3) {
  const u = s / 100
  const r = rng(seed)
  ctx.save()
  ctx.translate(cx, cy - 2 * u)
  shadow(ctx, 0, 50 * u, 96 * u)

  // bottom bun
  rr(ctx, -46 * u, 30 * u, 92 * u, 16 * u, 8 * u)
  ctx.fillStyle = linear(ctx, 0, 30 * u, 0, 46 * u, [
    [0, '#E89A45'],
    [1, '#A9561A'],
  ])
  ctx.fill()

  // patty
  rr(ctx, -50 * u, 14 * u, 100 * u, 19 * u, 9 * u)
  ctx.fillStyle = linear(ctx, 0, 14 * u, 0, 33 * u, [
    [0, '#6B3518'],
    [0.5, '#4A220E'],
    [1, '#2E1407'],
  ])
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,190,120,0.18)'
  ctx.lineWidth = 1.4 * u
  for (let i = 0; i < 7; i++) {
    ctx.beginPath()
    const x = -40 * u + i * 13 * u + r() * 3 * u
    ctx.moveTo(x, 19 * u)
    ctx.lineTo(x + 6 * u, 27 * u)
    ctx.stroke()
  }

  // cheese with drips
  ctx.beginPath()
  ctx.moveTo(-50 * u, 10 * u)
  ctx.lineTo(50 * u, 10 * u)
  ctx.lineTo(48 * u, 17 * u)
  const drips = [38, 24, 10, -6, -20, -36]
  for (const d of drips) {
    const len = (7 + r() * 11) * u
    ctx.lineTo((d + 5) * u, 17 * u)
    ctx.quadraticCurveTo((d + 4) * u, 17 * u + len, d * u, 17 * u + len)
    ctx.quadraticCurveTo((d - 4) * u, 17 * u + len, (d - 5) * u, 17 * u)
  }
  ctx.lineTo(-48 * u, 17 * u)
  ctx.closePath()
  ctx.fillStyle = linear(ctx, 0, 10 * u, 0, 30 * u, [
    [0, '#FFD54A'],
    [1, '#F5A300'],
  ])
  ctx.fill()

  // tomato
  rr(ctx, -46 * u, 5 * u, 92 * u, 7 * u, 3.5 * u)
  ctx.fillStyle = '#E2322A'
  ctx.fill()

  // lettuce (wavy)
  ctx.beginPath()
  ctx.moveTo(-52 * u, 4 * u)
  for (let x = -52; x <= 52; x += 8) {
    ctx.quadraticCurveTo((x + 4) * u, (r() > 0.5 ? 11 : 9) * u, (x + 8) * u, 4 * u)
  }
  ctx.lineTo(52 * u, 0)
  ctx.lineTo(-52 * u, 0)
  ctx.closePath()
  ctx.fillStyle = '#5DBB3F'
  ctx.fill()

  // top bun dome
  ctx.beginPath()
  ctx.moveTo(-50 * u, 3 * u)
  ctx.bezierCurveTo(-52 * u, -44 * u, 52 * u, -44 * u, 50 * u, 3 * u)
  ctx.quadraticCurveTo(0, 7 * u, -50 * u, 3 * u)
  ctx.closePath()
  ctx.fillStyle = linear(ctx, -20 * u, -34 * u, 10 * u, 4 * u, [
    [0, '#FFC36B'],
    [0.45, '#F0973A'],
    [1, '#B8611D'],
  ])
  ctx.fill()
  // highlight
  ctx.save()
  ctx.globalAlpha = 0.35
  ctx.beginPath()
  ctx.ellipse(-16 * u, -20 * u, 18 * u, 7 * u, -0.35, 0, Math.PI * 2)
  ctx.fillStyle = '#FFF1D6'
  ctx.fill()
  ctx.restore()
  // sesame
  ctx.fillStyle = '#FFF4DC'
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI
    const rad = 10 + r() * 30
    const x = Math.cos(a) * rad * 1.1 * u
    const y = (-Math.sin(a) * rad * 0.72 - 6) * u
    ctx.beginPath()
    ctx.ellipse(x, y, 2.4 * u, 1.3 * u, r() * Math.PI, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

export function pizza(ctx: Ctx, cx: number, cy: number, radius: number, seed = 11) {
  const R = radius
  const r = rng(seed)
  ctx.save()
  ctx.translate(cx, cy)
  shadow(ctx, 0, R * 0.92, R * 1.9, 0.35)

  // crust
  ctx.beginPath()
  ctx.arc(0, 0, R, 0, Math.PI * 2)
  const crust = ctx.createRadialGradient(0, 0, R * 0.8, 0, 0, R)
  crust.addColorStop(0, '#F2B563')
  crust.addColorStop(0.7, '#D9862F')
  crust.addColorStop(1, '#9C5418')
  ctx.fillStyle = crust
  ctx.fill()

  // sauce
  ctx.beginPath()
  ctx.arc(0, 0, R * 0.86, 0, Math.PI * 2)
  ctx.fillStyle = '#B92D16'
  ctx.fill()

  // melted cheese, irregular
  ctx.beginPath()
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2
    const rad = R * (0.76 + r() * 0.07)
    const x = Math.cos(a) * rad
    const y = Math.sin(a) * rad
    if (i) ctx.lineTo(x, y)
    else ctx.moveTo(x, y)
  }
  ctx.closePath()
  const cheese = ctx.createRadialGradient(-R * 0.2, -R * 0.2, 0, 0, 0, R * 0.85)
  cheese.addColorStop(0, '#FFE7A1')
  cheese.addColorStop(0.6, '#FBC94C')
  cheese.addColorStop(1, '#E9A22B')
  ctx.fillStyle = cheese
  ctx.fill()

  // browned cheese spots
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2
    const d = r() * R * 0.7
    ctx.globalAlpha = 0.25
    ctx.fillStyle = '#B86B16'
    ctx.beginPath()
    ctx.arc(Math.cos(a) * d, Math.sin(a) * d, R * (0.015 + r() * 0.03), 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1

  // toppings
  const place = (n: number, fn: (x: number, y: number) => void) => {
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2
      const d = Math.sqrt(r()) * R * 0.66
      fn(Math.cos(a) * d, Math.sin(a) * d)
    }
  }
  place(9, (x, y) => {
    // chicken / tikka pieces
    rr(ctx, x - R * 0.06, y - R * 0.045, R * 0.12, R * 0.09, R * 0.03)
    ctx.fillStyle = '#C0581E'
    ctx.fill()
    ctx.fillStyle = 'rgba(80,30,5,0.5)'
    ctx.fillRect(x - R * 0.04, y - R * 0.01, R * 0.08, R * 0.015)
  })
  place(12, (x, y) => {
    // capsicum
    ctx.strokeStyle = '#2F9E44'
    ctx.lineWidth = R * 0.022
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(x, y, R * 0.045, r() * 6, r() * 6 + 2.4)
    ctx.stroke()
  })
  place(10, (x, y) => {
    // olives
    ctx.strokeStyle = '#1B1B1B'
    ctx.lineWidth = R * 0.02
    ctx.beginPath()
    ctx.arc(x, y, R * 0.028, 0, Math.PI * 2)
    ctx.stroke()
  })
  place(8, (x, y) => {
    // onion
    ctx.strokeStyle = 'rgba(190,120,200,0.85)'
    ctx.lineWidth = R * 0.012
    ctx.beginPath()
    ctx.arc(x, y, R * 0.05, r() * 6, r() * 6 + 2)
    ctx.stroke()
  })

  // slice cuts
  ctx.strokeStyle = 'rgba(90,40,10,0.35)'
  ctx.lineWidth = R * 0.012
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4 + 0.2
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * R * 0.98, Math.sin(a) * R * 0.98)
    ctx.lineTo(-Math.cos(a) * R * 0.98, -Math.sin(a) * R * 0.98)
    ctx.stroke()
  }
  ctx.restore()
}

export function fries(ctx: Ctx, cx: number, cy: number, s: number, carton = '#E11D2E', seed = 5) {
  const u = s / 100
  const r = rng(seed)
  ctx.save()
  ctx.translate(cx, cy)
  shadow(ctx, 0, 52 * u, 70 * u)
  // sticks
  for (let i = 0; i < 13; i++) {
    const x = -30 * u + i * 5 * u + (r() - 0.5) * 3 * u
    const h = (38 + r() * 26) * u
    const tilt = (r() - 0.5) * 0.28
    ctx.save()
    ctx.translate(x, 0)
    ctx.rotate(tilt)
    rr(ctx, -3.6 * u, -h, 7.2 * u, h + 20 * u, 2 * u)
    ctx.fillStyle = linear(ctx, -4 * u, 0, 4 * u, 0, [
      [0, '#F7B733'],
      [0.5, '#FFD86B'],
      [1, '#E39A1C'],
    ])
    ctx.fill()
    ctx.restore()
  }
  // carton
  ctx.beginPath()
  ctx.moveTo(-36 * u, -6 * u)
  ctx.quadraticCurveTo(0, 6 * u, 36 * u, -6 * u)
  ctx.lineTo(26 * u, 50 * u)
  ctx.lineTo(-26 * u, 50 * u)
  ctx.closePath()
  ctx.fillStyle = linear(ctx, -36 * u, 0, 36 * u, 0, [
    [0, carton],
    [0.55, carton],
    [1, 'rgba(0,0,0,0.0)'],
  ])
  ctx.fill()
  ctx.fillStyle = 'rgba(0,0,0,0.25)'
  ctx.fill()
  ctx.fillStyle = carton
  ctx.globalAlpha = 0.9
  ctx.fill()
  ctx.globalAlpha = 1
  // carton stripe
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'
  ctx.lineWidth = 2.4 * u
  ctx.beginPath()
  ctx.moveTo(-31 * u, 14 * u)
  ctx.quadraticCurveTo(0, 22 * u, 31 * u, 14 * u)
  ctx.stroke()
  ctx.restore()
}

export function drink(ctx: Ctx, cx: number, cy: number, s: number, cup = '#FF5500') {
  const u = s / 100
  ctx.save()
  ctx.translate(cx, cy)
  shadow(ctx, 0, 56 * u, 50 * u)
  // straw
  ctx.save()
  ctx.rotate(0.18)
  rr(ctx, 2 * u, -78 * u, 6 * u, 50 * u, 3 * u)
  ctx.fillStyle = '#F4F4F5'
  ctx.fill()
  ctx.restore()
  // lid
  rr(ctx, -27 * u, -36 * u, 54 * u, 10 * u, 5 * u)
  ctx.fillStyle = '#E4E4E7'
  ctx.fill()
  // cup
  ctx.beginPath()
  ctx.moveTo(-24 * u, -27 * u)
  ctx.lineTo(24 * u, -27 * u)
  ctx.lineTo(17 * u, 55 * u)
  ctx.lineTo(-17 * u, 55 * u)
  ctx.closePath()
  ctx.fillStyle = cup
  ctx.fill()
  ctx.fillStyle = linear(ctx, -24 * u, 0, 24 * u, 0, [
    [0, 'rgba(255,255,255,0.25)'],
    [0.35, 'rgba(255,255,255,0)'],
    [1, 'rgba(0,0,0,0.3)'],
  ])
  ctx.fill()
  // band
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.beginPath()
  ctx.moveTo(-21.5 * u, 2 * u)
  ctx.lineTo(21.5 * u, 2 * u)
  ctx.lineTo(20.3 * u, 14 * u)
  ctx.lineTo(-20.3 * u, 14 * u)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export function clock(ctx: Ctx, cx: number, cy: number, r: number, color: string, hour = 2, minute = 0) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.shadowColor = color
  ctx.shadowBlur = r * 0.35
  ctx.strokeStyle = color
  ctx.lineWidth = r * 0.07
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.stroke()
  ctx.lineWidth = r * 0.035
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const inner = i % 3 === 0 ? 0.74 : 0.82
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * r * inner, Math.sin(a) * r * inner)
    ctx.lineTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88)
    ctx.stroke()
  }
  ctx.lineCap = 'round'
  const ha = ((hour % 12) / 12 + minute / 720) * Math.PI * 2 - Math.PI / 2
  const ma = (minute / 60) * Math.PI * 2 - Math.PI / 2
  ctx.lineWidth = r * 0.08
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(Math.cos(ha) * r * 0.45, Math.sin(ha) * r * 0.45)
  ctx.stroke()
  ctx.lineWidth = r * 0.05
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(Math.cos(ma) * r * 0.68, Math.sin(ma) * r * 0.68)
  ctx.stroke()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.07, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

export function steam(ctx: Ctx, x: number, y: number, h: number, color = 'rgba(255,255,255,0.5)', count = 3) {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineWidth = h * 0.06
  for (let i = 0; i < count; i++) {
    const ox = x + (i - (count - 1) / 2) * h * 0.32
    const g = ctx.createLinearGradient(0, y, 0, y - h)
    g.addColorStop(0, color)
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.strokeStyle = g
    ctx.beginPath()
    ctx.moveTo(ox, y)
    ctx.bezierCurveTo(ox - h * 0.18, y - h * 0.3, ox + h * 0.18, y - h * 0.55, ox, y - h)
    ctx.stroke()
  }
  ctx.restore()
}

export function rain(ctx: Ctx, w: number, h: number, color: string, seed = 21, count = 160) {
  const r = rng(seed)
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineCap = 'round'
  for (let i = 0; i < count; i++) {
    const x = r() * w * 1.2
    const y = r() * h
    const len = 24 + r() * 48
    ctx.globalAlpha = 0.15 + r() * 0.45
    ctx.lineWidth = 1.5 + r() * 1.8
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x - len * 0.28, y + len)
    ctx.stroke()
  }
  ctx.restore()
}

/** Take-away "hot box" (kraft box) in 3/4 view. */
export function hotBox(ctx: Ctx, cx: number, cy: number, s: number) {
  const u = s / 100
  ctx.save()
  ctx.translate(cx, cy)
  shadow(ctx, 0, 34 * u, 110 * u, 0.55)
  // top face
  ctx.beginPath()
  ctx.moveTo(-50 * u, -12 * u)
  ctx.lineTo(-22 * u, -30 * u)
  ctx.lineTo(50 * u, -30 * u)
  ctx.lineTo(22 * u, -12 * u)
  ctx.closePath()
  ctx.fillStyle = '#D9A26A'
  ctx.fill()
  // front
  ctx.beginPath()
  ctx.rect(-50 * u, -12 * u, 72 * u, 42 * u)
  ctx.fillStyle = linear(ctx, 0, -12 * u, 0, 30 * u, [
    [0, '#C78A50'],
    [1, '#9A6230'],
  ])
  ctx.fill()
  // side
  ctx.beginPath()
  ctx.moveTo(22 * u, -12 * u)
  ctx.lineTo(50 * u, -30 * u)
  ctx.lineTo(50 * u, 12 * u)
  ctx.lineTo(22 * u, 30 * u)
  ctx.closePath()
  ctx.fillStyle = '#7E4E24'
  ctx.fill()
  // seal circle
  ctx.beginPath()
  ctx.arc(-14 * u, 9 * u, 11 * u, 0, Math.PI * 2)
  ctx.fillStyle = '#FF5500'
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.font = `900 ${8 * u}px sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('HOT', -14 * u, 9.5 * u)
  ctx.restore()
}

/** Chat bubble with a phone handset, WhatsApp-style (not the trademarked logo). */
export function chatBubble(ctx: Ctx, cx: number, cy: number, r: number, fill: string, ink: string) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.beginPath()
  ctx.arc(0, 0, r, 0.95 * Math.PI, 0.75 * Math.PI)
  ctx.lineTo(-r * 0.95, r * 0.98)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  // handset
  ctx.rotate(-0.75)
  ctx.fillStyle = ink
  rr(ctx, -r * 0.14, -r * 0.42, r * 0.28, r * 0.84, r * 0.12)
  ctx.fill()
  rr(ctx, -r * 0.27, -r * 0.5, r * 0.4, r * 0.22, r * 0.1)
  ctx.fill()
  rr(ctx, -r * 0.27, r * 0.28, r * 0.4, r * 0.22, r * 0.1)
  ctx.fill()
  ctx.restore()
}

/** Glossy dripping-cheese band along a top edge. */
export function cheeseDrip(ctx: Ctx, x0: number, x1: number, y: number, depth: number, fill: string | CanvasGradient, seed = 9) {
  const r = rng(seed)
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x0, y - depth)
  ctx.lineTo(x1, y - depth)
  ctx.lineTo(x1, y)
  let x = x1
  while (x > x0) {
    const w = depth * (0.5 + r() * 0.9)
    const len = depth * (0.4 + r() * 1.6)
    const mid = x - w / 2
    ctx.lineTo(x - w * 0.15, y)
    ctx.bezierCurveTo(x - w * 0.15, y + len, mid + w * 0.3, y + len, mid, y + len)
    ctx.bezierCurveTo(mid - w * 0.3, y + len, x - w * 0.85, y + len, x - w * 0.85, y)
    x -= w
  }
  ctx.lineTo(x0, y)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  ctx.restore()
}

export function momos(ctx: Ctx, cx: number, cy: number, s: number) {
  const u = s / 100
  ctx.save()
  ctx.translate(cx, cy)
  shadow(ctx, 0, 24 * u, 100 * u)
  const one = (x: number, y: number, k: number) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(k, k)
    ctx.beginPath()
    ctx.moveTo(-18 * u, 10 * u)
    ctx.bezierCurveTo(-22 * u, -10 * u, -6 * u, -22 * u, 0, -24 * u)
    ctx.bezierCurveTo(6 * u, -22 * u, 22 * u, -10 * u, 18 * u, 10 * u)
    ctx.quadraticCurveTo(0, 16 * u, -18 * u, 10 * u)
    ctx.fillStyle = linear(ctx, 0, -24 * u, 0, 14 * u, [
      [0, '#F2A23C'],
      [1, '#B45F14'],
    ])
    ctx.fill()
    ctx.strokeStyle = 'rgba(90,40,5,0.45)'
    ctx.lineWidth = 1.4 * u
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath()
      ctx.moveTo(0, -22 * u)
      ctx.quadraticCurveTo(i * 6 * u, -6 * u, i * 8 * u, 10 * u)
      ctx.stroke()
    }
    ctx.restore()
  }
  one(-30 * u, 6 * u, 1)
  one(30 * u, 6 * u, 1)
  one(0, 0, 1.15)
  ctx.restore()
}

export { glow }
