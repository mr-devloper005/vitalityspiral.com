import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalSignupForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { SITE_CONFIG } from '@/lib/site-config'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/signup', title: 'Create your account', description: pagesContent.auth.signup.metadataDescription })
}

export default function SignupPage() {
  return (
    <EditableSiteShell>
      <main className="min-h-[calc(100vh-4rem)] bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <section className={`${dc.shell.section} grid min-h-[calc(100vh-8rem)] gap-14 pt-[110px] pb-[100px] sm:pt-[140px] lg:grid-cols-[.45fr_.55fr] lg:items-center`}>
          {/* Form column */}
          <div className="order-2 lg:order-1">
            <p className={dc.type.eyebrowMuted}>— {pagesContent.auth.signup.badge}</p>
            <h1 className={`mt-6 ${dc.type.display}`}>{pagesContent.auth.signup.title}</h1>
            <p className={`mt-6 max-w-md ${dc.type.body}`}>{pagesContent.auth.signup.description}</p>
            <div className="mt-10 rounded-[20px] border border-[var(--editable-hairline)] bg-[var(--slot4-page-bg)] p-8 sm:p-10">
              <p className={dc.type.eyebrowMuted}>— {pagesContent.auth.signup.formTitle}</p>
              <div className="mt-6">
                <EditableLocalSignupForm />
              </div>
              <p className="mt-8 text-[14px] text-[var(--slot4-muted-text)]">
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="font-medium text-[var(--slot4-page-text)] underline underline-offset-4 transition-colors duration-300 hover:text-[var(--slot4-muted-text)]"
                >
                  {pagesContent.auth.signup.loginCta}
                </Link>
              </p>
            </div>
          </div>

          {/* Brand / value panel */}
          <aside className="relative order-1 hidden overflow-hidden rounded-[20px] bg-[var(--slot4-cream)] p-12 lg:order-2 lg:block">
            <p className="editable-mono text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">— What an account unlocks</p>
            <h2 className="editable-display mt-8 max-w-[14ch] text-[clamp(2.5rem,4vw,4rem)] font-medium leading-[1.02] tracking-[-0.02em] text-[var(--slot4-page-text)]">
              An index is a lot better with your hand in it.
            </h2>
            <ul className="mt-12 grid gap-4 text-[14px] leading-[1.55] text-[var(--slot4-muted-text)]">
              <li>— Submit a place to the directory, or file a note to the library.</li>
              <li>— Save places and notes you want to come back to.</li>
              <li>— Follow up on a submission once an editor has reviewed it.</li>
            </ul>
            <p className="editable-mono absolute bottom-8 left-12 text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
              {SITE_CONFIG.name} · community index
            </p>
          </aside>
        </section>
      </main>
    </EditableSiteShell>
  )
}
