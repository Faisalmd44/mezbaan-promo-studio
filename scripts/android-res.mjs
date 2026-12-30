// Applies resources/android/res on top of the Capacitor-generated android/ project:
// launcher icons (all densities, adaptive + round + monochrome), splash, status bar colours
// and the short launcher label. Safe to run repeatedly. Usage: node scripts/android-res.mjs
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const LABEL = 'Promo Studio' // short enough not to truncate under the icon on One UI
const res = 'android/app/src/main/res'
if (!existsSync(res)) {
  console.error('android/ not found. Run `npx cap add android` first.')
  process.exit(1)
}

// Capacitor ships splash.png in many drawable-* folders; our splash is a single XML drawable.
// Leaving both would be a duplicate-resource build error.
for (const dir of readdirSync(res)) {
  if (!dir.startsWith('drawable')) continue
  for (const f of ['splash.png', 'splash.xml']) {
    const p = join(res, dir, f)
    if (existsSync(p)) rmSync(p)
  }
}
// Capacitor's default adaptive icon may use a drawable background; ours uses a colour.
for (const f of ['ic_launcher_background.xml', 'ic_launcher_background.png']) {
  for (const dir of readdirSync(res)) {
    if (dir.startsWith('drawable') || dir.startsWith('mipmap')) {
      const p = join(res, dir, f)
      if (existsSync(p)) rmSync(p)
    }
  }
}

cpSync('resources/android/res', res, { recursive: true, force: true })

const strings = join(res, 'values/strings.xml')
let s = readFileSync(strings, 'utf8')
for (const name of ['app_name', 'title_activity_main']) {
  s = s.replace(new RegExp(`(<string name="${name}">)[^<]*(</string>)`), `$1${LABEL}$2`)
}
writeFileSync(strings, s)
console.log(`Applied Mezbaan icons, splash and label "${LABEL}" to ${res}`)
