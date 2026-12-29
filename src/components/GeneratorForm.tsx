import { PRESETS, VIBES, type Vibe } from '../lib/brand'

interface Props {
  idea: string
  vibe: Vibe
  loading: boolean
  onIdea: (v: string) => void
  onVibe: (v: Vibe) => void
  onGenerate: () => void
  onCancel: () => void
}

export function GeneratorForm({ idea, vibe, loading, onIdea, onVibe, onGenerate, onCancel }: Props) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onGenerate()
      }}
      className="space-y-5"
    >
      <div>
        <label htmlFor="idea" className="mb-2 block text-sm font-semibold text-stone-300">
          Aaj ka idea / weather / offer
        </label>
        <textarea
          id="idea"
          rows={4}
          value={idea}
          onChange={(e) => onIdea(e.target.value)}
          placeholder="e.g. Aaj thand hai, Buy 2 Burgers get Free Fries promote karna hai"
          className="w-full resize-none rounded-2xl border border-ink-700 bg-ink-900 px-4 py-3 text-base text-stone-100 placeholder:text-stone-600 outline-none transition focus:border-fire-500 focus:ring-2 focus:ring-fire-500/30"
        />
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">Quick presets</p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => {
            const active = idea === p.idea
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => onIdea(p.idea)}
                className={`rounded-full border px-3.5 py-2 text-sm font-medium transition active:scale-95 ${
                  active
                    ? 'border-fire-500 bg-fire-500/15 text-fire-400'
                    : 'border-ink-700 bg-ink-900 text-stone-300'
                }`}
              >
                {p.emoji} {p.label}
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">Vibe</p>
        <div className="grid grid-cols-3 gap-1 rounded-2xl border border-ink-700 bg-ink-900 p-1" role="radiogroup">
          {VIBES.map((v) => (
            <button
              key={v.id}
              type="button"
              role="radio"
              aria-checked={vibe === v.id}
              onClick={() => onVibe(v.id)}
              className={`rounded-xl px-1 py-2.5 text-center text-xs font-semibold leading-tight transition ${
                vibe === v.id ? 'fire-gradient text-white shadow-md shadow-fire-600/30' : 'text-stone-400'
              }`}
            >
              <span className="block text-lg">{v.emoji}</span>
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <button
          type="button"
          onClick={onCancel}
          className="flex w-full items-center justify-center gap-3 rounded-2xl border border-fire-500/50 bg-ink-900 py-4 text-base font-bold text-fire-400"
        >
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-fire-500 border-t-transparent" />
          Cooking your promo… (tap to cancel)
        </button>
      ) : (
        <button
          type="submit"
          disabled={!idea.trim()}
          className="fire-gradient w-full rounded-2xl py-4 text-lg font-extrabold tracking-wide text-white shadow-xl shadow-chili-600/30 transition active:scale-[0.98] disabled:opacity-40 disabled:shadow-none"
        >
          🔥 Generate Content
        </button>
      )}
    </form>
  )
}
