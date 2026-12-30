import { Camera, ChevronDown, Film, Mic, Video, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import type { PromoSections, SectionKey } from '../lib/parse'
import { SECTION_ORDER } from '../lib/parse'
import { CopyButton } from './CopyButton'

const META: Record<SectionKey, { title: string; icon: LucideIcon; hint: string; tab: string }> = {
  caption: { title: 'Instagram Caption & Hashtags', icon: Camera, hint: 'Paste into your Instagram post', tab: 'Caption' },
  reel: { title: '30-Sec Reel Script', icon: Film, hint: 'Shot-by-shot plan for filming', tab: 'Reel' },
  veo: { title: 'Google Flow (Veo) · 9:16', icon: Video, hint: 'Paste into Google Flow / Veo', tab: 'Veo' },
  voiceover: { title: 'ElevenLabs Voiceover', icon: Mic, hint: 'Paste into ElevenLabs text-to-speech', tab: 'Voice' },
}

export function OutputCards({ sections, raw }: { sections: PromoSections; raw: string }) {
  const [showRaw, setShowRaw] = useState(false)

  const jump = (key: SectionKey) =>
    document.getElementById(`card-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div className="space-y-3">
      <div className="sticky top-[var(--header-h,0px)] z-10 -mx-4 bg-obsidian-950/80 px-4 py-2 backdrop-blur-xl">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {SECTION_ORDER.map((k) => {
            const Icon = META[k].icon
            return (
              <button
                key={k}
                type="button"
                onClick={() => jump(k)}
                className="flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-obsidian-900 px-3 py-1.5 text-xs font-medium text-zinc-400 active:text-white"
              >
                <Icon size={13} />
                {META[k].tab}
              </button>
            )
          })}
        </div>
      </div>

      {SECTION_ORDER.map((key, i) => {
        const m = META[key]
        const Icon = m.icon
        const text = sections[key]
        return (
          <section key={key} id={`card-${key}`} className="surface scroll-mt-40 overflow-hidden rounded-3xl">
            <header className="flex items-center gap-3 border-b border-line px-4 py-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-fire-500/25 bg-fire-500/10 text-fire-500">
                <Icon size={17} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">0{i + 1}</p>
                <h3 className="truncate text-[14px] font-semibold text-zinc-100">{m.title}</h3>
              </div>
              <CopyButton text={text} />
            </header>
            <div className="px-4 py-3.5">
              {text ? (
                <p className="selectable whitespace-pre-wrap break-words text-[15px] leading-relaxed text-zinc-300">{text}</p>
              ) : (
                <p className="text-sm text-zinc-500">
                  This section was missing from the AI reply. Generate again, or check the raw reply below.
                </p>
              )}
            </div>
            <footer className="flex justify-between px-4 pb-3 text-[11px] text-zinc-600">
              <span>{m.hint}</span>
              {key === 'caption' && text && (
                <span className={text.length > 2200 ? 'text-red-400' : ''}>{text.length}/2200</span>
              )}
            </footer>
          </section>
        )
      })}

      <button
        type="button"
        onClick={() => setShowRaw((v) => !v)}
        className="mx-auto flex items-center gap-1 py-2 text-xs text-zinc-500"
      >
        {showRaw ? 'Hide' : 'Show'} raw reply
        <ChevronDown size={13} className={`transition ${showRaw ? 'rotate-180' : ''}`} />
      </button>
      {showRaw && (
        <pre className="selectable surface whitespace-pre-wrap break-words rounded-2xl p-3 text-xs text-zinc-500">{raw}</pre>
      )}
    </div>
  )
}
