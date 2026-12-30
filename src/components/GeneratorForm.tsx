import { Clapperboard, Flame, Laugh, LoaderCircle, Timer, X } from 'lucide-react'
import { PRESETS, VIBES, type Vibe } from '../lib/brand'
import { PRESET_ICONS, SectionLabel, Segmented } from './ui'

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
      className="space-y-6"
    >
      <div>
        <SectionLabel>Tonight's idea</SectionLabel>
        <div className="surface rounded-3xl p-1 transition focus-within:border-fire-500/50 focus-within:shadow-[0_0_0_4px_rgba(255,85,0,0.08)]">
          <textarea
            id="idea"
            rows={4}
            value={idea}
            onChange={(e) => onIdea(e.target.value)}
            placeholder="Aaj thand hai, Buy 2 Burgers get Free Fries promote karna hai…"
            className="w-full resize-none bg-transparent px-4 pt-3 pb-1 text-[16px] leading-relaxed text-zinc-100 placeholder:text-zinc-600 outline-none"
          />
          <div className="flex items-center justify-between px-4 pb-2.5 text-[11px] text-zinc-600">
            <span>Weather, mood, offer, anything</span>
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
                className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] font-medium transition active:scale-[0.97] ${
                  active
                    ? 'border-fire-500/50 bg-fire-500/10 text-white'
                    : 'border-line bg-obsidian-900 text-zinc-400'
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
        <Segmented
          value={vibe}
          onChange={onVibe}
          options={VIBES.map((v) => ({ value: v.id, label: v.short, icon: VIBE_ICONS[v.id] }))}
        />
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
