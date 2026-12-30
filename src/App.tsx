import { ChevronLeft, KeyRound, RotateCcw, Settings as SettingsIcon, TriangleAlert, WifiOff } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BottomNav, type Tab } from './components/BottomNav'
import { GeneratorForm } from './components/GeneratorForm'
import { HistoryView } from './components/HistoryView'
import { OutputCards } from './components/OutputCards'
import { PosterEditor } from './components/PosterEditor'
import { SettingsModal } from './components/SettingsModal'
import { TemplatesView } from './components/TemplatesView'
import { Logo } from './components/ui'
import { ApiError, activeModel, generateText, modelLabel } from './lib/ai'
import { BRAND, buildSystemPrompt, buildUserPrompt, type Vibe } from './lib/brand'
import { parseSections } from './lib/parse'
import type { PosterFields, PosterTemplate } from './lib/posters/types'
import {
  HISTORY_LIMIT,
  loadHistory,
  loadPosterState,
  loadSettings,
  newId,
  saveHistory,
  savePosterState,
  saveSettings,
  type HistoryItem,
  type PosterState,
  type Provider,
  type Settings,
} from './lib/storage'

const providerName = (p: Provider) => (p === 'gemini' ? 'Gemini' : 'Groq')

export default function App() {
  const [settings, setSettings] = useState<Settings>(loadSettings)
  const [history, setHistory] = useState<HistoryItem[]>(loadHistory)
  const [tab, setTab] = useState<Tab>('create')
  const [showSettings, setShowSettings] = useState(false)

  const [idea, setIdea] = useState('')
  const [vibe, setVibe] = useState<Vibe>('funny')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const [result, setResult] = useState<HistoryItem | null>(null)
  const [openedHistory, setOpenedHistory] = useState<HistoryItem | null>(null)
  const [online, setOnline] = useState(navigator.onLine)

  const [posters, setPosters] = useState<PosterState>(loadPosterState)
  const [editing, setEditing] = useState<PosterTemplate | null>(null)

  const abortRef = useRef<AbortController | null>(null)
  const resultRef = useRef<HTMLDivElement | null>(null)
  const headerRef = useRef<HTMLElement | null>(null)

  // Expose header height so sticky sub-bars sit right under it.
  useLayoutEffect(() => {
    const el = headerRef.current
    if (!el) return
    const update = () => document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const up = () => setOnline(true)
    const down = () => setOnline(false)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => {
      window.removeEventListener('online', up)
      window.removeEventListener('offline', down)
    }
  }, [])

  const updateHistory = (items: HistoryItem[]) => {
    setHistory(items)
    saveHistory(items)
  }

  const updatePosters = (next: PosterState) => {
    setPosters(next)
    savePosterState(next)
  }

  const hasKey = (p: Provider) => !!(p === 'gemini' ? settings.geminiKey : settings.groqKey).trim()

  async function generate(provider: Provider = settings.provider) {
    if (!idea.trim() || loading) return
    abortRef.current?.abort()
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setLoading(true)
    setError(null)

    try {
      const raw = await generateText(settings, provider, buildSystemPrompt(settings.menu), buildUserPrompt(idea, vibe), ctrl.signal)
      const { sections } = parseSections(raw)
      const item: HistoryItem = {
        id: newId(),
        createdAt: Date.now(),
        idea: idea.trim(),
        vibe,
        provider,
        model: activeModel(settings, provider),
        sections,
        raw,
      }
      setResult(item)
      updateHistory([item, ...history].slice(0, HISTORY_LIMIT))
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    } catch (e) {
      if (!ctrl.signal.aborted) setError(e instanceof ApiError ? e : new ApiError(String(e)))
    } finally {
      if (abortRef.current === ctrl) {
        abortRef.current = null
        setLoading(false)
      }
    }
  }

  function switchAndRetry() {
    const other: Provider = settings.provider === 'gemini' ? 'groq' : 'gemini'
    const next = { ...settings, provider: other }
    setSettings(next)
    saveSettings(next)
    if (hasKey(other)) void generate(other)
    else setShowSettings(true)
  }

  const closeEditor = useCallback(() => setEditing(null), [])
  const latestCaption = (result ?? history[0])?.sections.caption.trim() || null
  const otherProvider: Provider = settings.provider === 'gemini' ? 'groq' : 'gemini'

  const changeTab = (t: Tab) => {
    setTab(t)
    setOpenedHistory(null)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="mx-auto min-h-dvh max-w-lg">
      <header ref={headerRef} className="safe-top sticky top-0 z-20 border-b border-line bg-obsidian-950/75 px-4 pb-3 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <Logo size={38} />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[17px] leading-tight font-semibold tracking-tight">
              Mezbaan <span className="font-normal text-zinc-500">Promo Studio</span>
            </h1>
            <p className="flex items-center gap-1.5 truncate text-[11px] text-zinc-500">
              <span className={`h-1.5 w-1.5 rounded-full ${online ? 'bg-emerald-500' : 'bg-zinc-600'}`} />
              {BRAND.instagram} · {BRAND.hours.split(' (')[0]}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-obsidian-900 text-zinc-400 transition active:scale-95 active:text-white"
            aria-label="Settings"
          >
            <SettingsIcon size={18} />
          </button>
        </div>
      </header>

      <main className="px-4 pt-5 pb-32">
        {!online && (
          <div className="mb-4 flex items-center gap-2.5 rounded-2xl border border-amber-500/25 bg-amber-500/[0.07] px-3.5 py-2.5 text-[13px] text-amber-200/90">
            <WifiOff size={15} className="shrink-0" />
            Offline. Templates and History still work; generating needs internet.
          </div>
        )}

        {tab === 'create' && (
          <>
            <div className="mb-6">
              <button
                type="button"
                onClick={() => setShowSettings(true)}
                className="mb-3 inline-flex h-7 items-center gap-2 rounded-full border border-line bg-obsidian-900 pr-3 pl-2 text-[12px] font-medium text-zinc-300 active:border-line-strong"
                aria-label="AI provider and model, tap to change"
              >
                <span className={`h-2 w-2 rounded-full ${hasKey(settings.provider) ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]' : 'bg-amber-400'}`} />
                {modelLabel(activeModel(settings))}
                <span className="text-zinc-600">·</span>
                <span className="text-zinc-500">{providerName(settings.provider)}</span>
                {!hasKey(settings.provider) && (
                  <span className="ml-1 flex items-center gap-1 text-fire-500">
                    <KeyRound size={11} /> Add key
                  </span>
                )}
              </button>
              <h2 className="text-[26px] leading-[1.15] font-semibold">
                What are we <span className="text-fire">promoting</span> tonight?
              </h2>
            </div>

            <GeneratorForm
              idea={idea}
              vibe={vibe}
              loading={loading}
              onIdea={setIdea}
              onVibe={setVibe}
              onGenerate={() => void generate()}
              onCancel={() => {
                abortRef.current?.abort()
                abortRef.current = null
                setLoading(false)
              }}
            />

            {error && (
              <div className="mt-4 rounded-2xl border border-red-500/25 bg-red-500/[0.07] p-4 text-[13px] text-red-200">
                <p className="flex gap-2 font-medium">
                  <TriangleAlert size={16} className="mt-px shrink-0 text-red-400" />
                  {error.message}
                </p>
                {(error.isRateLimit || error.status === 503 || error.status === 500) && (
                  <button type="button" onClick={switchAndRetry} className="btn-fire mt-3 w-full rounded-xl py-2.5 font-semibold">
                    {hasKey(otherProvider) ? `Switch to ${providerName(otherProvider)} & retry` : `Add a ${providerName(otherProvider)} key to switch`}
                  </button>
                )}
              </div>
            )}

            {result && (
              <div ref={resultRef} className="mt-10 scroll-mt-24">
                <div className="mb-2 flex items-baseline justify-between">
                  <h2 className="text-[17px] font-semibold tracking-tight">Tonight's promo</h2>
                  <span className="text-[11px] text-zinc-500">Saved to History</span>
                </div>
                <OutputCards sections={result.sections} raw={result.raw} />
              </div>
            )}
          </>
        )}

        {tab === 'templates' && <TemplatesView edits={posters.edits} onOpen={setEditing} />}

        {tab === 'history' &&
          (openedHistory ? (
            <div>
              <button
                type="button"
                onClick={() => setOpenedHistory(null)}
                className="mb-3 flex items-center gap-1 text-[13px] font-medium text-zinc-400"
              >
                <ChevronLeft size={16} /> History
              </button>
              <div className="surface mb-3 rounded-3xl p-4">
                <p className="text-[11px] text-zinc-500">
                  {new Date(openedHistory.createdAt).toLocaleString('en-IN')} · <span className="font-mono">{openedHistory.model}</span>
                </p>
                <p className="selectable mt-1.5 text-[15px] leading-snug text-zinc-100">{openedHistory.idea}</p>
                <button
                  type="button"
                  onClick={() => {
                    setIdea(openedHistory.idea)
                    setVibe(openedHistory.vibe)
                    changeTab('create')
                  }}
                  className="mt-3 flex items-center gap-1.5 text-[12px] font-medium text-fire-500"
                >
                  <RotateCcw size={13} /> Reuse this idea
                </button>
              </div>
              <OutputCards sections={openedHistory.sections} raw={openedHistory.raw} />
            </div>
          ) : (
            <>
              <h2 className="mb-4 text-[26px] leading-tight font-semibold">History</h2>
              <HistoryView
                items={history}
                onOpen={(item) => {
                  setOpenedHistory(item)
                  window.scrollTo({ top: 0 })
                }}
                onDelete={(id) => updateHistory(history.filter((h) => h.id !== id))}
                onClear={() => updateHistory([])}
              />
            </>
          ))}

        <p className="mt-12 text-center text-[11px] text-zinc-700">
          {BRAND.name} · WhatsApp {BRAND.whatsapp} · {BRAND.website}
        </p>
      </main>

      <BottomNav tab={tab} onTab={changeTab} historyCount={history.length} />

      {editing && (
        <PosterEditor
          tpl={editing}
          fields={posters.edits[editing.id] ?? editing.defaults}
          ratio={posters.ratio}
          onChange={(f: PosterFields) => updatePosters({ ...posters, edits: { ...posters.edits, [editing.id]: f } })}
          onRatio={(ratio) => updatePosters({ ...posters, ratio })}
          onClose={closeEditor}
          igConfig={settings}
          online={online}
          caption={posters.caption ?? latestCaption ?? ''}
          latestCaption={latestCaption}
          onCaption={(caption) => updatePosters({ ...posters, caption })}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onClose={() => setShowSettings(false)}
          onSave={(s) => {
            setSettings(s)
            if (!saveSettings(s)) alert('Could not save settings on this device (storage full or disabled).')
            setShowSettings(false)
            setError(null)
          }}
        />
      )}
    </div>
  )
}
