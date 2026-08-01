'use client'

import { createElement, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

/*
  Scroll-reveal wrapper — IntersectionObserver-driven fade + slide-up.

  - `index` staggers via inline transitionDelay so a grid of cards animates
    in sequence (e.g. `<EditableReveal index={i}>`).
  - The `is-visible` class is applied only after mount, so JS-off visitors
    always see content immediately (`prefers-reduced-motion` also short-circuits
    the animation via the CSS layer).
  - `.editable-reveal-safe` fallback un-hides content after 4s no matter what
    happens with observation — a mount-race safety net.
*/

type RevealTag = 'div' | 'section' | 'article' | 'header' | 'footer' | 'span' | 'li' | 'ul' | 'p'

type Props = {
  children: ReactNode
  index?: number
  as?: RevealTag
  className?: string
  delayMs?: number
  once?: boolean
  style?: CSSProperties
}

export function EditableReveal({
  children,
  index = 0,
  as = 'div',
  className = '',
  delayMs,
  once = true,
  style,
}: Props) {
  const ref = useRef<HTMLElement | null>(null)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setMounted(true)
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            if (once) io.disconnect()
          } else if (!once) {
            setVisible(false)
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [once])

  const delay = typeof delayMs === 'number' ? delayMs : Math.min(index, 8) * 80
  const revealClass = mounted ? `editable-reveal editable-reveal-safe${visible ? ' is-visible' : ''}` : ''

  return createElement(
    as,
    {
      ref,
      className: `${revealClass} ${className}`.trim(),
      style: { transitionDelay: `${delay}ms`, ...(style || {}) },
    },
    children,
  )
}
