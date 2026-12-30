import { Check, CircleAlert, ExternalLink, LoaderCircle, RotateCcw, Send, Settings as SettingsIcon, X } from 'lucide-react'
import { BRAND } from '../lib/brand'
import type { Destination, Stage } from '../lib/instagram'

export type PublishState =
  | { phase: 'confirm' }
  | { phase: 'running'; stage: Stage }
  | { phase: 'done'; permalink: string | null }
  | { phase: 'error'; message: string; canResume: boolean; isConfig: boolean }

const STEPS: { stage: Stage; label: string }[] = [
  { stage: 'uploading', label: 'Uploading poster…' },
  { stage: 'creating', label: 'Sending to Instagram…' },
  { stage: 'processing', label: 'Instagram is processing…' },
  { stage: 'publishing', label: `Publishing to ${BRAND.instagram}…` },
]

interface Props {
  state: PublishState
  destination: Destination
  caption: string
  preview: string | null // data URL thumbnail
  onConfirm: () => void
  onRetry: () => void
  onOpenSettings: () => void
  onClose: () => void
}

export function PublishSheet({ state, destination, caption, preview, onConfirm, onRetry, onOpenSettings, onClose }: Props) {
  const running = state.phase === 'running'
  const activeIdx = running ? STEPS.findIndex((s) => s.stage === state.stage) : -1

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm" onClick={running ? undefined : onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Post to Instagram"
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet safe-bottom w-full max-w-lg rounded-t-[28px] border-t border-line-strong bg-obsidian-900 px-5 pt-2.5 pb-3"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/15" />
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[17px] font-semibold tracking-tight">
            {state.phase === 'done' ? 'Posted!' : destination === 'story' ? 'Post Story to Instagram' : 'Post to Instagram'}
          </h2>
          {!running && (
            <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full border border-line text-zinc-400">
              <X size={16} />
            </button>
          )}
        </div>

        {state.phase === 'confirm' && (
          <>
            <div className="flex gap-3">
              {preview && <img src={preview} alt="" className={`shrink-0 rounded-xl border border-line object-cover ${destination === 'story' ? 'h-36 w-[81px]' : 'h-28 w-[90px]'}`} />}
              <div className="min-w-0 flex-1 text-[13px]">
                <p className="text-zinc-400">
                  Publishing as a <b className="text-zinc-100">{destination === 'story' ? 'Story (24h)' : 'feed post'}</b> on{' '}
                  <b className="text-zinc-100">{BRAND.instagram}</b>. This is public right away.
                </p>
                {destination === 'feed' ? (
                  <p className="selectable mt-2 line-clamp-4 whitespace-pre-wrap text-zinc-500">{caption.trim() || <i>No caption</i>}</p>
                ) : (
                  <p className="mt-2 text-zinc-500">Stories don't show captions.</p>
                )}
              </div>
            </div>
            <button type="button" onClick={onConfirm} className="btn-fire mt-5 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-[15px] font-semibold active:scale-[0.985]">
              <Send size={17} /> Post now
            </button>
          </>
        )}

        {running && (
          <ol className="space-y-3 py-1">
            {STEPS.map((s, i) => {
              const done = i < activeIdx
              const active = i === activeIdx
              return (
                <li key={s.stage} className={`flex items-center gap-3 text-[14px] ${done ? 'text-zinc-400' : active ? 'text-white' : 'text-zinc-600'}`}>
                  <span className={`grid h-6 w-6 place-items-center rounded-full ${done ? 'bg-emerald-500/15 text-emerald-400' : active ? 'bg-fire-500/15 text-fire-500' : 'border border-line'}`}>
                    {done ? <Check size={13} /> : active ? <LoaderCircle size={13} className="animate-spin" /> : null}
                  </span>
                  {s.label}
                </li>
              )
            })}
            <p className="pt-1 text-[11px] text-zinc-600">Keep the app open until it's done.</p>
          </ol>
        )}

        {state.phase === 'done' && (
          <>
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] p-3.5 text-[14px] text-emerald-200">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-500/20 text-emerald-400">
                <Check size={16} />
              </span>
              Live on {BRAND.instagram}
            </div>
            {state.permalink && (
              <a href={state.permalink} target="_blank" rel="noreferrer" className="surface mt-3 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-[15px] font-semibold text-zinc-100">
                View on Instagram <ExternalLink size={15} />
              </a>
            )}
            <button type="button" onClick={onClose} className="mt-2 w-full py-3 text-[14px] text-zinc-400">
              Done
            </button>
          </>
        )}

        {state.phase === 'error' && (
          <>
            <div className="flex gap-2.5 rounded-2xl border border-red-500/25 bg-red-500/[0.07] p-3.5 text-[13px] leading-relaxed text-red-200">
              <CircleAlert size={16} className="mt-0.5 shrink-0 text-red-400" />
              <p className="selectable">{state.message}</p>
            </div>
            <div className="mt-4 flex gap-2">
              {state.isConfig ? (
                <button type="button" onClick={onOpenSettings} className="btn-fire flex flex-1 items-center justify-center gap-2 rounded-2xl py-3.5 text-[15px] font-semibold">
                  <SettingsIcon size={16} /> Open Settings
                </button>
              ) : (
                <button type="button" onClick={onRetry} className="btn-fire flex flex-1 items-center justify-center gap-2 rounded-2xl py-3.5 text-[15px] font-semibold">
                  <RotateCcw size={16} /> {state.canResume ? 'Retry publishing' : 'Try again'}
                </button>
              )}
            </div>
            {state.canResume && <p className="mt-2 text-center text-[11px] text-zinc-600">Retry reuses the uploaded poster, so it won't post twice.</p>}
          </>
        )}
      </div>
    </div>
  )
}
