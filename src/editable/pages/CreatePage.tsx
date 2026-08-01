'use client'

import { FormEvent, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, CheckCircle2, Lock, Send } from 'lucide-react'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { taskDisplayLabel, taskDisplaySingular } from '@/editable/content/task-labels'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

type DraftPost = {
  id: string
  task: TaskKey
  title: string
  category: string
  summary: string
  url: string
  image: string
  body: string
  createdAt: string
}

const STORE_KEY = 'slot4:created-posts'

const fieldClass =
  'w-full rounded-[10px] border border-[var(--editable-hairline)] bg-[var(--slot4-page-bg)] px-4 py-3.5 text-[15px] text-[var(--slot4-page-text)] outline-none transition-colors duration-300 placeholder:text-[var(--slot4-soft-muted-text)] focus:border-[var(--slot4-page-text)]'

const saveDraft = (draft: DraftPost) => {
  try {
    const existing = JSON.parse(window.localStorage.getItem(STORE_KEY) || '[]')
    const list = Array.isArray(existing) ? existing : []
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft, ...list].slice(0, 50)))
  } catch {
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft]))
  }
}

export default function CreatePage() {
  const { session } = useEditableLocalAuthSession()
  const enabledTasks = useMemo(() => SITE_CONFIG.tasks.filter((task) => task.enabled), [])
  const [task, setTask] = useState<TaskKey>((enabledTasks[0]?.key || 'article') as TaskKey)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [summary, setSummary] = useState('')
  const [url, setUrl] = useState('')
  const [image, setImage] = useState('')
  const [body, setBody] = useState('')
  const [created, setCreated] = useState<DraftPost | null>(null)

  const activeTask = enabledTasks.find((item) => item.key === task) || enabledTasks[0]

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const draft: DraftPost = {
      id: `draft-${Date.now()}`,
      task,
      title: title.trim(),
      category: category.trim() || 'uncategorized',
      summary: summary.trim(),
      url: url.trim(),
      image: image.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    }
    saveDraft(draft)
    setCreated(draft)
    setTitle('')
    setCategory('')
    setSummary('')
    setUrl('')
    setImage('')
    setBody('')
  }

  if (!session) {
    return (
      <EditableSiteShell>
        <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
          <section className={`${dc.shell.section} grid min-h-[80vh] gap-14 pt-[110px] pb-[100px] sm:pt-[140px] lg:grid-cols-[.55fr_.45fr] lg:items-center`}>
            <div className="hidden items-center justify-center rounded-[20px] bg-[var(--slot4-dark-bg)] p-16 text-white editable-grain lg:flex">
              <Lock className="h-20 w-20" />
            </div>
            <div>
              <p className={dc.type.eyebrowMuted}>— {pagesContent.create.locked.badge}</p>
              <h1 className={`mt-6 ${dc.type.display}`}>{pagesContent.create.locked.title}</h1>
              <p className={`mt-6 max-w-lg ${dc.type.body}`}>{pagesContent.create.locked.description}</p>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href="/login" className={dc.button.primary}>
                  Sign in <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link href="/signup" className={dc.button.secondary}>
                  Create an account
                </Link>
              </div>
            </div>
          </section>
        </main>
      </EditableSiteShell>
    )
  }

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        {/* Editorial header */}
        <section className={`${dc.shell.section} pt-[110px] pb-[60px] sm:pt-[140px]`}>
          <p className={dc.type.eyebrowMuted}>— {pagesContent.create.hero.badge}</p>
          <h1 className={`mt-8 max-w-[18ch] ${dc.type.heroTitle}`}>{pagesContent.create.hero.title}</h1>
          <p className={`mt-8 max-w-2xl ${dc.type.body}`}>{pagesContent.create.hero.description}</p>
        </section>

        <section className={`${dc.shell.section} pb-[140px]`}>
          <div className="grid gap-14 lg:grid-cols-[.35fr_1fr] lg:items-start">
            {/* Left: task selector + preview rail */}
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <p className={dc.type.eyebrowMuted}>— Choose a type</p>
              <div className="mt-6 grid gap-0">
                {enabledTasks.map((item) => {
                  const active = item.key === task
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTask(item.key)}
                      className={`group grid grid-cols-[60px_1fr] items-start gap-4 border-t border-[var(--editable-hairline)] py-6 text-left transition-colors duration-300 last:border-b ${
                        active ? 'text-[var(--slot4-page-text)]' : 'text-[var(--slot4-muted-text)] hover:text-[var(--slot4-page-text)]'
                      }`}
                    >
                      <span className="editable-display text-[32px] font-medium leading-none tracking-[-0.03em]">
                        {active ? '→' : String(enabledTasks.findIndex((t) => t.key === item.key) + 1).padStart(2, '0')}
                      </span>
                      <span>
                        <span className="editable-display block text-[18px] font-medium leading-[1.2] tracking-[-0.015em]">
                          {taskDisplayLabel(item.key)}
                        </span>
                        <span className="mt-2 block text-[13px] leading-[1.55] text-[var(--slot4-muted-text)]">
                          {item.description}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="mt-10 rounded-[20px] border border-[var(--editable-hairline)] p-6">
                <p className={dc.type.eyebrowMuted}>— Signed in as</p>
                <p className="editable-display mt-3 text-[18px] font-medium tracking-[-0.015em] text-[var(--slot4-page-text)]">
                  {session.name}
                </p>
              </div>
            </aside>

            {/* Right: form */}
            <form onSubmit={submit} className="min-w-0">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--editable-hairline)] pb-6">
                <div>
                  <p className={dc.type.eyebrowMuted}>— {pagesContent.create.formTitle}</p>
                  <h2 className={`mt-4 ${dc.type.sectionTitle}`}>
                    Filing a {taskDisplaySingular(activeTask?.key || 'article').toLowerCase()}.
                  </h2>
                </div>
              </div>

              <div className="mt-10 grid gap-8">
                <Field label="Title" required>
                  <input className={fieldClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`What is this ${taskDisplaySingular(activeTask?.key || 'article').toLowerCase()} called?`} required />
                </Field>
                <div className="grid gap-8 sm:grid-cols-2">
                  <Field label="Category" hint="Optional — the archive category this fits under.">
                    <input className={fieldClass} value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. bakery, printing, primer" />
                  </Field>
                  <Field label="Reference URL" hint="Source, homepage, or file link.">
                    <input className={fieldClass} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" />
                  </Field>
                </div>
                <Field label="Featured image" hint="A public URL an editor can review.">
                  <input className={fieldClass} value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://…" />
                </Field>
                <Field label="Summary" required hint="One or two sentences an editor and reader can both scan.">
                  <textarea className={`${fieldClass} min-h-28 resize-y`} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Say what this is, in plain language." required />
                </Field>
                <Field label="Body" required hint="Everything an editor needs to file the record. Markdown links work.">
                  <textarea className={`${fieldClass} min-h-64 resize-y`} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Full details, context, any editor notes." required />
                </Field>
              </div>

              {created ? (
                <div className="mt-8 rounded-[10px] border border-[var(--editable-hairline)] bg-[var(--slot4-cream)] p-6">
                  <p className="flex items-center gap-3 text-[14px] font-medium text-[var(--slot4-page-text)]">
                    <CheckCircle2 className="h-5 w-5" /> {pagesContent.create.successTitle}
                  </p>
                  <p className="mt-2 text-[14px] leading-[1.55] text-[var(--slot4-muted-text)]">
                    &ldquo;{created.title}&rdquo; is in the queue. An editor will follow up.
                  </p>
                </div>
              ) : null}

              <button type="submit" className={`${dc.button.primary} mt-10`}>
                <Send className="h-4 w-4" /> {pagesContent.create.submitLabel}
              </button>
            </form>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}

function Field({ label, hint, required, children }: { label: string; hint?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="grid gap-3">
      <span className="flex items-baseline gap-2">
        <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
          {label}
          {required ? ' *' : ''}
        </span>
        {hint ? <span className="text-[12px] text-[var(--slot4-soft-muted-text)]">— {hint}</span> : null}
      </span>
      {children}
    </label>
  )
}
