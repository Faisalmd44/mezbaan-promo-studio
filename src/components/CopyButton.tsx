import { useEffect, useState } from 'react'
import { copyText } from '../lib/clipboard'

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')

  useEffect(() => {
    if (state === 'idle') return
    const t = setTimeout(() => setState('idle'), 1600)
    return () => clearTimeout(t)
  }, [state])

  return (
    <button
      type="button"
      disabled={!text}
      onClick={async () => {
        setState((await copyText(text)) ? 'ok' : 'fail')
        navigator.vibrate?.(15)
      }}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95 disabled:opacity-40 ${
        state === 'ok'
          ? 'bg-emerald-500 text-white'
          : state === 'fail'
            ? 'bg-chili-600 text-white'
            : 'fire-gradient text-white shadow-md shadow-fire-600/30'
      }`}
    >
      {state === 'ok' ? '✓ Copied' : state === 'fail' ? 'Copy failed' : `📋 ${label}`}
    </button>
  )
}
