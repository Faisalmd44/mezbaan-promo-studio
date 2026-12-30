import {
  Check,
  CircleAlert,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  Camera,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { modelLabel, testProvider, type TestResult } from '../lib/ai'
import { DEFAULT_MENU } from '../lib/brand'
import { testInstagram, testSupabase } from '../lib/instagram'
import { DEFAULT_SETTINGS, type Provider, type Settings } from '../lib/storage'
import { Segmented, inputCls } from './ui'

interface Props {
  settings: Settings
  onSave: (s: Settings) => void
  onClose: () => void
}

type TestState = { status: 'idle' } | { status: 'running' } | ({ status: 'done' } & TestResult)

// ---------- building blocks ----------

function Group({ icon: Icon, title, hint, badge, children }: { icon: LucideIcon; title: string; hint?: string; badge?: ReactNode; children: ReactNode }) {
  return (
    <section className="surface rounded-[22px] p-4">
      <header className="mb-4 flex items-start gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] border border-fire-500/25 bg-fire-500/10 text-fire-500">
          <Icon size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold text-zinc-100">{title}</h3>
          {hint && <p className="mt-0.5 text-[12px] leading-snug text-zinc-500">{hint}</p>}
        </div>
        {badge}
      </header>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

function Field({ id, label, help, right, children }: { id: string; label: string; help?: ReactNode; right?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[12px] font-medium text-zinc-300">
          {label}
        </label>
        {right}
      </div>
      {children}
      {help && <p className="mt-1.5 text-[11px] leading-snug text-zinc-500">{help}</p>}
    </div>
  )
}

/** Masked input with its own show/hide toggle. */
function Secret({ id, value, placeholder, onChange }: { id: string; value: string; placeholder: string; onChange: (v: string) => void }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value.trim())}
        className={`${inputCls} pr-12 font-mono text-[13px]`}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? 'Hide' : 'Show'}
        className="absolute top-1/2 right-1.5 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-xl text-zinc-500 active:bg-white/5 active:text-zinc-200"
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  )
}

function KeyLink({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[11px] font-medium text-fire-500">
      Get free key <ExternalLink size={11} />
    </a>
  )
}

/** "Test" button that becomes a status badge. */
function TestBadge({ state, disabled, onTest }: { state: TestState; disabled?: boolean; onTest: () => void }) {
  if (state.status === 'running')
    return (
      <span className="flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 text-[11px] text-zinc-400">
        <LoaderCircle size={12} className="animate-spin" /> Testing
      </span>
    )
  if (state.status === 'done')
    return (
      <button
        type="button"
        onClick={onTest}
        title={state.message}
        className={`flex h-7 max-w-[11rem] shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium ring-1 ${
          state.ok ? 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/30' : 'bg-red-500/10 text-red-300 ring-red-500/30'
        }`}
      >
        {state.ok ? <Check size={12} className="shrink-0" /> : <CircleAlert size={12} className="shrink-0" />}
        <span className="truncate">{state.message}</span>
      </button>
    )
  return (
    <button
      type="button"
      onClick={onTest}
      disabled={disabled}
      className="btn-outline flex h-7 shrink-0 items-center rounded-full px-3 text-[11px] font-semibold disabled:opacity-40"
    >
      Test
    </button>
  )
}

function useTest(fn: () => Promise<TestResult>) {
  const [state, setState] = useState<TestState>({ status: 'idle' })
  const run = async () => {
    setState({ status: 'running' })
    setState({ status: 'done', ...(await fn()) })
  }
  return [state, run, () => setState({ status: 'idle' })] as const
}

// ---------- sheet ----------

