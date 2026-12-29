import { useEffect, useRef, useState } from 'react'
import { GeneratorForm } from './components/GeneratorForm'
import { HistoryView } from './components/HistoryView'
import { OutputCards } from './components/OutputCards'
import { SettingsModal } from './components/SettingsModal'
import { ApiError, activeModel, generateText } from './lib/ai'
import { BRAND, buildSystemPrompt, buildUserPrompt, type Vibe } from './lib/brand'
import { parseSections } from './lib/parse'
import {
  HISTORY_LIMIT,
  loadHistory,
  loadSettings,
  newId,
  saveHistory,
  saveSettings,
  type HistoryItem,
  type Provider,
  type Settings,
} from './lib/storage'

type View = 'create' | 'history'

const providerName = (p: Provider) => (p === 'gemini' ? 'Gemini' : 'Groq')

export default function App() {
  const [settings, setSettings] = useState<Settings>(loadSettings)
  const [history, setHistory] = useState<HistoryItem[]>(loadHistory)
  const [view, setView] = useState<View>('create')
  const [showSettings, setShowSettings] = useState(false)

  const [idea, setIdea] = useState('')
  const [vibe, setVibe] = useState<Vibe>('funny')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const [result, setResult] = useState<HistoryItem | null>(null)
  const [openedHistory, setOpenedHistory] = useState<HistoryItem | null>(null)
  const [online, setOnline] = useState(navigator.onLine)

  const abortRef = useRef<AbortController | null>(null)
  const resultRef = useRef<HTMLDivElement | null>(null)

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

  const hasKey = (p: Provider) => !!(p === 'gemini' ? settings.geminiKey : settings.groqKey).trim()

  async function generate(provider: Provider = settings.provider) {
    if (!idea.trim() || loading) return
    abortRef.current?.abort()
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setLoading(true)
    setError(null)

    try {
      const raw = await generateText(
        settings,
        provider,
        buildSystemPrompt(settings.menu),
        buildUserPrompt(idea, vibe),
        ctrl.signal,
      )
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

  const otherProvider: Provider = settings.provider === 'gemini' ? 'groq' : 'gemini'

  return (
    <div className="mx-auto min-h-dvh max-w-lg">
      {/* Header */}
      <header className="safe-top sticky top-0 z-20 border-b border-ink-800 bg-ink-950/90 px-4 pb-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="fire-gradient grid h-10 w-10 place-items-center rounded-xl text-xl shadow-lg shadow-fire-600/40">🔥</div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-extrabold leading-tight">
              <span className="fire-text">Mezbaan</span> Promo Studio
            </h1>
            <p className="truncate text-[11px] text-stone-500">
              {BRAND.instagram} · {BRAND.hours.split(' (')[0]}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-ink-700 bg-ink-900 text-lg active:bg-ink-800"
            aria-label="Settings"
          >
            ⚙️
          </button>
        </div>

        {/* View tabs */}
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-ink-900 p-1">
          {(['create', 'history'] as View[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => {
                setView(v)
                setOpenedHistory(null)
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                view === v ? 'bg-ink-700 text-white' : 'text-stone-500'
              }`}
            >
              {v === 'create' ? '✨ Create' : `🗂️ History (${history.length})`}
            </button>
          ))}
        </div>
      </header>

      <main className="safe-bottom px-4 pt-4">
        {!online && (
          <div className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-300">
            📴 You're offline. History still works; generating needs internet.
          </div>
        )}

        {view === 'create' && (
          <>
            <div className="mb-4 flex items-center justify-between text-xs text-stone-500">
              <span>
                Using <b className="text-stone-300">{providerName(settings.provider)}</b> · {activeModel(settings)}
              </span>
              {!hasKey(settings.provider) && (
                <button type="button" onClick={() => setShowSettings(true)} className="font-semibold text-fire-400 underline">
                  Add API key
                </button>
              )}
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
              <div className="mt-4 rounded-2xl border border-chili-600/50 bg-chili-600/10 p-4 text-sm text-red-200">
                <p className="font-semibold">⚠️ {error.message}</p>
                {(error.isRateLimit || error.status === 503 || error.status === 500) && (
                  <button
                    type="button"
                    onClick={switchAndRetry}
                    className="fire-gradient mt-3 w-full rounded-xl py-2.5 font-semibold text-white"
                  >
                    {hasKey(otherProvider)
                      ? `Switch to ${providerName(otherProvider)} & retry`
                      : `Add a ${providerName(otherProvider)} key to switch`}
                  </button>
                )}
              </div>
            )}

            {result && (
              <div ref={resultRef} className="mt-8 scroll-mt-32">
                <h2 className="mb-1 text-base font-bold">Tonight's promo 🍔</h2>
                <p className="mb-2 text-xs text-stone-500">Saved to History automatically.</p>
                <OutputCards sections={result.sections} raw={result.raw} />
              </div>
            )}
          </>
        )}

        {view === 'history' &&
          (openedHistory ? (
            <div>
              <button
                type="button"
                onClick={() => setOpenedHistory(null)}
                className="mb-3 text-sm font-semibold text-fire-400"
              >
                ← Back to history
              </button>
              <div className="mb-4 rounded-2xl border border-ink-700 bg-ink-900 p-4">
                <p className="text-[11px] uppercase tracking-wider text-stone-500">
                  {new Date(openedHistory.createdAt).toLocaleString('en-IN')} · {openedHistory.model}
                </p>
                <p className="selectable mt-1 text-[15px] text-stone-200">{openedHistory.idea}</p>
                <button
                  type="button"
                  onClick={() => {
                    setIdea(openedHistory.idea)
                    setVibe(openedHistory.vibe)
                    setView('create')
                    setOpenedHistory(null)
                    window.scrollTo({ top: 0 })
                  }}
                  className="mt-3 text-xs font-semibold text-fire-400 underline"
                >
                  ↻ Reuse this idea
                </button>
              </div>
              <OutputCards sections={openedHistory.sections} raw={openedHistory.raw} />
            </div>
          ) : (
            <HistoryView
              items={history}
              onOpen={(item) => {
                setOpenedHistory(item)
                window.scrollTo({ top: 0 })
              }}
              onDelete={(id) => updateHistory(history.filter((h) => h.id !== id))}
              onClear={() => updateHistory([])}
            />
          ))}

        <p className="mt-10 text-center text-[11px] text-stone-600">
          {BRAND.name} · WhatsApp {BRAND.whatsapp} · {BRAND.website}
        </p>
      </main>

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
