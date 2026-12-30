import { Check, ChevronLeft, Download, LoaderCircle, RectangleVertical, RotateCcw, Send, Share2, Sparkles, Square, Stamp, WifiOff } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { BRAND } from '../lib/brand'
import { CAPTION_MAX, HASHTAG_MAX, PublishError, countHashtags, missingConfig, publishToInstagram, type Destination, type IgConfig } from '../lib/instagram'
import { canShare, downloadPoster, posterFilename, sharePoster, toJpegBlob, type SaveResult } from '../lib/posters/export'
import { renderPoster } from '../lib/posters/render'
import type { PosterFields, PosterTemplate, Ratio } from '../lib/posters/types'
import { PublishSheet, type PublishState } from './PublishSheet'
import { SectionLabel, Segmented, inputCls } from './ui'

interface Props {
  tpl: PosterTemplate
  fields: PosterFields
  ratio: Ratio
  onChange: (f: PosterFields) => void
  onRatio: (r: Ratio) => void
  onClose: () => void
  igConfig: IgConfig
  online: boolean
  caption: string
  latestCaption: string | null
  onCaption: (c: string) => void
  onOpenSettings: () => void
}

export function PosterEditor({
  tpl,
  fields,
  ratio,
  onChange,
  onRatio,
  onClose,
  igConfig,
  online,
  caption,
  latestCaption,
  onCaption,
  onOpenSettings,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [busy, setBusy] = useState<'download' | 'share' | null>(null)
  const [toast, setToast] = useState<SaveResult | null>(null)
  const shareable = canShare()

  // ---- Instagram ----
  const destination: Destination = ratio === 'story' ? 'story' : 'feed'
  const [publish, setPublish] = useState<PublishState | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const resumeRef = useRef<string | undefined>(undefined)
  const igReady = missingConfig(igConfig).length === 0
  const tagCount = countHashtags(caption)

  // Any change to the poster or caption means a half-finished upload is stale.
  useEffect(() => {
    resumeRef.current = undefined
  }, [tpl, fields, ratio, caption])

  function openPublish() {
    const c = canvasRef.current
    if (!c) return
    if (!igReady) {
      setPublish({ phase: 'error', message: `Set up Instagram Auto-Post in Settings first: ${missingConfig(igConfig).join(', ')}.`, canResume: false, isConfig: true })
      return
    }
    renderPoster(c, tpl, fields, ratio, 1)
    setPreview(c.toDataURL('image/jpeg', 0.6))
    setPublish({ phase: 'confirm' })
  }

  async function doPublish() {
    const c = canvasRef.current
    if (!c) return
    setPublish({ phase: 'running', stage: resumeRef.current ? 'processing' : 'uploading' })
    try {
      renderPoster(c, tpl, fields, ratio, 1)
      const image = await toJpegBlob(c)
      const res = await publishToInstagram({
        config: igConfig,
        image,
        filename: `mezbaan-${Date.now()}.jpg`,
        caption,
        destination,
        resumeCreationId: resumeRef.current,
        onStage: (stage) => setPublish({ phase: 'running', stage }),
      })
      resumeRef.current = undefined
      navigator.vibrate?.([20, 40, 20])
      setPublish({ phase: 'done', permalink: res.permalink })
    } catch (e) {
      const err = e instanceof PublishError ? e : new PublishError('publish', e instanceof Error ? e.message : String(e))
      resumeRef.current = err.creationId
      setPublish({ phase: 'error', message: err.message, canResume: !!err.creationId, isConfig: err.step === 'config' })
    }
  }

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

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-56">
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

          {destination === 'feed' ? (
            <div>
              <SectionLabel
                right={
                  latestCaption && latestCaption !== caption ? (
                    <button type="button" onClick={() => onCaption(latestCaption)} className="flex items-center gap-1 text-[11px] font-medium text-fire-500">
                      <Sparkles size={12} /> Use latest generated
                    </button>
                  ) : undefined
                }
              >
                Instagram caption
              </SectionLabel>
              <textarea
                value={caption}
                onChange={(e) => onCaption(e.target.value)}
                rows={5}
                placeholder="Paste a caption, or generate one in the Create tab"
                className={`${inputCls} resize-none text-[14px] leading-relaxed`}
              />
              <p className="mt-1.5 flex justify-between text-[11px] text-zinc-600">
                <span className={tagCount > HASHTAG_MAX ? 'text-red-400' : ''}>
                  {tagCount}/{HASHTAG_MAX} hashtags
                </span>
                <span className={caption.length > CAPTION_MAX ? 'text-red-400' : ''}>
                  {caption.length}/{CAPTION_MAX}
                </span>
              </p>
            </div>
          ) : (
            <p className="rounded-2xl border border-line bg-obsidian-950/60 p-3 text-[12px] leading-relaxed text-zinc-500">
              9:16 posters are posted to Instagram as a <span className="text-zinc-300">Story</span> (no caption). Switch to 4:5 to post to the feed with a caption.
            </p>
          )}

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
      <div className="safe-bottom glass fixed inset-x-0 bottom-0 z-10 border-x-0 border-b-0 px-4 pt-3 shadow-[0_-12px_40px_-12px_rgba(0,0,0,0.8)]">
        {toast && (
          <div
            className={`absolute inset-x-4 -top-12 mx-auto flex max-w-lg items-center justify-center gap-2 rounded-xl px-3 py-2 text-[13px] font-medium ${
              toast.ok ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30' : 'bg-red-500/15 text-red-300 ring-1 ring-red-500/30'
            }`}
          >
            {toast.ok && <Check size={14} />} {toast.message}
          </div>
        )}
        <button
          type="button"
          onClick={openPublish}
          disabled={!online || !!busy || publish?.phase === 'running'}
          className="btn-fire mx-auto mb-2.5 flex h-[52px] w-full max-w-lg items-center justify-center gap-2 rounded-2xl text-[15px] font-semibold active:scale-[0.985] disabled:opacity-40 disabled:shadow-none"
        >
          {online ? <Send size={17} /> : <WifiOff size={17} />}
          {!online ? 'Post to Instagram needs internet' : destination === 'story' ? 'Post Story to Instagram' : 'Post to Instagram'}
        </button>
        <div className="mx-auto flex max-w-lg gap-2.5 pb-1">
          {shareable && (
            <button
              type="button"
              onClick={() => run('share')}
              disabled={!!busy}
              className="btn-outline flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl text-[14px] font-semibold active:scale-[0.98] disabled:opacity-50"
            >
              {busy === 'share' ? <LoaderCircle size={18} className="animate-spin" /> : <Share2 size={18} />}
              Share
            </button>
          )}
          <button
            type="button"
            onClick={() => run('download')}
            disabled={!!busy}
            className="btn-outline flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl text-[14px] font-semibold active:scale-[0.98] disabled:opacity-50"
          >
            {busy === 'download' ? <LoaderCircle size={18} className="animate-spin" /> : <Download size={18} />}
            Download PNG
          </button>
        </div>
      </div>

      {publish && (
        <PublishSheet
          state={publish}
          destination={destination}
          caption={caption}
          preview={preview}
          onConfirm={doPublish}
          onRetry={doPublish}
          onOpenSettings={() => {
            setPublish(null)
            onOpenSettings()
          }}
          onClose={() => setPublish(null)}
        />
      )}
    </div>
  )
}
