export type SectionKey = 'caption' | 'reel' | 'veo' | 'voiceover'

export type PromoSections = Record<SectionKey, string>

export const SECTION_ORDER: SectionKey[] = ['caption', 'reel', 'veo', 'voiceover']

// Strict marker line, e.g. "===REEL_SCRIPT===", tolerating markdown wrappers like "**===CAPTION===**" or "## ===VEO_PROMPT===".
const STRICT_RE = /^[\s#*>`]*={2,}\s*([A-Za-z _-]+?)\s*={2,}[\s*`]*$/

const STRICT_NAMES: Record<string, SectionKey> = {
  CAPTION: 'caption',
  'REEL SCRIPT': 'reel',
  REEL: 'reel',
  'VEO PROMPT': 'veo',
  VEO: 'veo',
  VOICEOVER: 'voiceover',
  'VOICE OVER': 'voiceover',
}

// Fallback: markdown heading lines ("## 2. Reel Script", "**Card 3: Veo Prompt**") when the model ignores the markers.
function headingKey(line: string): SectionKey | null {
  const t = line.trim()
  const isHeading = /^#{1,6}\s/.test(t) || /^\*\*[^*]+\*\*:?$/.test(t)
  if (!isHeading) return null
  const s = t.replace(/[#*:]/g, ' ').toUpperCase()
  if (s.length > 80) return null
  if (/VOICE ?-?OVER|ELEVENLABS/.test(s)) return 'voiceover'
  if (/VEO|GOOGLE FLOW|VIDEO PROMPT/.test(s)) return 'veo'
  if (/REEL/.test(s)) return 'reel'
  if (/CAPTION|HASHTAG/.test(s)) return 'caption'
  return null
}

function stripFence(text: string): string {
  const t = text.trim()
  const m = t.match(/^```[a-zA-Z]*\n([\s\S]*?)\n```$/)
  return (m ? m[1] : t).trim()
}

function split(lines: string[], detect: (line: string) => SectionKey | null) {
  const out: Partial<Record<SectionKey, string[]>> = {}
  let current: SectionKey | null = null
  for (const line of lines) {
    const key = detect(line)
    // Only the first occurrence of each marker starts a section; repeats stay as body text.
    if (key && !out[key]) {
      current = key
      out[key] = []
      continue
    }
    if (current) out[current]!.push(line)
  }
  return out
}

export function parseSections(raw: string): { sections: PromoSections; matched: number } {
  const lines = raw.replace(/\r\n/g, '\n').split('\n')

  let found = split(lines, (line) => {
    const m = line.match(STRICT_RE)
    if (!m) return null
    const name = m[1].replace(/[_-]/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase()
    return STRICT_NAMES[name] ?? null
  })

  if (Object.keys(found).length < 2) {
    const fallback = split(lines, headingKey)
    if (Object.keys(fallback).length > Object.keys(found).length) found = fallback
  }

  const sections = {} as PromoSections
  for (const key of SECTION_ORDER) sections[key] = stripFence((found[key] ?? []).join('\n'))

  const matched = SECTION_ORDER.filter((k) => sections[k]).length
  // Nothing recognisable: show the whole response in the first card so nothing is lost.
  if (matched === 0) sections.caption = raw.trim()

  return { sections, matched }
}
