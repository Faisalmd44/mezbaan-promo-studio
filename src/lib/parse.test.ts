// Run with: npm run test:parser  (plain Node, no deps)
import assert from 'node:assert/strict'
import { parseSections } from './parse.ts'

// 1. Strict markers
{
  const raw = `===CAPTION===
Bhook lagi? 🍔
#JamiaNagar

===REEL_SCRIPT===
[0-3s] HOOK — Voiceover: Raat ke 2 baje...
===VEO_PROMPT===
\`\`\`
Vertical 9:16 video, sizzling burger
\`\`\`
===VOICEOVER===
[excited] Bhai, Mezbaan khula hai!`
  const { sections, matched } = parseSections(raw)
  assert.equal(matched, 4)
  assert.equal(sections.caption, 'Bhook lagi? 🍔\n#JamiaNagar')
  assert.match(sections.reel, /Voiceover: Raat/) // "Voiceover:" inside reel must not split
  assert.equal(sections.veo, 'Vertical 9:16 video, sizzling burger')
  assert.equal(sections.voiceover, '[excited] Bhai, Mezbaan khula hai!')
}

// 2. Markdown-wrapped markers
{
  const raw = `**===CAPTION===**\nA\n## ===REEL_SCRIPT===\nB\n**===VEO_PROMPT===**\nC\n=== VOICEOVER ===\nD`
  const { sections, matched } = parseSections(raw)
  assert.equal(matched, 4)
  assert.deepEqual(sections, { caption: 'A', reel: 'B', veo: 'C', voiceover: 'D' })
}

// 3. Heading fallback when model ignores markers
{
  const raw = `Sure! Here you go.\n## 1. Instagram Caption & Hashtags\nA\n## 2. 30-Sec Reel Script\nB\n**Google Flow (Veo) Video Prompt**\nC\n## ElevenLabs Voiceover Script\nD`
  const { sections, matched } = parseSections(raw)
  assert.equal(matched, 4)
  assert.deepEqual(sections, { caption: 'A', reel: 'B', veo: 'C', voiceover: 'D' })
}

// 4. Unstructured response is kept in caption card
{
  const { sections, matched } = parseSections('just some text')
  assert.equal(matched, 0)
  assert.equal(sections.caption, 'just some text')
}

// 5. CRLF line endings
{
  const { matched } = parseSections('===CAPTION===\r\nA\r\n===VOICEOVER===\r\nB')
  assert.equal(matched, 2)
}

console.log('parser: all tests passed')
