import { useEffect, useRef, useState } from 'react'
import { renderPoster } from '../lib/posters/render'
import { TEMPLATES } from '../lib/posters/templates'
import { CATEGORIES, type Category, type PosterFields, type PosterTemplate } from '../lib/posters/types'

function Thumb({ tpl, fields }: { tpl: PosterTemplate; fields: PosterFields }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    // Render after first paint so the gallery appears instantly, then fills in.
    const id = requestAnimationFrame(() => ref.current && renderPoster(ref.current, tpl, fields, 'post', 0.42))
    return () => cancelAnimationFrame(id)
  }, [tpl, fields])
  return <canvas ref={ref} className="aspect-[4/5] w-full bg-obsidian-800" />
}

export function TemplatesView({
  edits,
  onOpen,
}: {
  edits: Record<string, PosterFields>
  onOpen: (tpl: PosterTemplate) => void
}) {
  const [cat, setCat] = useState<'All' | Category>('All')
  const list = cat === 'All' ? TEMPLATES : TEMPLATES.filter((t) => t.categories.includes(cat))

  return (
    <div>
      <div className="mb-1">
        <h2 className="text-[22px] font-semibold tracking-tight">Poster Studio</h2>
        <p className="text-[13px] text-zinc-500">Tap a template, edit the text, download. Works offline.</p>
      </div>

      <div className="no-scrollbar sticky top-[var(--header-h,0px)] z-10 -mx-4 mb-3 flex gap-1.5 overflow-x-auto bg-obsidian-950/80 px-4 py-3 backdrop-blur-xl">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${
              cat === c ? 'bg-white text-obsidian-950' : 'border border-line bg-obsidian-900 text-zinc-400'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {list.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onOpen(t)}
            className="surface group overflow-hidden rounded-2xl text-left transition active:scale-[0.98]"
          >
            <Thumb tpl={t} fields={edits[t.id] ?? t.defaults} />
            <div className="px-3 py-2.5">
              <p className="truncate text-[13px] font-semibold text-zinc-100">{t.name}</p>
              <p className="truncate text-[11px] text-zinc-500">{t.categories.join(' · ')}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
