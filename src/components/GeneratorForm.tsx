import { Clapperboard, Flame, Laugh, LoaderCircle, Timer, X } from 'lucide-react'
import { PRESETS, VIBES, type Vibe } from '../lib/brand'
import { PRESET_ICONS, SectionLabel } from './ui'

interface Props {
  idea: string
  vibe: Vibe
  loading: boolean
  onIdea: (v: string) => void
  onVibe: (v: Vibe) => void
  onGenerate: () => void
  onCancel: () => void
}

const VIBE_ICONS = { funny: Laugh, urgent: Timer, cinematic: Clapperboard }

export function GeneratorForm({ idea, vibe, loading, onIdea, onVibe, onGenerate, onCancel }: Props) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onGenerate()
      }}
      className="space-y-7"
    >
      <div>
        <SectionLabel>Tonight's idea</SectionLabel>
        <div className="surface glow-focus rounded-[22px] p-1">
          <textarea
            id="idea"
            rows={4}
            value={idea}
            onChange={(e) => onIdea(e.target.value)}
            placeholder="Aaj thand hai, Buy 2 Burgers get Free Fries promote karna hai…"
            className="w-full resize-none bg-transparent px-4 pt-3 pb-1 text-[16px] leading-relaxed text-zinc-100 placeholder:text-zinc-600 outline-none"
          />
          <div className="flex items-center justify-between border-t border-line/60 px-4 pt-2 pb-2.5 text-[11px] text-zinc-600">
            <span>Weather, mood, offer: anything goes</span>
            {idea && (
              <button type="button" onClick={() => onIdea('')} className="flex items-center gap-1 text-zinc-500 active:text-zinc-300">
                <X size={12} /> Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <div>
        <SectionLabel>Quick presets</SectionLabel>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {PRESETS.map((p) => {
            const active = idea === p.idea
            const Icon = PRESET_ICONS[p.icon]
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => onIdea(p.idea)}
                className={`flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium transition active:scale-[0.97] ${
                  active
                    ? 'border-fire-500/60 bg-fire-500/12 text-white shadow-[0_0_0_3px_rgba(255,90,31,0.08)]'
                    : 'border-line bg-obsidian-900 text-zinc-400 active:border-line-strong'
                }`}
              >
                <Icon size={15} className={active ? 'text-fire-500' : 'text-zinc-500'} />
                {p.label}
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <SectionLabel>Vibe</SectionLabel>
        <div role="radiogroup" className="flex gap-2">
          {VIBES.map((v) => {
            const active = v.id === vibe
            const Icon = VIBE_ICONS[v.id]
            return (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onVibe(v.id)}
                className={`flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full border px-2 text-[13px] font-medium transition active:scale-[0.97] ${
                  active ? 'border-transparent bg-white text-obsidian-950' : 'border-line bg-obsidian-900 text-zinc-400'
                }`}
              >
                <Icon size={15} className={active ? 'text-fire-500' : 'text-zinc-500'} strokeWidth={2.2} />
                <span className="truncate">{v.short}</span>
              </button>
            )
          })}
        </div>
      </div>

      {loading ? (
        <button
          type="button"
          onClick={onCancel}
          className="surface flex w-full items-center justify-center gap-2.5 rounded-2xl py-4 text-[15px] font-semibold text-zinc-300"
        >
          <LoaderCircle size={18} className="animate-spin text-fire-500" />
          Cooking your promo
          <span className="text-zinc-600">· tap to cancel</span>
        </button>
      ) : (
        <button
          type="submit"
          disabled={!idea.trim()}
          className="btn-fire flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-[16px] font-semibold tracking-tight transition active:scale-[0.985] disabled:opacity-35 disabled:shadow-none"
        >
          <Flame size={18} strokeWidth={2.4} />
          Generate Content
        </button>
      )}
    </form>
  )
}
