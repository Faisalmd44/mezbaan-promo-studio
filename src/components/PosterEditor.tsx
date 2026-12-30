import { Check, ChevronLeft, Download, LoaderCircle, RectangleVertical, RotateCcw, Share2, Square, Stamp } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { BRAND } from '../lib/brand'
import { canShare, downloadPoster, posterFilename, sharePoster, type SaveResult } from '../lib/posters/export'
import { renderPoster } from '../lib/posters/render'
import type { PosterFields, PosterTemplate, Ratio } from '../lib/posters/types'
import { SectionLabel, Segmented, inputCls } from './ui'

interface Props {
  tpl: PosterTemplate
  fields: PosterFields
  ratio: Ratio
  onChange: (f: PosterFields) => void
  onRatio: (r: Ratio) => void
  onClose: () => void
}

export function PosterEditor({ tpl, fields, ratio, onChange, onRatio, onClose }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [busy, setBusy] = useState<'download' | 'share' | null>(null)
  const [toast, setToast] = useState<SaveResult | null>(null)
  const shareable = canShare()

  useEffect(() => {
    const id = requestAnimationFrame(() => canvasRef.current && renderPoster(canvasRef.current, tpl, fields, ratio, 1))
    return () => cancelAnimationFrame(id)
  }, [tpl, fields, ratio])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  // Android back gesture / browser back closes the editor instead of leaving the app.
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  const pushed = useRef(false)
  useEffect(() => {
    if (!pushed.current) {
      history.pushState({ editor: true }, '')
      pushed.current = true
    }
    const onPop = () => onCloseRef.current()
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  const close = () => history.back()

  async function run(kind: 'download' | 'share') {
    const c = canvasRef.current
    if (!c || busy) return
    setBusy(kind)
    renderPoster(c, tpl, fields, ratio, 1) // make sure the canvas is current
    const name = posterFilename(tpl.id, ratio === 'story' ? '9x16' : '4x5')
    const res = kind === 'download' ? await downloadPoster(c, name) : await sharePoster(c, name)
    setBusy(null)
    if (res.message) setToast(res)
  }

  const set = (k: keyof PosterFields) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange({ ...fields, [k]: e.target.value })

  return (
    <div className="animate-sheet fixed inset-0 z-40 flex flex-col bg-obsidian-950">
      <header className="safe-top glass flex items-center gap-2 border-x-0 border-t-0 px-2 pb-2">
        <button type="button" onClick={close} className="grid h-10 w-10 place-items-center rounded-xl text-zinc-300 active:bg-white/5" aria-label="Back">
          <ChevronLeft size={22} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold">{tpl.name}</p>
          <p className="text-[11px] text-zinc-500">Quick Editor</p>
        </div>
        <button
          type="button"
          onClick={() => onChange(tpl.defaults)}
          className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-400 active:bg-white/5"
        >
          <RotateCcw size={14} /> Reset
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-40">
        <div className="mx-auto flex justify-center">
          <canvas
            ref={canvasRef}
            className={`rounded-2xl border border-line shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] ${
              ratio === 'story' ? 'aspect-[9/16] h-[52dvh]' : 'aspect-[4/5] w-full max-w-[22rem]'
            }`}
          />
        </div>

        <div className="mx-auto mt-5 max-w-lg space-y-5">
          <Segmented
            value={ratio}
            onChange={onRatio}
            options={[
              { value: 'story', label: '9:16 Story', icon: RectangleVertical },
              { value: 'post', label: '4:5 Post', icon: Square },
            ]}
          />

          <div className="space-y-3">
            <div>
              <SectionLabel>Headline</SectionLabel>
              <input value={fields.headline} onChange={set('headline')} className={inputCls} maxLength={60} />
            </div>
            <div>
              <SectionLabel>Price / Offer</SectionLabel>
              <input value={fields.offer} onChange={set('offer')} className={inputCls} maxLength={60} />
              <p className="mt-1.5 text-[11px] text-zinc-600">
                Slash an old price with tildes, e.g. <span className="font-mono text-zinc-400">~₹249~ ₹199</span>
              </p>
            </div>
            <div>
              <SectionLabel>Subtext</SectionLabel>
              <textarea value={fields.subtext} onChange={set('subtext')} rows={2} className={`${inputCls} resize-none`} maxLength={120} />
            </div>
          </div>

          <div className="surface flex items-start gap-3 rounded-2xl p-3.5">
            <Stamp size={16} className="mt-0.5 shrink-0 text-fire-500" />
            <p className="text-[12px] leading-relaxed text-zinc-500">
              Auto-stamped on every poster: <span className="text-zinc-300">{BRAND.instagram}</span> ·{' '}
              <span className="text-zinc-300">WhatsApp {BRAND.whatsapp}</span> · {BRAND.hours.split(' (')[0]} · {BRAND.website}
            </p>
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="safe-bottom glass fixed inset-x-0 bottom-0 border-x-0 border-b-0 px-4 pt-3">
        {toast && (
          <div
            className={`absolute inset-x-4 -top-12 mx-auto flex max-w-lg items-center justify-center gap-2 rounded-xl px-3 py-2 text-[13px] font-medium ${
              toast.ok ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30' : 'bg-red-500/15 text-red-300 ring-1 ring-red-500/30'
            }`}
          >
            {toast.ok && <Check size={14} />} {toast.message}
          </div>
        )}
        <div className="mx-auto flex max-w-lg gap-2 pb-1">
          {shareable && (
            <button
              type="button"
              onClick={() => run('share')}
              disabled={!!busy}
              className="surface flex flex-1 items-center justify-center gap-2 rounded-2xl py-3.5 text-[15px] font-semibold text-zinc-200 active:scale-[0.98] disabled:opacity-50"
            >
              {busy === 'share' ? <LoaderCircle size={18} className="animate-spin" /> : <Share2 size={18} />}
              Share
            </button>
          )}
          <button
            type="button"
            onClick={() => run('download')}
            disabled={!!busy}
            className="btn-fire flex flex-[2] items-center justify-center gap-2 rounded-2xl py-3.5 text-[15px] font-semibold active:scale-[0.98] disabled:opacity-50"
          >
            {busy === 'download' ? <LoaderCircle size={18} className="animate-spin" /> : <Download size={18} />}
            Download PNG
          </button>
        </div>
      </div>
    </div>
  )
}