export function SettingsModal({ settings, onSave, onClose }: Props) {
  const [draft, setDraft] = useState<Settings>(settings)

  const [geminiTest, runGemini, resetGemini] = useTest(() => testProvider(draft, 'gemini'))
  const [groqTest, runGroq, resetGroq] = useTest(() => testProvider(draft, 'groq'))
  const [igTest, runIg, resetIg] = useTest(() => testInstagram(draft))
  const [sbTest, runSb, resetSb] = useTest(() => testSupabase(draft))

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => {
    setDraft((d) => ({ ...d, [k]: v }))
    // a changed field invalidates the matching badge
    if (k === 'geminiKey' || k === 'geminiModel') resetGemini()
    if (k === 'groqKey' || k === 'groqModel') resetGroq()
    if (k === 'igUserId' || k === 'igAccessToken') resetIg()
    if (k === 'supabaseUrl' || k === 'supabaseAnonKey' || k === 'supabaseBucket') resetSb()
  }

  const save = () =>
    onSave({
      ...draft,
      geminiModel: draft.geminiModel.trim() || DEFAULT_SETTINGS.geminiModel,
      groqModel: draft.groqModel.trim() || DEFAULT_SETTINGS.groqModel,
      supabaseBucket: draft.supabaseBucket.trim() || DEFAULT_SETTINGS.supabaseBucket,
      supabaseUrl: draft.supabaseUrl.trim().replace(/\/+$/, ''),
    })

  const mono = `${inputCls} font-mono text-[13px]`

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet flex max-h-[94dvh] w-full max-w-lg flex-col rounded-t-[28px] border-t border-line-strong bg-obsidian-950"
      >
        <div className="px-5 pt-2.5">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/15" />
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[20px] font-semibold">Settings</h2>
            <button
              type="button"
              onClick={onClose}
              className="grid h-9 w-9 place-items-center rounded-full border border-line text-zinc-400 active:bg-white/5"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
          {/* AI */}
          <Group icon={Sparkles} title="AI writer" hint="Writes captions, reel scripts, Veo prompts and voiceovers. Switch provider if you hit a rate limit.">
            <Segmented<Provider>
              value={draft.provider}
              onChange={(p) => set('provider', p)}
              options={[
                { value: 'gemini', label: 'Gemini', icon: Sparkles },
                { value: 'groq', label: 'Groq', icon: Zap },
              ]}
            />

            <Field
              id="gemini-key"
              label="Gemini API key"
              right={
                <div className="flex items-center gap-2">
                  <KeyLink href="https://aistudio.google.com/apikey" />
                  <TestBadge state={geminiTest} disabled={!draft.geminiKey} onTest={runGemini} />
                </div>
              }
              help={<>Model: {modelLabel(draft.geminiModel || DEFAULT_SETTINGS.geminiModel)}</>}
            >
              <Secret id="gemini-key" value={draft.geminiKey} placeholder="AIza…" onChange={(v) => set('geminiKey', v)} />
              <input
                aria-label="Gemini model ID"
                value={draft.geminiModel}
                onChange={(e) => set('geminiModel', e.target.value)}
                placeholder={DEFAULT_SETTINGS.geminiModel}
                className={`${mono} mt-2 h-10 py-0 text-[12px] text-zinc-400`}
              />
            </Field>

            <Field
              id="groq-key"
              label="Groq API key"
              right={
                <div className="flex items-center gap-2">
                  <KeyLink href="https://console.groq.com/keys" />
                  <TestBadge state={groqTest} disabled={!draft.groqKey} onTest={runGroq} />
                </div>
              }
              help={<>Model: {modelLabel(draft.groqModel || DEFAULT_SETTINGS.groqModel)}</>}
            >
              <Secret id="groq-key" value={draft.groqKey} placeholder="gsk_…" onChange={(v) => set('groqKey', v)} />
              <input
                aria-label="Groq model ID"
                value={draft.groqModel}
                onChange={(e) => set('groqModel', e.target.value)}
                placeholder={DEFAULT_SETTINGS.groqModel}
                className={`${mono} mt-2 h-10 py-0 text-[12px] text-zinc-400`}
              />
            </Field>
          </Group>

          {/* Instagram */}
          <Group
            icon={Camera}
            title="Instagram Auto-Post"
            hint="Used by “Post to Instagram” in the poster editor."
            badge={<TestBadge state={igTest} disabled={!draft.igUserId || !draft.igAccessToken} onTest={runIg} />}
          >
            <Field id="ig-user" label="Instagram Business Account ID">
              <input
                id="ig-user"
                inputMode="numeric"
                autoComplete="off"
                value={draft.igUserId}
                onChange={(e) => set('igUserId', e.target.value.replace(/\D/g, ''))}
                placeholder={DEFAULT_SETTINGS.igUserId}
                className={mono}
              />
            </Field>
            <Field
              id="ig-token"
              label="Meta Access Token"
              help="Needs instagram_basic and instagram_content_publish. Long-lived tokens last about 60 days."
            >
              <Secret id="ig-token" value={draft.igAccessToken} placeholder="EAA…" onChange={(v) => set('igAccessToken', v)} />
            </Field>
          </Group>

          {/* Supabase */}
          <Group
            icon={Database}
            title="Supabase Storage"
            hint="Hosts the poster at a public URL so Instagram can fetch it."
            badge={<TestBadge state={sbTest} disabled={!draft.supabaseUrl || !draft.supabaseAnonKey} onTest={runSb} />}
          >
            <Field id="sb-url" label="Project URL">
              <input
                id="sb-url"
                type="url"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                value={draft.supabaseUrl}
                onChange={(e) => set('supabaseUrl', e.target.value.trim())}
                placeholder="https://abcd1234.supabase.co"
                className={mono}
              />
            </Field>
            <Field id="sb-key" label="Anon key">
              <Secret id="sb-key" value={draft.supabaseAnonKey} placeholder="eyJ… or sb_publishable_…" onChange={(v) => set('supabaseAnonKey', v)} />
            </Field>
            <Field id="sb-bucket" label="Bucket" help="Must be Public, with the upload policy from the README.">
              <input
                id="sb-bucket"
                autoComplete="off"
                spellCheck={false}
                value={draft.supabaseBucket}
                onChange={(e) => set('supabaseBucket', e.target.value.trim())}
                placeholder={DEFAULT_SETTINGS.supabaseBucket}
                className={mono}
              />
            </Field>
          </Group>

          {/* Menu */}
          <Group
            icon={UtensilsCrossed}
            title="Menu, prices & combos"
            hint="The AI only quotes prices listed here."
            badge={
              <button type="button" onClick={() => set('menu', DEFAULT_MENU)} className="btn-outline h-7 shrink-0 rounded-full px-3 text-[11px] font-semibold">
                Reset
              </button>
            }
          >
            <textarea
              id="menu"
              aria-label="Menu"
              rows={9}
              value={draft.menu}
              onChange={(e) => set('menu', e.target.value)}
              className={`${inputCls} font-mono text-[12px] leading-relaxed`}
            />
          </Group>

          <p className="flex items-start gap-2 px-1 text-[11px] leading-relaxed text-zinc-500">
            <ShieldCheck size={14} className="mt-px shrink-0 text-emerald-500" />
            Keys and tokens are stored only on this phone and are sent only to the service they belong to.
          </p>
        </div>

        <div className="safe-bottom glass border-x-0 border-b-0 px-4 pt-3">
          <button type="button" onClick={save} className="btn-fire mb-1 h-[52px] w-full rounded-2xl text-[15px] font-semibold active:scale-[0.985]">
            Save settings
          </button>
        </div>
      </div>
    </div>
  )
}
