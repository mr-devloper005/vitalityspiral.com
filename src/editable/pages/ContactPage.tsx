'use client'

import Link from 'next/link'
import { ArrowUpRight, Building2, FileText, Mail, MapPin } from 'lucide-react'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableContactLeadForm } from '@/editable/components/EditableContactLeadForm'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { EditableReveal } from '@/editable/shell/EditableReveal'

const lanes = [
  {
    icon: MapPin,
    title: 'Suggest a place for the directory.',
    body: 'Somewhere worth listing? Send the address and a sentence on why it belongs. An editor will visit or verify before publishing.',
  },
  {
    icon: FileText,
    title: 'Propose a note for the library.',
    body: 'Guide, primer, small report — if it saves the next reader a search, we want it. Uploads capped at 25 MB per file.',
  },
  {
    icon: Building2,
    title: 'Report an inaccurate record.',
    body: 'Address changed, business closed, hours off? Tell us which record and where it went wrong. We prioritise corrections over new listings.',
  },
  {
    icon: Mail,
    title: 'Everything else.',
    body: 'Partnerships, press, editorial questions, permission requests — one inbox, replied within two working days.',
  },
]

export default function ContactPage() {
  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        {/* Editorial header — split, oversized, purpose-written */}
        <section className={`${dc.shell.section} pt-[110px] pb-[80px] sm:pt-[160px] sm:pb-[120px] lg:pt-[195px]`}>
          <EditableReveal>
            <p className={dc.type.eyebrowMuted}>— {pagesContent.contact.eyebrow}</p>
            <h1 className={`mt-8 max-w-[18ch] ${dc.type.heroTitle}`}>{pagesContent.contact.title}</h1>
          </EditableReveal>
          <EditableReveal index={1}>
            <p className={`mt-10 max-w-2xl ${dc.type.body}`}>{pagesContent.contact.description}</p>
          </EditableReveal>
        </section>

        {/* Lanes + form on off-white chapter */}
        <section className={`${dc.shell.chapterOffWhite} ${dc.shell.sectionYLoose}`}>
          <div className={`${dc.shell.section} grid gap-14 lg:grid-cols-[.6fr_1fr] lg:items-start`}>
            {/* Left column: contact-method rows */}
            <EditableReveal>
              <p className={dc.type.eyebrowMuted}>— What you might want</p>
              <div className="mt-8 grid gap-0">
                {lanes.map((lane, i) => (
                  <div key={lane.title} className="grid grid-cols-[40px_1fr] items-start gap-5 border-t border-[var(--editable-hairline)] py-6 last:border-b">
                    <lane.icon className="mt-1 h-5 w-5 text-[var(--slot4-page-text)]" />
                    <div>
                      <h3 className="editable-display text-[18px] font-medium leading-[1.25] tracking-[-0.015em] text-[var(--slot4-page-text)]">
                        {lane.title}
                      </h3>
                      <p className="mt-2 text-[14px] leading-[1.55] text-[var(--slot4-muted-text)]">{lane.body}</p>
                    </div>
                  </div>
                ))}
              </div>

              <p className="editable-mono mt-10 text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                — Response time
              </p>
              <p className="mt-4 max-w-md text-[15px] leading-[1.6] text-[var(--slot4-muted-text)]">
                An editor reads every message. Replies land within two working days — sometimes the same day for corrections.
              </p>
            </EditableReveal>

            {/* Right column: form on the surface, preserving existing form logic */}
            <EditableReveal index={1}>
              <div className="rounded-[20px] border border-[var(--editable-hairline)] bg-[var(--slot4-page-bg)] p-8 sm:p-10">
                <p className={dc.type.eyebrowMuted}>— {pagesContent.contact.formTitle}</p>
                <h2 className="editable-display mt-4 text-[clamp(1.5rem,2.4vw,2.25rem)] font-medium leading-[1.15] tracking-[-0.015em] text-[var(--slot4-page-text)]">
                  Say what you need. Keep it plain.
                </h2>
                <div className="mt-8">
                  <EditableContactLeadForm />
                </div>
              </div>
            </EditableReveal>
          </div>
        </section>

        {/* FAQ block — short & task-specific */}
        <section className={dc.shell.sectionYLoose}>
          <div className={`${dc.shell.section} grid gap-14 lg:grid-cols-[.35fr_1fr]`}>
            <EditableReveal>
              <p className={dc.type.eyebrowMuted}>— Before you write</p>
              <h2 className={`mt-4 ${dc.type.sectionTitle}`}>Two things that might save you a message.</h2>
            </EditableReveal>
            <EditableReveal index={1} className="grid gap-0">
              {[
                {
                  q: 'How long does an editor take to reply?',
                  a: 'Usually inside two working days. Corrections to existing records get triaged first.',
                },
                {
                  q: 'Do you take submissions from readers?',
                  a: `Yes — the submission workspace is open to any signed-in account. It's the fastest path in.`,
                },
              ].map((item, i) => (
                <details key={i} className="group border-t border-[var(--editable-hairline)] py-6 last:border-b">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6">
                    <span className="editable-display text-[clamp(1.25rem,1.6vw,1.625rem)] font-medium leading-[1.25] tracking-[-0.01em] text-[var(--slot4-page-text)]">
                      {item.q}
                    </span>
                    <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--slot4-page-text)] text-[14px] font-medium transition-transform duration-500 [transition-timing-function:var(--ease-premium)] group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-4 max-w-3xl text-[15px] leading-[1.6] text-[var(--slot4-muted-text)]">{item.a}</p>
                </details>
              ))}
              <div className="mt-8">
                <Link href="/create" className={dc.button.secondary}>
                  Open the submission workspace <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </EditableReveal>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
