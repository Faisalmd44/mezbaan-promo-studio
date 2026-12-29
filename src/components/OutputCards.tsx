import { useState } from 'react'
import type { PromoSections, SectionKey } from '../lib/parse'
import { SECTION_ORDER } from '../lib/parse'
import { CopyButton } from './CopyButton'

const META: Record<SectionKey, { title: string; emoji: string; hint: string; tab: string }> = {
  caption: { title: 'Instagram Caption & Hashtags', emoji: '📸', hint: 'Paste into your Instagram post', tab: 'Caption' },
  reel: { title: '30-Sec Reel Script', emoji: '🎞️', hint: 'Shot-by-shot plan for shooting', tab: 'Reel' },
  veo: { title: 'Google Flow (Veo) Prompt · 9:16', emoji: '🎥', hint: 'Paste into Google Flow / Veo', tab: 'Veo' },
  voiceover: { title: 'ElevenLabs Voiceover', emoji: '🎙️', hint: 'Paste into ElevenLabs text-to-speech', tab: 'Voice' },
}

export function OutputCards({ sections, raw }: { sections: PromoSections; raw: string }) {
  const [showRaw, setShowRaw] = useState(false)

  const jump = (key: SectionKey) =>
    document.getElementById(`card-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div className="space-y-4">
      {/* Sticky tab strip for quick jumping between the 4 cards */}
      <div className="sticky top-0 z-10 -mx-4 bg-ink-950/90 px-4 py-2 backdrop-blur">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {SECTION_ORDER.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => jump(k)}
              className="shrink-0 rounded-full border border-ink-700 bg-ink-900 px-3 py-1.5 text-xs font-medium text-stone-300 active:bg-ink-800"
            >
              {META[k].emoji} {META[k].tab}
            </button>
          ))}
        </div>
      </div>

      {SECTION_ORDER.map((key, i) => {
        const m = META[key]
        const text = sections[key]
        return (
          <section
            key={key}
            id={`card-${key}`}
            className="scroll-mt-14 overflow-hidden rounded-2xl border border-ink-700 bg-ink-900 shadow-lg shadow-black/40"
          >
            <header className="flex items-center gap-3 border-b border-ink-700 px-4 py-3">
              <div className="fire-gradient grid h-9 w-9 shrink-0 place-items-center rounded-xl text-lg">{m.emoji}</div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-fire-400">Card {i + 1}</p>
                <h3 className="truncate text-sm font-bold text-stone-100">{m.title}</h3>
              </div>
              <CopyButton text={text} />
            </header>
            <div className="px-4 py-3">
              {text ? (
                <p className="selectable whitespace-pre-wrap break-words text-[15px] leading-relaxed text-stone-200">{text}</p>
              ) : (
                <p className="text-sm italic text-stone-500">
                  This section was missing from the AI reply. Try generating again, or check “Raw reply” below.
                </p>
              )}
            </div>
            <footer className="flex justify-between px-4 pb-3 text-[11px] text-stone-500">
              <span>{m.hint}</span>
              {key === 'caption' && text && (
                <span className={text.length > 2200 ? 'text-chili-500' : ''}>{text.length}/2200</span>
              )}
            </footer>
          </section>
        )
      })}

      <button
        type="button"
        onClick={() => setShowRaw((v) => !v)}
        className="w-full text-center text-xs text-stone-500 underline underline-offset-4"
      >
        {showRaw ? 'Hide raw reply' : 'Show raw reply'}
      </button>
      {showRaw && (
        <pre className="selectable whitespace-pre-wrap break-words rounded-xl border border-ink-700 bg-ink-900 p-3 text-xs text-stone-400">
          {raw}
        </pre>
      )}
    </div>
  )
}
