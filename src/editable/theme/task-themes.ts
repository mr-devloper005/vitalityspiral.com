import type { CSSProperties } from 'react'
import type { TaskKey } from '@/lib/site-config'

/*
  Travial editorial task surfaces.

  One shared visual language (near-monochrome, Inter Tight display, cream
  accent). Only kicker + note copy varies per task. Kickers and notes for
  `listing` / `pdf` use the renamed display labels (Places · Field Notes).
*/

export type TaskTheme = {
  kicker: string
  note: string
  dark: boolean
  fontDisplay: string
  fontBody: string
  bg: string
  surface: string
  raised: string
  text: string
  muted: string
  line: string
  accent: string
  accentSoft: string
  onAccent: string
  glow: string
  radius: string
}

const DISPLAY_FONT = "'Inter Tight', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"
const BODY_FONT = "'Inter', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"

const base = {
  dark: false,
  fontDisplay: DISPLAY_FONT,
  fontBody: BODY_FONT,
  bg: '#ffffff',
  surface: '#ffffff',
  raised: '#fafafa',
  text: '#1d1729',
  muted: 'rgba(29, 23, 41, 0.68)',
  line: 'rgba(29, 23, 41, 0.10)',
  accent: '#1d1729',
  accentSoft: '#f3eee3',
  onAccent: '#ffffff',
  glow: 'rgba(29, 23, 41, 0.04)',
  radius: '20px',
} satisfies Omit<TaskTheme, 'kicker' | 'note'>

export const taskThemes: Record<TaskKey, TaskTheme> = {
  article: { ...base, kicker: 'Journal', note: 'Long reads, essays and expert perspective from the community.' },
  listing: { ...base, kicker: 'Places', note: 'Independent shops, studios and services worth visiting in person.' },
  classified: { ...base, kicker: 'Notices', note: 'Time-bound offers, requests, and quick-turn opportunities.' },
  image: { ...base, kicker: 'Gallery', note: 'A visual index of standout imagery from across the community.' },
  sbm: { ...base, kicker: 'Shelves', note: 'Curated resources and links kept for reference and re-reading.' },
  pdf: { ...base, kicker: 'Field Notes', note: 'Downloadable guides, reports and reference material — the working library.' },
  profile: { ...base, kicker: 'Contributors', note: 'The people and studios publishing across the community.' },
}

export function getTaskTheme(task: TaskKey): TaskTheme {
  return taskThemes[task] || taskThemes.article
}

export function taskThemeStyle(task: TaskKey): CSSProperties {
  const t = getTaskTheme(task)
  return {
    '--tk-bg': t.bg,
    '--tk-surface': t.surface,
    '--tk-raised': t.raised,
    '--tk-text': t.text,
    '--tk-muted': t.muted,
    '--tk-line': t.line,
    '--tk-accent': t.accent,
    '--tk-accent-soft': t.accentSoft,
    '--tk-on-accent': t.onAccent,
    '--tk-glow': t.glow,
    '--tk-radius': t.radius,
    '--slot4-accent': t.accent,
    '--slot4-accent-fill': t.accent,
    '--editable-font-display': t.fontDisplay,
    '--editable-font-body': t.fontBody,
    fontFamily: t.fontBody,
  } as CSSProperties
}
