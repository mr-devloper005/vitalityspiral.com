import type { CSSProperties } from 'react'

/*
  Design contract — Travial editorial system.

  Palette, container widths, section rhythm, radii, buttons, cards, motion —
  every downstream component reads from these tokens via CSS vars or the
  `dc` / `pal` maps. Change values here and the whole site follows.

  Aesthetic reference: https://travial-template.webflow.io/ — Inter Tight
  display + Inter body, near-monochrome (#1d1729 ink on #fff / #fafafa),
  100px pill buttons, borderless 20px-radius portrait cards, heavily
  asymmetric grids, full-bleed cinematic media, section padding that is
  intentionally asymmetric top-vs-bottom.
*/

export const editableRootStyle = {
  '--slot4-page-bg': '#ffffff',
  '--slot4-page-text': '#1d1729',
  '--slot4-panel-bg': '#fafafa',
  '--slot4-surface-bg': '#ffffff',
  '--slot4-muted-text': 'rgba(29, 23, 41, 0.68)',
  '--slot4-soft-muted-text': 'rgba(29, 23, 41, 0.42)',
  '--slot4-accent': '#1d1729',
  '--slot4-accent-fill': '#1d1729',
  '--slot4-accent-soft': '#f3eee3',
  '--slot4-on-accent': '#ffffff',
  '--slot4-dark-bg': '#1d1729',
  '--slot4-dark-text': '#ffffff',
  '--slot4-media-bg': '#efeae1',
  '--slot4-cream': '#f3eee3',
  '--slot4-warm': '#fafafa',
  '--slot4-lavender': '#ffffff',
  '--slot4-gray': '#fafafa',
  '--slot4-body-gradient': 'none',
  '--editable-page-bg': '#ffffff',
  '--editable-page-text': '#1d1729',
  '--editable-container': '1326px',
  '--editable-container-narrow': '1106px',
  '--editable-container-read': '720px',
  '--editable-border': 'rgba(29, 23, 41, 0.10)',
  '--editable-hairline': 'rgba(29, 23, 41, 0.16)',
  '--editable-nav-bg': '#ffffff',
  '--editable-nav-text': '#1d1729',
  '--editable-nav-active': '#1d1729',
  '--editable-nav-active-text': '#ffffff',
  '--editable-cta-bg': '#1d1729',
  '--editable-cta-text': '#ffffff',
  '--editable-search-bg': '#ffffff',
  '--editable-footer-bg': '#1d1729',
  '--editable-footer-text': '#ffffff',
} as CSSProperties

export const editablePalette = {
  pageBg: 'bg-[var(--slot4-page-bg)]',
  pageText: 'text-[var(--slot4-page-text)]',
  panelBg: 'bg-[var(--slot4-panel-bg)]',
  panelText: 'text-[var(--slot4-page-text)]',
  surfaceBg: 'bg-[var(--slot4-surface-bg)]',
  surfaceText: 'text-[var(--slot4-page-text)]',
  mutedText: 'text-[var(--slot4-muted-text)]',
  softMutedText: 'text-[var(--slot4-soft-muted-text)]',
  accentText: 'text-[var(--slot4-accent)]',
  accentBg: 'bg-[var(--slot4-accent-fill)]',
  accentSoftBg: 'bg-[var(--slot4-accent-soft)]',
  accentSoftText: 'text-[var(--slot4-accent-soft)]',
  onAccentText: 'text-[var(--slot4-on-accent)]',
  darkBg: 'bg-[var(--slot4-dark-bg)]',
  darkText: 'text-[var(--slot4-dark-text)]',
  mediaBg: 'bg-[var(--slot4-media-bg)]',
  creamBg: 'bg-[var(--slot4-cream)]',
  warmBg: 'bg-[var(--slot4-warm)]',
  lavenderBg: 'bg-[var(--slot4-lavender)]',
  grayBg: 'bg-[var(--slot4-gray)]',
  border: 'border-[var(--editable-border)]',
  hairline: 'border-[var(--editable-hairline)]',
  darkBorder: 'border-white/12',
  shadow: '',
  shadowStrong: '',
  overlay: 'bg-[linear-gradient(180deg,rgba(29,23,41,0.02),rgba(29,23,41,0.68))]',
} as const

