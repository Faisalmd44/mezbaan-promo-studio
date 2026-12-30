import type { Ctx } from './canvas'

export type Ratio = 'story' | 'post'
export type Category = 'Burgers' | 'Pizza' | 'Combos' | 'Late Night' | 'Offers'
export const CATEGORIES: ('All' | Category)[] = ['All', 'Burgers', 'Pizza', 'Combos', 'Late Night', 'Offers']

export interface PosterFields {
  headline: string
  offer: string
  subtext: string
}

export interface Layout {
  W: number
  H: number
  story: boolean
  pad: number
  cx: number
  /** Content area (excludes the branding stamp and Instagram's story UI zones). */
  top: number
  bottom: number
  avail: number
  /** Branding stamp block. */
  stampTop: number
  stampBottom: number
}

export interface StampTheme {
  fg: string
  muted: string
  accent: string
  line: string
  panel?: string
}

export interface PosterTemplate {
  id: string
  name: string
  categories: Category[]
  defaults: PosterFields
  stamp: StampTheme
  draw: (ctx: Ctx, L: Layout, f: PosterFields) => void
}

export const SIZES: Record<Ratio, { w: number; h: number; label: string }> = {
  story: { w: 1080, h: 1920, label: '9:16 Story' },
  post: { w: 1080, h: 1350, label: '4:5 Post' },
}
