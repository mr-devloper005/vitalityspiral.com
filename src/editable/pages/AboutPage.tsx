import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

export default function AboutPage() {
  const enabled = SITE_CONFIG.tasks.filter((t) => t.enabled).length

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        {/* Statement hero — flush-left oversized display */}
        <section className={`${dc.shell.section} pt-[110px] pb-[80px] sm:pt-[160px] sm:pb-[120px] lg:pt-[195px]`}>
          <EditableReveal>
            <p className={dc.type.eyebrowMuted}>— {pagesContent.about.badge}</p>
            <h1 className={`mt-8 max-w-[16ch] ${dc.type.heroTitle}`}>{pagesContent.about.title}</h1>
          </EditableReveal>
          <EditableReveal index={1}>
            <p className={`mt-10 max-w-2xl ${dc.type.body}`}>{pagesContent.about.description}</p>
          </EditableReveal>
        </section>

        {/* Editorial split — paragraphs + values on the off-white chapter */}
        <section className={`${dc.shell.chapterOffWhite} ${dc.shell.sectionYLoose}`}>
          <div className={`${dc.shell.section} grid gap-14 lg:grid-cols-[.45fr_1fr] lg:items-start`}>
            <EditableReveal>
              <p className={dc.type.eyebrowMuted}>— What this is</p>
              <h2 className={`mt-6 ${dc.type.display}`}>Two surfaces, one working index.</h2>
            </EditableReveal>
            <EditableReveal index={1} className="grid gap-6">
              {pagesContent.about.paragraphs.map((para, i) => (
                <p key={i} className={i === 0 ? dc.type.emphasis : dc.type.body}>{para}</p>
              ))}
            </EditableReveal>
          </div>

          <div className={`${dc.shell.section} mt-24`}>
            <EditableReveal className={dc.layout.splitHeader}>
              <div>
                <p className={dc.type.eyebrowMuted}>— How it runs</p>
                <h3 className={`mt-4 ${dc.type.sectionTitle}`}>Three standards that don&apos;t bend.</h3>
              </div>
              <Link href="/contact" className={dc.button.ghost}>
                Ask the editors <ArrowUpRight className="h-4 w-4" />
              </Link>
            </EditableReveal>
            <div className="mt-12 grid gap-0">
              {pagesContent.about.values.map((value, i) => (
                <EditableReveal key={value.title} index={i} className="grid grid-cols-[80px_1fr] items-start gap-8 border-t border-[var(--editable-hairline)] py-10 last:border-b sm:grid-cols-[120px_1fr]">
                  <span className="editable-display text-[clamp(2.5rem,4vw,4rem)] font-medium leading-none tracking-[-0.03em] text-[var(--slot4-page-text)]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="max-w-2xl">
                    <h4 className="editable-display text-[clamp(1.5rem,2.2vw,2rem)] font-medium leading-[1.15] tracking-[-0.015em] text-[var(--slot4-page-text)]">
                      {value.title}
                    </h4>
                    <p className="mt-3 text-[16px] leading-[1.6] text-[var(--slot4-muted-text)]">{value.description}</p>
                  </div>
                </EditableReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Stats band — real values from config */}
        <section className={dc.shell.sectionY}>
          <div className={`${dc.shell.section} grid gap-8 border-y border-[var(--editable-hairline)] py-14 md:grid-cols-[1.4fr_.6fr_.6fr_.6fr]`}>
            <p className="max-w-lg text-[16px] leading-[1.55] text-[var(--slot4-muted-text)]">
              The archive is small on purpose. Every entry earns its slot.
            </p>
            <Stat value={String(enabled)} label="Sections indexed" />
            <Stat value="0" label="Paid placements" />
            <Stat value="100%" label="Editor-reviewed" />
          </div>
        </section>

        {/* Closing CTA on the dark chapter */}
        <section className={`${dc.shell.chapterDark} editable-grain`}>
          <div className={`${dc.shell.section} pt-[120px] pb-[100px] sm:pt-[160px]`}>
            <EditableReveal>
              <p className="editable-mono text-[11px] uppercase tracking-[0.22em] text-white/60">— Contribute</p>
              <h2 className="editable-display mt-8 max-w-[16ch] text-[clamp(2.5rem,5vw,4.6875rem)] font-medium leading-[1.05] tracking-[-0.02em] text-white">
                Submit a record. Editors read every one.
              </h2>
            </EditableReveal>
            <EditableReveal index={1} className="mt-10 flex flex-wrap gap-3">
              <Link href="/create" className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[13px] font-medium tracking-[0.02em] text-[var(--slot4-page-text)] transition-colors duration-300 hover:bg-[var(--slot4-cream)]">
                Start a submission <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="inline-flex items-center gap-2 rounded-full border border-white/60 px-7 py-3.5 text-[13px] font-medium tracking-[0.02em] text-white transition-colors duration-300 hover:bg-white hover:text-[var(--slot4-page-text)]">
                Talk to editors
              </Link>
            </EditableReveal>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="editable-display text-[clamp(2.5rem,4vw,3.75rem)] font-medium leading-none tracking-[-0.03em] text-[var(--slot4-page-text)]">
        {value}
      </p>
      <p className="editable-mono mt-3 text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">{label}</p>
    </div>
  )
}
