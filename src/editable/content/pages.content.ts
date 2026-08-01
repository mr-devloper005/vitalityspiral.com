import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const pagesContent = {
  home: {
    metadata: {
      title: 'Places to visit, notes to read before you go',
      description: 'A working directory of independent places and a growing library of field notes — guides, primers and reports you can download and take with you.',
      openGraphTitle: 'Places to visit, notes to read before you go',
      openGraphDescription: 'A directory of independent places and a downloadable library of field notes, kept honest by the people who actually use them.',
      keywords: ['local directory', 'independent places', 'reference library', 'downloadable guides', 'field notes'],
    },
    hero: {
      badge: 'Directory · Field Notes',
      title: ['Places to go,', 'notes to take with you.'],
      description:
        'A quietly maintained index of independent places worth visiting and a companion library of downloadable notes — guides, primers, reports — kept honest by the people who actually use them.',
      primaryCta: { label: 'Browse places', href: '/listings' },
      secondaryCta: { label: 'Open the field notes', href: '/pdf' },
      searchPlaceholder: 'Search places, notes, categories',
      focusLabel: 'Currently indexing',
      featureCardBadge: 'Featured this week',
      featureCardTitle: 'Every record here was submitted, checked, and filed by hand.',
      featureCardDescription:
        'No auto-scraped placeholders. If a place is listed, someone visited. If a note is filed, someone wrote it.',
    },
    intro: {
      badge: 'What this is',
      title: 'A directory of places, and the notes that go with them.',
      paragraphs: [
        'This is two things kept in one place. The first is a directory of independent shops, studios and services — places worth knowing about, described plainly. The second is a library of downloadable notes: field guides, primers, small reports, and reference material that makes each place easier to understand before you go.',
        'Records and notes stay linked. A record for a place carries the notes that mention it; a note points back to the places it covers. Moving between the two shouldn\'t feel like moving between two sites.',
        'Nothing is auto-generated. Nothing is padded. If a place is listed, someone visited. If a note is filed, someone wrote it.',
      ],
      sideBadge: 'How it runs',
      sidePoints: [
        'Every submission is reviewed by an editor before it goes live.',
        'Field notes are versioned — the file you download today is the current one.',
        'Places carry the notes that reference them; notes point back to the places they cover.',
        'Search reads across both — one query returns places and the notes about them.',
      ],
      primaryLink: { label: 'Browse the directory', href: '/listings' },
      secondaryLink: { label: 'Open the library', href: '/pdf' },
    },
    cta: {
      badge: 'Submit',
      title: 'Know a place worth listing, or have a note worth filing?',
      description:
        'Add a place to the directory or upload a note to the library. Both go through an editor before publishing — usually within a couple of days.',
      primaryCta: { label: 'Submit a record', href: '/create' },
      secondaryCta: { label: 'Talk to an editor', href: '/contact' },
    },
    taskSection: {
      heading: 'Latest {label}',
      descriptionSuffix: 'Recently filed, in the order they were added.',
    },
  },
  about: {
    badge: 'About the project',
    title: 'A small, hand-kept index — the kind of guide that used to sit on a shelf.',
    description: `${slot4BrandConfig.siteName} is a directory of independent places and a companion library of downloadable notes. It is run by people who use it themselves.`,
    paragraphs: [
      'The idea is simple: keep a working list of places that are actually worth visiting, and keep a matching library of notes — guides, primers, short reports — that make those places easier to understand.',
      'Everything here is reviewed by hand. Submissions from readers are welcome, but nothing is published until an editor has looked at it. Auto-scraped listings and machine-generated notes have no place in the archive.',
      'The site does not sell placement, does not run sponsored records, and does not accept payment for inclusion. If a record is here, it is here because someone thought it was worth being here.',
    ],
    values: [
      {
        title: 'Every record is checked by hand.',
        description:
          'Records go through an editor before they are published. Details that read wrong get corrected. Records that stop being true get retired.',
      },
      {
        title: 'Notes are versioned files, not blog posts.',
        description:
          'Field notes are downloadable files with a filename, a size, and an updated date. The one you download today is the current one.',
      },
      {
        title: 'Places and notes stay linked.',
        description:
          'A record for a place carries the notes that reference it. A note points back to the places it covers. Neither surface is an island.',
      },
    ],
  },
  contact: {
    eyebrow: `Contact ${slot4BrandConfig.siteName}`,
    title: 'Editors read every message. Most replies land inside two working days.',
    description:
      'Report an inaccurate record, suggest a place worth adding, ask a question about a field note, or start a conversation about a submission you\'d like to publish. Anything else — leads, partnerships, press — comes through the same inbox.',
    formTitle: 'Message the editors',
  },
  search: {
    metadata: {
      title: 'Search the directory and the library',
      description: 'One query, two surfaces — places from the directory and field notes from the library returned side by side.',
    },
    hero: {
      badge: 'Search',
      title: 'One query, two surfaces.',
      description:
        'Search returns places from the directory and field notes from the library together. Filter by type to narrow it down.',
      placeholder: 'Search places, notes, categories, contributors',
    },
    resultsTitle: 'Everything indexed on the site',
  },
  create: {
    metadata: {
      title: 'Submit a record',
      description: 'Add a place to the directory or file a note to the library. Editors review every submission by hand.',
    },
    locked: {
      badge: 'Sign in required',
      title: 'Sign in to file a submission.',
      description:
        'Editors need a stable account to route feedback and follow-ups. Sign in — or make an account in about a minute — and the submission workspace opens.',
    },
    hero: {
      badge: 'Submission workspace',
      title: 'Add a place, or file a note.',
      description:
        'Two paths. Add a place to the directory with the details a visitor would need. Or file a note — a guide, primer, report — to the library, uploaded as a file the archive can serve. Every submission is reviewed by an editor.',
    },
    formTitle: 'Submission details',
    submitLabel: 'Send to editors',
    successTitle: 'Submission received. An editor will be in touch.',
  },
  auth: {
    login: {
      metadataDescription: 'Sign in to your account to submit records and manage saved finds.',
      badge: 'Account',
      title: 'Welcome back.',
      description: 'Sign in to file a new submission, follow up on a record you sent in, or return to something you saved.',
      formTitle: 'Sign in',
      submitLabel: 'Sign in',
      noAccount: 'No account matched those details. Create one first, then sign in.',
      success: 'Signed in. One moment.',
      createCta: 'Create an account',
    },
    signup: {
      metadataDescription: 'Create an account to file submissions and save places and notes.',
      badge: 'New account',
      title: 'Make an account.',
      description:
        'Accounts unlock the submission workspace — filing a place to the directory or uploading a note to the library — plus a saved list of places and notes you want to return to.',
      formTitle: 'Create your account',
      submitLabel: 'Create account',
      passwordShort: 'Use at least 4 characters for the password.',
      success: 'Account created. One moment.',
      loginCta: 'Sign in',
    },
  },
  detailPages: {
    article: {
      relatedTitle: 'More from the journal',
      fallbackTitle: 'Journal entry',
    },
    listing: {
      relatedTitle: 'Nearby in the directory',
      fallbackTitle: 'Place',
    },
    image: {
      relatedTitle: 'More from the gallery',
      fallbackTitle: 'Gallery entry',
    },
    profile: {
      relatedTitle: 'Notes from this contributor',
      fallbackDescription: 'This contributor page will fill in as more records and notes are filed.',
      visitButton: 'Visit their site',
    },
  },
} as const