const container = 'mx-auto w-full max-w-[var(--editable-container)] px-5 sm:px-8 lg:px-12'
const containerNarrow = 'mx-auto w-full max-w-[var(--editable-container-narrow)] px-5 sm:px-8 lg:px-12'
const containerRead = 'mx-auto w-full max-w-[var(--editable-container-read)] px-5 sm:px-6'

export const editableDesignContract = {
  shell: {
    page: `min-h-screen ${editablePalette.pageBg} ${editablePalette.pageText}`,
    section: container,
    sectionNarrow: containerNarrow,
    sectionRead: containerRead,
    bleed: 'w-full',
    // Asymmetric top/bottom rhythm — lifted directly from the reference.
    sectionY: 'pt-[80px] pb-[64px] sm:pt-[110px] sm:pb-[84px] lg:pt-[140px] lg:pb-[104px]',
    sectionYTight: 'pt-[56px] pb-[40px] sm:pt-[72px] sm:pb-[52px] lg:pt-[96px] lg:pb-[72px]',
    sectionYLoose: 'pt-[120px] pb-[92px] sm:pt-[160px] sm:pb-[128px] lg:pt-[195px] lg:pb-[170px]',
    // Chapter break — reference swaps to off-white on interior bands.
    chapterOffWhite: 'bg-[var(--slot4-warm)]',
    chapterCream: 'bg-[var(--slot4-cream)]',
    chapterDark: 'bg-[var(--slot4-dark-bg)] text-[var(--slot4-dark-text)]',
  },
  layout: {
    // Legacy alias kept for signature stability; downstream components already use it.
    safeGrid: 'grid gap-8 md:grid-cols-2 xl:grid-cols-3',
    // Asymmetric ratios from the reference CSS (never a plain 1fr 1fr 1fr).
    featureGrid: 'grid gap-12 lg:grid-cols-[.45fr_1fr] lg:items-center',
    editorialSplit: 'grid gap-10 lg:grid-cols-[.6fr_1fr] lg:items-start',
    portfolioGrid: 'grid gap-6 md:grid-cols-2 lg:grid-cols-[.6fr_.85fr_1.5fr_2fr] lg:items-end',
    triGrid: 'grid gap-8 lg:grid-cols-[1.03fr_1.35fr_1.7fr] lg:items-end',
    threeUp: 'grid gap-8 md:grid-cols-2 lg:grid-cols-3',
    rail: 'flex snap-x gap-6 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
    minRailCard: 'w-[280px] shrink-0 snap-start sm:w-[320px] lg:w-[360px]',
    splitHeader: 'flex flex-col gap-6 md:flex-row md:items-end md:justify-between',
  },
  type: {
    eyebrow: 'font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--slot4-page-text)]',
    eyebrowMuted: 'font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]',
    heroTitle:
      'editable-display font-medium leading-[1.02] tracking-[-0.02em] text-[clamp(3.25rem,7vw+0.5rem,6.5rem)]',
    display:
      'editable-display font-medium leading-[1.05] tracking-[-0.02em] text-[clamp(2.75rem,5vw,4.6875rem)]',
    sectionTitle:
      'editable-display font-medium leading-[1.06] tracking-[-0.015em] text-[clamp(2rem,3.6vw,3.75rem)]',
    subhead:
      'editable-display font-medium leading-[1.15] tracking-[-0.01em] text-[clamp(1.5rem,1.8vw,2.25rem)]',
    body: 'text-[17px] leading-[1.55] text-[var(--slot4-muted-text)]',
    bodyInk: 'text-[17px] leading-[1.55] text-[var(--slot4-page-text)]',
    emphasis:
      'editable-display italic font-medium leading-[1.2] tracking-[-0.005em] text-[clamp(1.5rem,2.2vw,2.25rem)] text-[var(--slot4-page-text)]',
    meta: 'font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--slot4-muted-text)]',
  },
  surface: {
    card: `overflow-hidden ${editablePalette.surfaceBg}`,
    soft: `rounded-[20px] ${editablePalette.warmBg}`,
    dark: `rounded-[20px] ${editablePalette.darkBg} ${editablePalette.darkText}`,
    panel: `rounded-[20px] ${editablePalette.warmBg} border ${editablePalette.border}`,
  },
  button: {
    primary:
      'inline-flex items-center justify-center gap-2 rounded-full bg-[var(--slot4-page-text)] px-7 py-3.5 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-on-accent)] transition-colors duration-300 hover:bg-[var(--slot4-cream)] hover:text-[var(--slot4-page-text)]',
    secondary:
      'inline-flex items-center justify-center gap-2 rounded-full border border-[var(--slot4-page-text)] bg-transparent px-7 py-3.5 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)] transition-colors duration-300 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-on-accent)]',
    accent:
      'inline-flex items-center justify-center gap-2 rounded-full bg-[var(--slot4-cream)] px-7 py-3.5 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)] transition-colors duration-300 hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-on-accent)]',
    ghost:
      'inline-flex items-center gap-2 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)] transition-transform duration-300 [&>svg]:transition-transform [&>svg]:duration-300 hover:[&>svg]:translate-x-1',
    onDark:
      'inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)] transition-colors duration-300 hover:bg-[var(--slot4-cream)]',
  },
  badge: {
    pill: 'inline-flex items-center gap-1.5 rounded-full border border-[var(--editable-border)] px-3 py-1 text-[11px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)]',
    accentPill: 'inline-flex items-center gap-1.5 rounded-full bg-[var(--slot4-page-text)] px-3 py-1 text-[11px] font-medium tracking-[0.02em] text-white',
    metaChip: 'inline-flex items-center gap-1.5 rounded-[3px] bg-[var(--slot4-cream)] px-2 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--slot4-page-text)]',
  },
  media: {
    frame: `relative overflow-hidden rounded-[10px] ${editablePalette.mediaBg}`,
    frameFull: `relative overflow-hidden ${editablePalette.mediaBg}`,
    frameTall: `relative overflow-hidden rounded-[10px] ${editablePalette.mediaBg}`,
    ratio: 'aspect-[4/5]',
    ratioSquare: 'aspect-square',
    ratioWide: 'aspect-[3/2]',
    ratioCinema: 'aspect-[21/9]',
    ratioPortrait: 'aspect-[3/4]',
  },
  motion: {
    lift: 'transition-all duration-500 [transition-timing-function:var(--ease-premium)]',
    fade: 'transition-opacity duration-300 [transition-timing-function:var(--ease-premium)] hover:opacity-80',
    zoom: 'transition-transform duration-700 [transition-timing-function:var(--ease-premium)] group-hover:scale-[1.04]',
    arrow: 'transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-1',
  },
} as const

export const aiLayoutRules = [
  'Every colour is a CSS var declared in editableRootStyle. Never hardcode #hex inside components.',
  'Grid default is asymmetric — .45fr 1fr, .6fr .85fr 1.5fr 2fr, or 1.03fr 1.35fr 1.7fr. 1fr 1fr 1fr is the exception, not the default.',
  'Section vertical padding is intentionally asymmetric top-vs-bottom (dc.shell.sectionY / sectionYTight / sectionYLoose).',
  'Break the container with dc.shell.bleed for full-bleed media bands; break the page rhythm with dc.shell.chapterOffWhite for an interior chapter swap.',
  'Buttons are pill (100px radius). Hover flips background/text — no lift, no shadow.',
  'Cards are borderless, no shadow. Portrait media, chip meta beneath, arrow slide on hover.',
  'Every transition uses var(--ease-premium). Set once in editable-global.css; never overridden per-component.',
  'Keep dynamic post fetching intact; do not replace posts with mock arrays.',
  'Use postHref() for all post links so task-specific routes keep working.',
] as const
