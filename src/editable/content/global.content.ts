import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const globalContent = {
  site: {
    name: slot4BrandConfig.siteName,
    tagline: slot4BrandConfig.tagline || 'A directory and reference library',
    domain: slot4BrandConfig.domain,
    baseUrl: slot4BrandConfig.baseUrl,
  },
  nav: {
    tagline: 'Directory · Reference library',
    // Nav intentionally excludes any task-archive routes — task categories live
    // in the footer and on the home page, keeping the top bar quiet and
    // editorial per the brief.
    primaryLinks: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ],
    actions: {
      primary: { label: 'Submit', href: '/create' },
      secondary: { label: 'Search', href: '/search' },
    },
  },
  footer: {
    tagline: 'The directory and reference library',
    description:
      'A working index of independent places you can actually visit, and the field notes — guides, reports, primers — that make each one easier to understand before you go.',
    columns: [
      {
        title: 'Discover',
        links: [
          { label: 'Places', href: '/listings' },
          { label: 'Field Notes', href: '/pdf' },
          { label: 'Search everything', href: '/search' },
        ],
      },
      {
        title: 'Resources',
        links: [
          { label: 'About the project', href: '/about' },
          { label: 'How submissions work', href: '/create' },
          { label: 'Contact editors', href: '/contact' },
        ],
      },
      {
        title: 'Account',
        links: [
          { label: 'Sign in', href: '/login' },
          { label: 'Create an account', href: '/signup' },
          { label: 'Submit a record', href: '/create' },
        ],
      },
    ],
    bottomNote: 'Independent · community-reviewed · updated continuously.',
  },
  commonLabels: {
    readMore: 'Read the notes',
    viewAll: 'See everything',
    explore: 'Explore',
    latest: 'Latest',
    related: 'Related',
    published: 'Filed',
  },
} as const
