'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Search, X } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

/*
  Editorial floating pill navbar.

  - No task-archive links whatsoever (`Places`, `Field Notes`, etc. live in the
    footer and on the home page). Only About + Contact appear as text links,
    with search and auth actions on the right.
  - Floats above the page on load (max-width pill, subtle border) and gains a
    hairline underline + tighter padding on scroll — matching the reference's
    scroll-state transition.
  - Mobile menu is a full-screen panel with a slide-in.
*/

const STATIC_LINKS = [
  { label: 'About', href: '/about' },
  { label: 'Search', href: '/search' },
  { label: 'Contact', href: '/contact' },
]

export function EditableNavbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const { session, logout } = useEditableLocalAuthSession()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  return (
    <header className="sticky top-0 z-50">
      <div
        className={`w-full bg-[var(--slot4-page-bg)]/92 backdrop-blur-md transition-all duration-500 [transition-timing-function:var(--ease-premium)] ${
          scrolled ? 'border-b border-[var(--editable-border)]' : 'border-b border-transparent'
        }`}
      >
        <nav
          className={`mx-auto flex w-full max-w-[var(--editable-container)] items-center justify-between gap-6 px-5 transition-all duration-500 [transition-timing-function:var(--ease-premium)] sm:px-8 lg:px-12 ${
            scrolled ? 'h-[68px]' : 'h-[88px]'
          }`}
        >
          <Link href="/" className="flex shrink-0 items-baseline gap-2">
            <img src="/favicon.png" alt="Logo" className="h-6 w-6" />
            <span className="editable-display text-[22px] font-medium tracking-[-0.01em] text-[var(--slot4-page-text)]">
              {SITE_CONFIG.name}
              
            </span>
            
            <span className="editable-mono hidden text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)] sm:inline">
              — index
              
            </span>
          </Link>

          <div className="hidden items-center gap-9 md:flex">
            {STATIC_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`group relative text-[13px] font-medium tracking-[0.02em] transition-colors duration-300 ${
                    active ? 'text-[var(--slot4-page-text)]' : 'text-[var(--slot4-muted-text)] hover:text-[var(--slot4-page-text)]'
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-500 [transition-timing-function:var(--ease-premium)] group-hover:scale-x-100 ${
                      active ? 'scale-x-100' : ''
                    }`}
                  />
                </Link>
              )
            })}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/search"
              aria-label="Search"
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-[var(--editable-border)] text-[var(--slot4-page-text)] transition-colors duration-300 hover:bg-[var(--slot4-page-text)] hover:text-white sm:inline-flex"
            >
              <Search className="h-4 w-4" />
            </Link>

            {session ? (
              <>
                <Link
                  href="/create"
                  className="hidden rounded-full bg-[var(--slot4-page-text)] px-5 py-2.5 text-[13px] font-medium tracking-[0.02em] text-white transition-colors duration-300 hover:bg-[var(--slot4-cream)] hover:text-[var(--slot4-page-text)] sm:inline-flex"
                >
                  Submit
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="hidden text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-muted-text)] transition-colors duration-300 hover:text-[var(--slot4-page-text)] md:inline-flex"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-muted-text)] transition-colors duration-300 hover:text-[var(--slot4-page-text)] md:inline-flex"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="hidden rounded-full bg-[var(--slot4-page-text)] px-5 py-2.5 text-[13px] font-medium tracking-[0.02em] text-white transition-colors duration-300 hover:bg-[var(--slot4-cream)] hover:text-[var(--slot4-page-text)] sm:inline-flex"
                >
                  Get started
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--editable-border)] text-[var(--slot4-page-text)] md:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile full-screen panel — mounts only when open, hides on md+ as a belt-and-braces guard. */}
      {open ? (
        <div
          className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-[var(--slot4-page-bg)] md:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between border-b border-[var(--editable-border)] px-6 py-5">
            <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2 editable-display text-[20px] font-medium tracking-[-0.01em] text-[var(--slot4-page-text)]">
              <img src="/favicon.png" alt="Logo" className="h-6 w-6" />
              {SITE_CONFIG.name}
            </Link>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--editable-border)] text-[var(--slot4-page-text)]"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <nav className="flex flex-col gap-1 px-6 pt-8 pb-10">
          {STATIC_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="editable-display border-b border-[var(--editable-border)] py-6 text-4xl font-medium tracking-[-0.01em] text-[var(--slot4-page-text)]"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/search"
            className="editable-display flex items-center gap-3 border-b border-[var(--editable-border)] py-6 text-4xl font-medium tracking-[-0.01em] text-[var(--slot4-page-text)]"
          >
            <Search className="h-6 w-6" /> Search
          </Link>
          {session ? (
            <>
              <Link href="/create" className="editable-display border-b border-[var(--editable-border)] py-6 text-4xl font-medium tracking-[-0.01em] text-[var(--slot4-page-text)]">
                Submit
              </Link>
              <button
                type="button"
                onClick={logout}
                className="editable-display border-b border-[var(--editable-border)] py-6 text-left text-4xl font-medium tracking-[-0.01em] text-[var(--slot4-muted-text)]"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="editable-display border-b border-[var(--editable-border)] py-6 text-4xl font-medium tracking-[-0.01em] text-[var(--slot4-muted-text)]">
                Sign in
              </Link>
              <Link href="/signup" className="editable-display py-6 text-4xl font-medium tracking-[-0.01em] text-[var(--slot4-page-text)]">
                Get started →
              </Link>
            </>
          )}
          </nav>
        </div>
      ) : null}
    </header>
  )
}
