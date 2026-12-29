import { useState } from 'react'
import { DEFAULT_MENU } from '../lib/brand'
import { DEFAULT_SETTINGS, type Provider, type Settings } from '../lib/storage'

interface Props {
  settings: Settings
  onSave: (s: Settings) => void
  onClose: () => void
}

const inputCls =
  'w-full rounded-xl border border-ink-700 bg-ink-950 px-3 py-3 text-[15px] text-stone-100 placeholder:text-stone-600 outline-none focus:border-fire-500'

export function SettingsModal({ settings, onSave, onClose }: Props) {
  const [draft, setDraft] = useState<Settings>(settings)
  const [reveal, setReveal] = useState(false)
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setDraft((d) => ({ ...d, [k]: v }))

  const provider = draft.provider

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        onClick={(e) => e.stopPropagation()}
        className="safe-bottom max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border-t border-ink-700 bg-ink-900 px-5 pt-3"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-ink-700" />
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">⚙️ Settings</h2>
          <button type="button" onClick={onClose} className="rounded-full px-3 py-1 text-2xl text-stone-400" aria-label="Close">
            ×
          </button>
        </div>

        {/* Provider toggle */}
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-400">AI Provider</label>
        <div className="mb-1 grid grid-cols-2 gap-1 rounded-2xl bg-ink-950 p-1">
          {(['gemini', 'groq'] as Provider[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => set('provider', p)}
              className={`rounded-xl py-2.5 text-sm font-semibold transition ${
                provider === p ? 'fire-gradient text-white' : 'text-stone-400'
              }`}
            >
              {p === 'gemini' ? '✨ Gemini' : '⚡ Groq'}
            </button>
          ))}
        </div>
        <p className="mb-5 text-xs text-stone-500">Hit a rate limit? Switch provider here and generate again.</p>

        {/* Keys */}
        <div className="space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="gemini-key" className="text-sm font-semibold">Gemini API Key</label>
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-xs text-fire-400 underline">
                Get free key
              </a>
            </div>
            <input
              id="gemini-key"
              type={reveal ? 'text' : 'password'}
              autoComplete="off"
              spellCheck={false}
              placeholder="AIza…"
              value={draft.geminiKey}
              onChange={(e) => set('geminiKey', e.target.value.trim())}
              className={inputCls}
            />
            <input
              aria-label="Gemini model"
              value={draft.geminiModel}
              onChange={(e) => set('geminiModel', e.target.value)}
              placeholder={DEFAULT_SETTINGS.geminiModel}
              className={`${inputCls} mt-2 py-2 text-xs text-stone-400`}
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="groq-key" className="text-sm font-semibold">Groq API Key</label>
              <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="text-xs text-fire-400 underline">
                Get free key
              </a>
            </div>
            <input
              id="groq-key"
              type={reveal ? 'text' : 'password'}
              autoComplete="off"
              spellCheck={false}
              placeholder="gsk_…"
              value={draft.groqKey}
              onChange={(e) => set('groqKey', e.target.value.trim())}
              className={inputCls}
            />
            <input
              aria-label="Groq model"
              value={draft.groqModel}
              onChange={(e) => set('groqModel', e.target.value)}
              placeholder={DEFAULT_SETTINGS.groqModel}
              className={`${inputCls} mt-2 py-2 text-xs text-stone-400`}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-stone-400">
            <input type="checkbox" checked={reveal} onChange={(e) => setReveal(e.target.checked)} className="accent-fire-500" />
            Show keys
          </label>
          <p className="text-xs text-stone-500">
            🔒 Keys are stored only on this phone (localStorage) and sent only to Google / Groq.
          </p>

          {/* Menu */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="menu" className="text-sm font-semibold">🍔 Menu, Prices & Combos</label>
              <button type="button" onClick={() => set('menu', DEFAULT_MENU)} className="text-xs text-stone-500 underline">
                Reset
              </button>
            </div>
            <textarea
              id="menu"
              rows={8}
              value={draft.menu}
              onChange={(e) => set('menu', e.target.value)}
              className={`${inputCls} font-mono text-sm`}
            />
            <p className="mt-1 text-xs text-stone-500">
              The AI only quotes prices listed here. Add your full menu, e.g. “- Zinger Burger ₹149”.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            onSave({
              ...draft,
              geminiModel: draft.geminiModel.trim() || DEFAULT_SETTINGS.geminiModel,
              groqModel: draft.groqModel.trim() || DEFAULT_SETTINGS.groqModel,
            })
          }
          className="fire-gradient mt-6 mb-2 w-full rounded-2xl py-4 text-base font-bold text-white shadow-lg shadow-fire-600/30 active:scale-[0.98]"
        >
          Save Settings
        </button>
      </div>
    </div>
  )
}
