'use client'

import { createElement, useCallback, useEffect, useState, type CSSProperties, type ReactNode } from 'react'

/*
  Scroll-reveal wrapper — IntersectionObserver-driven fade + slide-up.

  - `index` staggers via inline transitionDelay so a grid of cards animates
    in sequence (e.g. `<EditableReveal index={i}>`).
  - The `is-visible` class is applied only after mount, so JS-off visitors
    always see content immediately (`prefers-reduced-motion` also short-circuits
    the animation via the CSS layer).
  - `.editable-reveal-safe` fallback un-hides content after 4s no matter what
    happens with observation — a mount-race safety net.

  Uses a callback ref (setState-backed) instead of `useRef`, so the ref lives
  in state and the observer effect can key off it. That's also what keeps
  react-hooks/refs happy about passing a ref through `createElement` when the
  underlying element type is dynamic.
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
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)
  const [node, setNode] = useState<HTMLElement | null>(null)

  const attachRef = useCallback((element: HTMLElement | null) => {
    setNode(element)
  }, [])

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            if (once) observer.disconnect()
          } else if (!once) {
            setVisible(false)
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [node, once])

  const delay = typeof delayMs === 'number' ? delayMs : Math.min(index, 8) * 80
  const revealClass = mounted ? `editable-reveal editable-reveal-safe${visible ? ' is-visible' : ''}` : ''

  return createElement(
    as,
    {
      ref: attachRef,
      className: `${revealClass} ${className}`.trim(),
      style: { transitionDelay: `${delay}ms`, ...(style || {}) },
    },
    children,
  )
}
