import type { TaskKey } from '@/lib/site-config'
import { SITE_CONFIG } from '@/lib/site-config'

/*
  Display-label override for the two task types that need renamed user-visible
  names on this build (Places · Field Notes). The underlying task keys
  ('listing', 'pdf') and route paths are untouched — only the string shown to
  visitors changes. Consumed by the shell footer, cards, archive/detail pages,
  and any user-facing surface. Anything not overridden falls back to the
  SITE_CONFIG label so future tasks stay compatible.
*/

const overrides: Partial<Record<TaskKey, { singular: string; plural: string }>> = {
  listing: { singular: 'Place', plural: 'Places' },
  pdf: { singular: 'Field Note', plural: 'Field Notes' },
}

export function taskDisplayLabel(key: TaskKey): string {
  return overrides[key]?.plural || SITE_CONFIG.tasks.find((t) => t.key === key)?.label || key
}

export function taskDisplaySingular(key: TaskKey): string {
  return overrides[key]?.singular || (SITE_CONFIG.tasks.find((t) => t.key === key)?.label || key).replace(/s$/i, '')
}

export function isRenamedTask(key: TaskKey): key is 'listing' | 'pdf' {
  return key === 'listing' || key === 'pdf'
}
