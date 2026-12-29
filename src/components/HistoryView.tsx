import { VIBES } from '../lib/brand'
import { HISTORY_LIMIT, type HistoryItem } from '../lib/storage'

interface Props {
  items: HistoryItem[]
  onOpen: (item: HistoryItem) => void
  onDelete: (id: string) => void
  onClear: () => void
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function HistoryView({ items, onOpen, onDelete, onClear }: Props) {
  if (items.length === 0) {
    return (
      <div className="mt-20 text-center text-stone-500">
        <p className="text-5xl">🗂️</p>
        <p className="mt-3 font-semibold text-stone-300">No saved promos yet</p>
        <p className="mt-1 text-sm">Your last {HISTORY_LIMIT} generations are saved here and work offline.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-stone-500">
          {items.length}/{HISTORY_LIMIT} saved · works offline
        </p>
        <button
          type="button"
          onClick={() => confirm('Delete all saved promos?') && onClear()}
          className="text-xs text-chili-500 underline"
        >
          Clear all
        </button>
      </div>

      {items.map((item) => {
        const vibe = VIBES.find((v) => v.id === item.vibe)
        return (
          <div key={item.id} className="flex items-stretch overflow-hidden rounded-2xl border border-ink-700 bg-ink-900">
            <button type="button" onClick={() => onOpen(item)} className="min-w-0 flex-1 px-4 py-3 text-left active:bg-ink-800">
              <p className="line-clamp-2 text-[15px] font-medium text-stone-100">{item.idea}</p>
              <p className="mt-1.5 text-xs text-stone-500">
                {formatDate(item.createdAt)} · {vibe?.emoji} {vibe?.label} · {item.provider === 'gemini' ? 'Gemini' : 'Groq'}
              </p>
            </button>
            <button
              type="button"
              aria-label="Delete"
              onClick={() => onDelete(item.id)}
              className="border-l border-ink-700 px-4 text-stone-500 active:bg-ink-800 active:text-chili-500"
            >
              🗑️
            </button>
          </div>
        )
      })}
    </div>
  )
}
