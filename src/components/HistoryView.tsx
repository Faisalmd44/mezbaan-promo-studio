import { ChevronRight, History, Trash2 } from 'lucide-react'
import { VIBES } from '../lib/brand'
import { HISTORY_LIMIT, type HistoryItem } from '../lib/storage'
import { SectionLabel } from './ui'

interface Props {
  items: HistoryItem[]
  onOpen: (item: HistoryItem) => void
  onDelete: (id: string) => void
  onClear: () => void
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}

export function HistoryView({ items, onOpen, onDelete, onClear }: Props) {
  if (items.length === 0) {
    return (
      <div className="mt-24 flex flex-col items-center text-center">
        <div className="surface grid h-14 w-14 place-items-center rounded-2xl text-zinc-500">
          <History size={24} />
        </div>
        <p className="mt-4 font-semibold text-zinc-200">No saved promos yet</p>
        <p className="mt-1 max-w-[16rem] text-sm text-zinc-500">
          Your last {HISTORY_LIMIT} generations are kept here and open without internet.
        </p>
      </div>
    )
  }

  return (
    <div>
      <SectionLabel
        right={
          <button
            type="button"
            onClick={() => confirm('Delete all saved promos?') && onClear()}
            className="text-xs font-medium text-zinc-500 active:text-red-400"
          >
            Clear all
          </button>
        }
      >
        {items.length}/{HISTORY_LIMIT} saved · offline
      </SectionLabel>

      <div className="surface divide-y divide-line overflow-hidden rounded-3xl">
        {items.map((item) => {
          const vibe = VIBES.find((v) => v.id === item.vibe)
          return (
            <div key={item.id} className="flex items-stretch">
              <button
                type="button"
                onClick={() => onOpen(item)}
                className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 text-left active:bg-white/[0.03]"
              >
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[14px] font-medium leading-snug text-zinc-100">{item.idea}</p>
                  <p className="mt-1 text-[11px] text-zinc-500">
                    {formatDate(item.createdAt)} · {vibe?.short} · {item.provider === 'gemini' ? 'Gemini' : 'Groq'}
                  </p>
                </div>
                <ChevronRight size={16} className="shrink-0 text-zinc-600" />
              </button>
              <button
                type="button"
                aria-label="Delete"
                onClick={() => onDelete(item.id)}
                className="px-4 text-zinc-600 active:bg-white/[0.03] active:text-red-400"
              >
                <Trash2 size={16} />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
