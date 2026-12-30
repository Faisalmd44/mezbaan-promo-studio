import { History, LayoutTemplate, Sparkles, type LucideIcon } from 'lucide-react'

export type Tab = 'create' | 'templates' | 'history'

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'create', label: 'Create', icon: Sparkles },
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'history', label: 'History', icon: History },
]

export function BottomNav({ tab, onTab, historyCount }: { tab: Tab; onTab: (t: Tab) => void; historyCount: number }) {
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-obsidian-950/80 backdrop-blur-xl">
      <div className="mx-auto grid max-w-lg grid-cols-3 px-2 pt-1.5">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTab(id)}
              aria-current={active ? 'page' : undefined}
              className="relative flex flex-col items-center gap-1 py-1.5"
            >
              <span
                className={`relative grid h-8 w-14 place-items-center rounded-full transition ${
                  active ? 'bg-fire-500/12 text-fire-500' : 'text-zinc-500'
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.3 : 1.9} />
                {id === 'history' && historyCount > 0 && (
                  <span className="absolute -top-0.5 right-1.5 min-w-4 rounded-full bg-obsidian-700 px-1 text-center text-[9px] leading-4 font-semibold text-zinc-300 ring-2 ring-obsidian-950">
                    {historyCount}
                  </span>
                )}
              </span>
              <span className={`text-[11px] font-medium ${active ? 'text-white' : 'text-zinc-500'}`}>{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
