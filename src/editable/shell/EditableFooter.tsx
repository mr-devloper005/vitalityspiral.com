'use client'

import { Children } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent } from '@/editable/content/global.content'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { taskDisplayLabel } from '@/editable/content/task-labels'

/*
  Editorial multi-column footer on the deep-indigo dark surface.

  - Above the columns: an oversized display sentence + one pill CTA (matches
    the reference's footer-CTA treatment).
  - Column ratio 1.4fr .8fr .8fr .8fr — brand block gets the widest column.
  - Discovery column carries the renamed task labels (Places · Field Notes)
    via `taskDisplayLabel`, so the underlying task keys stay `listing`/`pdf`.
  - Bottom: dynamic copyright + oversized brand wordmark that reads as a
    typographic anchor, matching the reference's giant-brand footer motif.
*/

export function EditableFooter() {
  const year = new Date().getFullYear()
  const { session, logout } = useEditableLocalAuthSession()
  const taskLinks = SITE_CONFIG.tasks
    .filter((task) => task.enabled)
    .map((task) => ({ key: task.key, label: taskDisplayLabel(task.key), href: task.route }))

  const resources = [
    { label: 'About the project', href: '/about' },
    { label: 'Editorial standards', href: '/about' },
    { label: 'Talk to editors', href: '/contact' },
  ]

  const account = session
    ? [
        { label: 'Submit a record', href: '/create' },
        { label: 'Search the index', href: '/search' },
        { label: 'Sign out', href: '#', onClick: logout as (() => void) | undefined },
      ]
    : [
        { label: 'Sign in', href: '/login' },
        { label: 'Create an account', href: '/signup' },
        { label: 'Submit a record', href: '/create' },
      ]

  return (
    <footer className="bg-[var(--slot4-dark-bg)] text-[var(--slot4-dark-text)]">
      {/* Footer CTA — oversized display sentence + one pill button */}
      <section className="border-b border-white/12">
        <div className="mx-auto grid w-full max-w-[var(--editable-container)] items-end gap-10 px-5 pt-[80px] pb-[64px] sm:px-8 md:grid-cols-[1fr_auto] md:pt-[120px] md:pb-[92px] lg:px-12">
          <h2 className="editable-display text-[clamp(2.5rem,5vw,4.6875rem)] font-medium leading-[1.02] tracking-[-0.02em] text-white">
            Know a place worth listing, or a note worth filing?
          </h2>
          <Link
            href="/create"
            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)] transition-colors duration-300 hover:bg-[var(--slot4-cream)]"
          >
            Send it in <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Columns */}
      <div className="mx-auto grid w-full max-w-[var(--editable-container)] gap-12 px-5 pt-16 pb-12 sm:px-8 md:grid-cols-[1.4fr_.8fr_.8fr_.8fr] lg:px-12">
        <div>
          <Link href="/" className="editable-display inline-block text-[28px] font-medium tracking-[-0.01em] text-white">
            {SITE_CONFIG.name}
          </Link>
          <p className="mt-6 max-w-md text-[15px] leading-[1.65] text-white/70">
            {globalContent.footer?.description}
          </p>
          <p className="editable-mono mt-8 text-[11px] uppercase tracking-[0.22em] text-white/50">
            {globalContent.footer?.bottomNote}
          </p>
        </div>

        <FooterColumn title="Discover">
          {taskLinks.map((link) => (
            <FooterLink key={link.key} href={link.href}>{link.label}</FooterLink>
          ))}
          <FooterLink href="/search">Search everything</FooterLink>
        </FooterColumn>

        <FooterColumn title="Resources">
          {resources.map((link) => (
            <FooterLink key={link.href + link.label} href={link.href}>{link.label}</FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Account">
          {account.map((link) => {
            if ('onClick' in link && link.onClick) {
              return (
                <button
                  key={link.label}
                  type="button"
                  onClick={link.onClick}
                  className="group inline-flex items-center gap-1 text-left text-[14px] font-medium text-white/70 transition-colors duration-300 hover:text-white"
                >
                  {link.label}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              )
            }
            return <FooterLink key={link.href + link.label} href={link.href}>{link.label}</FooterLink>
          })}
        </FooterColumn>
      </div>

      {/* Giant brand wordmark — the reference's oversized footer anchor */}
      <div className="mx-auto w-full max-w-[var(--editable-container)] px-5 sm:px-8 lg:px-12">
        <div
          aria-hidden
          className="editable-display select-none overflow-hidden whitespace-nowrap pb-4 text-[clamp(4rem,18vw,17rem)] font-medium leading-[0.85] tracking-[-0.04em] text-white/8"
        >
          {SITE_CONFIG.name}
        </div>
      </div>

      <div className="border-t border-white/12">
        <div className="mx-auto flex w-full max-w-[var(--editable-container)] flex-col items-start justify-between gap-3 px-5 py-6 text-[11px] uppercase tracking-[0.16em] text-white/50 sm:flex-row sm:items-center sm:px-8 lg:px-12">
          <span className="editable-mono">© {year} · {SITE_CONFIG.name} · All records under review.</span>
          <span className="editable-mono flex flex-wrap gap-6">
            <Link href="/about" className="transition-colors duration-300 hover:text-white">Editorial policy</Link>
            <Link href="/contact" className="transition-colors duration-300 hover:text-white">Report a record</Link>
          </span>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  // Children.toArray flattens nested arrays (e.g. one map() result plus a sibling link),
  // so every FooterLink gets its own <li> instead of collapsing into a single row.
  return (
    <div>
      <h3 className="editable-mono text-[11px] font-medium uppercase tracking-[0.22em] text-white/50">{title}</h3>
      <ul className="mt-6 grid gap-3">
        {Children.toArray(children).map((child, i) => (
          <li key={i}>{child}</li>
        ))}
      </ul>
    </div>
  )
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-1 text-[14px] font-medium text-white/70 transition-colors duration-300 hover:text-white"
    >
      {children}
      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 [transition-timing-function:var(--ease-premium)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </Link>
  )
}
