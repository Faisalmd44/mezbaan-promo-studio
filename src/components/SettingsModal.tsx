import { ExternalLink, Eye, EyeOff, KeyRound, ShieldCheck, Sparkles, UtensilsCrossed, X, Zap } from 'lucide-react'
import { useState } from 'react'
import { DEFAULT_MENU } from '../lib/brand'
import { DEFAULT_SETTINGS, type Provider, type Settings } from '../lib/storage'
import { SectionLabel, Segmented, inputCls } from './ui'

interface Props {
  settings: Settings
  onSave: (s: Settings) => void
  onClose: () => void
}

function KeyField({
  id,
  label,
  href,
  value,
  placeholder,
  model,
  modelPlaceholder,
  reveal,
  onKey,
  onModel,
}: {
  id: string
  label: string
  href: string
  value: string
  placeholder: string
  model: string
  modelPlaceholder: string
  reveal: boolean
  onKey: (v: string) => void
  onModel: (v: string) => void
}) {
  return (
    <div>
      <SectionLabel
        right={
          <a href={href} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[11px] font-medium text-fire-500">
            Get free key <ExternalLink size={11} />
          </a>
        }
      >
        <label htmlFor={id}>{label}</label>
      </SectionLabel>
      <div className="relative">
        <KeyRound size={15} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-zinc-600" />
        <input
          id={id}
          type={reveal ? 'text' : 'password'}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onKey(e.target.value.trim())}
          className={`${inputCls} pl-10 font-mono text-[14px]`}
        />
        {value && <span className="absolute top-1/2 right-4 h-2 w-2 -translate-y-1/2 rounded-full bg-emerald-500" aria-label="Key saved" />}
      </div>
      <input
        aria-label={`${label} model`}
        value={model}
        onChange={(e) => onModel(e.target.value)}
        placeholder={modelPlaceholder}
        className={`${inputCls} mt-2 py-2 font-mono text-[12px] text-zinc-400`}
      />
    </div>
  )
}

export function SettingsModal({ settings, onSave, onClose }: Props) {
  const [draft, setDraft] = useState<Settings>(settings)
  const [reveal, setReveal] = useState(false)
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setDraft((d) => ({ ...d, [k]: v }))

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet safe-bottom max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] border-t border-line-strong bg-obsidian-900 px-5 pt-2.5"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/15" />
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-[18px] font-semibold tracking-tight">Settings</h2>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full border border-line text-zinc-400 active:bg-white/5"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <SectionLabel>AI provider</SectionLabel>
        <Segmented<Provider>
          value={draft.provider}
          onChange={(p) => set('provider', p)}
          options={[
            { value: 'gemini', label: 'Gemini', icon: Sparkles },
            { value: 'groq', label: 'Groq', icon: Zap },
          ]}
        />
        <p className="mt-2 mb-6 text-[12px] text-zinc-500">Hit a rate limit? Switch here and generate again.</p>

        <div className="space-y-5">
          <KeyField
            id="gemini-key"
            label="Gemini API key"
            href="https://aistudio.google.com/apikey"
            value={draft.geminiKey}
            placeholder="AIza…"
            model={draft.geminiModel}
            modelPlaceholder={DEFAULT_SETTINGS.geminiModel}
            reveal={reveal}
            onKey={(v) => set('geminiKey', v)}
            onModel={(v) => set('geminiModel', v)}
          />
          <KeyField
            id="groq-key"
            label="Groq API key"
            href="https://console.groq.com/keys"
            value={draft.groqKey}
            placeholder="gsk_…"
            model={draft.groqModel}
            modelPlaceholder={DEFAULT_SETTINGS.groqModel}
            reveal={reveal}
            onKey={(v) => set('groqKey', v)}
            onModel={(v) => set('groqModel', v)}
          />

          <div className="flex items-center justify-between">
            <button type="button" onClick={() => setReveal((r) => !r)} className="flex items-center gap-1.5 text-[13px] text-zinc-400">
              {reveal ? <EyeOff size={15} /> : <Eye size={15} />} {reveal ? 'Hide keys' : 'Show keys'}
            </button>
          </div>
          <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-obsidian-950/60 p-3 text-[12px] leading-relaxed text-zinc-500">
            <ShieldCheck size={16} className="mt-px shrink-0 text-emerald-500" />
            Keys are stored only on this phone (localStorage) and sent only to Google or Groq.
          </div>

          <div>
            <SectionLabel
              right={
                <button type="button" onClick={() => set('menu', DEFAULT_MENU)} className="text-[11px] font-medium text-zinc-500">
                  Reset
                </button>
              }
            >
              <span className="flex items-center gap-1.5">
                <UtensilsCrossed size={12} /> Menu, prices & combos
              </span>
            </SectionLabel>
            <textarea
              id="menu"
              rows={9}
              value={draft.menu}
              onChange={(e) => set('menu', e.target.value)}
              className={`${inputCls} font-mono text-[12px] leading-relaxed`}
            />
            <p className="mt-1.5 text-[11px] text-zinc-600">The AI only quotes prices listed here.</p>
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
          className="btn-fire mt-7 mb-3 w-full rounded-2xl py-4 text-[15px] font-semibold active:scale-[0.985]"
        >
          Save settings
        </button>
      </div>
    </div>
  )
}
