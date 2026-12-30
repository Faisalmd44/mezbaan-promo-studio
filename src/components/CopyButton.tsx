import { Check, Copy, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { copyText } from '../lib/clipboard'

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')

  useEffect(() => {
    if (state === 'idle') return
    const t = setTimeout(() => setState('idle'), 1600)
    return () => clearTimeout(t)
  }, [state])

  const Icon = state === 'ok' ? Check : state === 'fail' ? X : Copy
  return (
    <button
      type="button"
      disabled={!text}
      onClick={async () => {
        setState((await copyText(text)) ? 'ok' : 'fail')
        navigator.vibrate?.(12)
      }}
      className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-semibold transition active:scale-95 disabled:opacity-40 ${
        state === 'ok'
          ? 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
          : state === 'fail'
            ? 'bg-red-500/15 text-red-400 ring-1 ring-red-500/30'
            : 'btn-fire'
      }`}
    >
      <Icon size={14} strokeWidth={2.4} />
      {state === 'ok' ? 'Copied' : state === 'fail' ? 'Failed' : label}
    </button>
  )
}
