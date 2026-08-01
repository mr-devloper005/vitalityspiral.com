import type { TaskKey } from '@/lib/site-config'

export type TaskPageVoice = {
  eyebrow: string
  headline: string
  description: string
  filterLabel: string
  secondaryNote: string
  chips: string[]
}

export const taskPageVoices = {
  article: {
    eyebrow: 'Journal',
    headline: 'Long reads, essays and short reports from the community.',
    description: 'Editorial writing — thought-out, plainly written, no filler. Pieces run at the length the subject asks for.',
    filterLabel: 'Filter by topic',
    secondaryNote: 'Reading surfaces get whitespace, a comfortable measure, and no promotional decoration.',
    chips: ['Editorial', 'Long reads', 'Community voices'],
  },
  classified: {
    eyebrow: 'Notices',
    headline: 'Time-bound notices — offers, requests and quick opportunities.',
    description: 'Short, fast to scan, dated. Notices retire themselves when they age out.',
    filterLabel: 'Filter notices',
    secondaryNote: 'Prioritise plain summaries and a direct next step over decoration.',
    chips: ['Time-bound', 'Fast scan', 'Community notices'],
  },
  sbm: {
    eyebrow: 'Shelves',
    headline: 'Curated resources, kept for reference and re-reading.',
    description: 'A small set of links worth saving — tools, references, primers, one-page explainers.',
    filterLabel: 'Filter shelf',
    secondaryNote: 'Ordered as a shelf, not a feed. Titles matter more than thumbnails here.',
    chips: ['Reference', 'Shelves', 'Kept links'],
  },
  profile: {
    eyebrow: 'Contributors',
    headline: 'The people and studios publishing across the archive.',
    description: 'Contributor pages carry a short bio, the records they\'ve filed, and any field notes they\'ve authored.',
    filterLabel: 'Filter contributors',
    secondaryNote: 'Identity first, then the record trail — no vanity metrics.',
    chips: ['Contributors', 'Studios', 'Authors'],
  },
  pdf: {
    eyebrow: 'Field Notes',
    headline: 'Downloadable notes — guides, primers, small reports.',
    description:
      'Field notes are downloadable files with a filename, a size, and an updated date. They read as references, not articles — sized to print, structured to scan.',
    filterLabel: 'Filter by note type',
    secondaryNote: 'The note is the point. Preview it inline, download it, and take it with you.',
    chips: ['Downloadable', 'Versioned', 'Print-ready'],
  },
  listing: {
    eyebrow: 'Places',
    headline: 'A working directory of independent places worth visiting.',
    description:
      'Shops, studios, workshops and services — the sort of places that reward a visit. Each record carries an address, contact details, and the notes that mention it.',
    filterLabel: 'Filter by category',
    secondaryNote: 'Ordered to be scanned. Sort by category, verified status, or the last time a record was checked.',
    chips: ['Independent', 'Verified', 'Editor-checked'],
  },
  image: {
    eyebrow: 'Gallery',
    headline: 'Visual index — photographs from the archive.',
    description: 'A gallery view of standout imagery filed alongside records and notes.',
    filterLabel: 'Filter the gallery',
    secondaryNote: 'Image-forward layout — the picture leads, the caption follows.',
    chips: ['Gallery', 'Image-first', 'Editorial'],
  },
} satisfies Record<TaskKey, TaskPageVoice>
