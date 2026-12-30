import { DEFAULT_MENU, type Vibe } from './brand'
import type { PromoSections } from './parse'
import type { PosterFields, Ratio } from './posters/types'

export type Provider = 'gemini' | 'groq'

export interface Settings {
  provider: Provider
  geminiKey: string
  groqKey: string
  geminiModel: string
  groqModel: string
  menu: string
  // Instagram Auto-Post
  igUserId: string
  igAccessToken: string
  supabaseUrl: string
  supabaseAnonKey: string
  supabaseBucket: string
}

export interface HistoryItem {
  id: string
  createdAt: number
  idea: string
  vibe: Vibe
  provider: Provider
  model: string
  sections: PromoSections
  raw: string
}

const SETTINGS_KEY = 'mezbaan.settings.v1'
const HISTORY_KEY = 'mezbaan.history.v1'
export const HISTORY_LIMIT = 20

export const DEFAULT_SETTINGS: Settings = {
  provider: 'gemini',
  geminiKey: '',
  groqKey: '',
  geminiModel: 'gemini-3.5-flash-lite',
  groqModel: 'llama-3.3-70b-versatile',
  menu: DEFAULT_MENU,
  igUserId: '17841477887581467',
  igAccessToken: '',
  supabaseUrl: '',
  supabaseAnonKey: '',
  supabaseBucket: 'posters',
}

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false // quota exceeded or storage disabled
  }
}

// Models Google has deprecated; saved settings using them move to the current default.
const RETIRED_GEMINI = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash']

export function loadSettings(): Settings {
  const s = { ...DEFAULT_SETTINGS, ...read<Partial<Settings>>(SETTINGS_KEY, {}) }
  if (RETIRED_GEMINI.includes(s.geminiModel.trim())) s.geminiModel = DEFAULT_SETTINGS.geminiModel
  return s
}

export function saveSettings(s: Settings): boolean {
  return write(SETTINGS_KEY, s)
}

export function loadHistory(): HistoryItem[] {
  const h = read<HistoryItem[]>(HISTORY_KEY, [])
  return Array.isArray(h) ? h.slice(0, HISTORY_LIMIT) : []
}

export function saveHistory(items: HistoryItem[]): boolean {
  return write(HISTORY_KEY, items.slice(0, HISTORY_LIMIT))
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

// Poster Studio: remember text edits per template and the last chosen aspect ratio.
const POSTERS_KEY = 'mezbaan.posters.v1'

export interface PosterState {
  ratio: Ratio
  edits: Record<string, PosterFields>
  /** Last caption typed in the Quick Editor for Instagram posting. */
  caption?: string
}

export function loadPosterState(): PosterState {
  const s = read<Partial<PosterState>>(POSTERS_KEY, {})
  return { ratio: s.ratio === 'post' ? 'post' : 'story', edits: s.edits && typeof s.edits === 'object' ? s.edits : {}, caption: typeof s.caption === 'string' ? s.caption : undefined }
}

export function savePosterState(s: PosterState): boolean {
  return write(POSTERS_KEY, s)
}
