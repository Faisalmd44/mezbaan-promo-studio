import { CloudRain, Flame, Gamepad2, Moon, Pizza, Sandwich, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { PresetIcon } from '../lib/brand'

export const PRESET_ICONS: Record<PresetIcon, LucideIcon> = {
  rain: CloudRain,
  fries: Sandwich,
  pizza: Pizza,
  gaming: Gamepad2,
  moon: Moon,
}

export function SectionLabel({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-2.5 flex items-center justify-between">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">{children}</p>
      {right}
    </div>
  )
}

/** Brand logo from public/logo.png, with a gradient flame fallback if the file is missing. */
export function Logo({ size = 36 }: { size?: number }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div
        className="btn-fire grid shrink-0 place-items-center rounded-[10px]"
        style={{ width: size, height: size }}
        aria-hidden
      >
        <Flame size={size * 0.55} strokeWidth={2.2} />
      </div>
    )
  }
  return (
    <img
      src="./logo.png"
      alt="Mezbaan Promo Studio"
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className="shrink-0 rounded-[10px] border border-line object-cover"
      style={{ width: size, height: size }}
    />
  )
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  size = 'md',
}: {
  value: T
  options: { value: T; label: string; icon?: LucideIcon }[]
  onChange: (v: T) => void
  size?: 'sm' | 'md'
}) {
  return (
    <div
      role="radiogroup"
      className="grid gap-1 rounded-2xl border border-line bg-obsidian-950/60 p-1"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((o) => {
        const active = o.value === value
        const Icon = o.icon
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`flex items-center justify-center gap-1.5 rounded-xl font-medium transition ${
              size === 'sm' ? 'py-2 text-xs' : 'py-2.5 text-[13px]'
            } ${
              active
                ? 'bg-obsidian-700 text-white shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_0_0_1px_rgba(255,255,255,0.08)]'
                : 'text-zinc-500 active:text-zinc-300'
            }`}
          >
            {Icon && <Icon size={15} className={active ? 'text-fire-500' : ''} strokeWidth={2} />}
            <span className="truncate">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export const inputCls =
  'w-full rounded-2xl border border-line bg-obsidian-950/70 px-4 py-3 text-[15px] text-zinc-100 placeholder:text-zinc-600 outline-none transition focus:border-fire-500/60 focus:ring-4 focus:ring-fire-500/10'
