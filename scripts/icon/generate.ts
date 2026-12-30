// Browser entry used to (re)generate launcher icons. Dev-only, not part of the app bundle.
//   bun build scripts/icon/generate.ts --outfile /tmp/icons.js --target browser
// then load it in any Chromium page; it prints a JSON map of file path → base64 PNG
// into <pre id="out">, which scripts/icon/README.md explains how to save.
import { renderIcon, type IconKind } from './mark'

const DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 } as const

const files: Record<string, string> = {}
const png = (c: HTMLCanvasElement) => c.toDataURL('image/png').split(',')[1]

for (const [d, k] of Object.entries(DENSITIES)) {
  const dir = `resources/android/res/mipmap-${d}`
  const out: [string, IconKind, number][] = [
    ['ic_launcher.png', 'legacy', 48],
    ['ic_launcher_round.png', 'round', 48],
    ['ic_launcher_foreground.png', 'foreground', 108],
    ['ic_launcher_monochrome.png', 'monochrome', 108],
  ]
  for (const [name, kind, dp] of out) files[`${dir}/${name}`] = png(renderIcon(kind, Math.round(dp * k)))
}
files['public/logo.png'] = png(renderIcon('logo', 512))
files['resources/play-store-icon.png'] = png(renderIcon('legacy', 512))

document.body.innerHTML = `<pre id="out">${JSON.stringify(files)}</pre>`
