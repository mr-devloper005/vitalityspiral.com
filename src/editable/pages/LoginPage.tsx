import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalLoginForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { SITE_CONFIG } from '@/lib/site-config'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/login', title: 'Sign in', description: pagesContent.auth.login.metadataDescription })
}

export default function LoginPage() {
  return (
    <EditableSiteShell>
      <main className="min-h-[calc(100vh-4rem)] bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className={`${dc.shell.section} grid min-h-[calc(100vh-8rem)] gap-14 pt-[110px] pb-[100px] sm:pt-[140px] lg:grid-cols-[.55fr_.45fr] lg:items-center`}>
          {/* Brand / value panel — dark editorial column */}
          <aside className="relative hidden overflow-hidden rounded-[20px] bg-[var(--slot4-dark-bg)] p-12 text-white editable-grain lg:block">
            <p className="editable-mono text-[11px] uppercase tracking-[0.22em] text-white/60">— {SITE_CONFIG.name}</p>
            <h2 className="editable-display mt-8 max-w-[14ch] text-[clamp(2.5rem,4vw,4rem)] font-medium leading-[1.02] tracking-[-0.02em]">
              The archive is quiet. Come back to what you filed.
            </h2>
            <ul className="mt-12 grid gap-4 text-[14px] leading-[1.55] text-white/70">
              <li>— Return to a submission in flight.</li>
              <li>— Save places and notes you want to come back to.</li>
              <li>— See what an editor said about your last submission.</li>
            </ul>
            <p className="editable-mono absolute bottom-8 left-12 text-[10px] uppercase tracking-[0.22em] text-white/40">
              Index &nbsp;·&nbsp; Field notes &nbsp;·&nbsp; Places
            </p>
          </aside>

          {/* Form column */}
          <div>
            <p className={dc.type.eyebrowMuted}>— {pagesContent.auth.login.badge}</p>
            <h1 className={`mt-6 ${dc.type.display}`}>{pagesContent.auth.login.title}</h1>
            <p className={`mt-6 max-w-md ${dc.type.body}`}>{pagesContent.auth.login.description}</p>
            <div className="mt-10 rounded-[20px] border border-[var(--editable-hairline)] bg-[var(--slot4-page-bg)] p-8 sm:p-10">
              <p className={dc.type.eyebrowMuted}>— {pagesContent.auth.login.formTitle}</p>
              <div className="mt-6">
                <EditableLocalLoginForm />
              </div>
              <p className="mt-8 text-[14px] text-[var(--slot4-muted-text)]">
                New here?{' '}
                <Link
                  href="/signup"
                  className="font-medium text-[var(--slot4-page-text)] underline underline-offset-4 transition-colors duration-300 hover:text-[var(--slot4-muted-text)]"
                >
                  {pagesContent.auth.login.createCta}
                </Link>
              </p>
            </div>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
