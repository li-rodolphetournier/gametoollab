'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'

const trackId = 'home-guide-carousel-track'

export function HomeGuideCarousel({ children }: { children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ previous: false, next: false })

  useEffect(() => {
    const list = track.current
    if (!list) return
    const update = () => {
      const previous = list.scrollLeft > 2
      const next = list.scrollWidth - list.clientWidth - list.scrollLeft > 2
      setEdges((current) => current.previous === previous && current.next === next ? current : { previous, next })
    }
    const observer = new ResizeObserver(update)
    observer.observe(list)
    for (const card of list.children) observer.observe(card)
    list.addEventListener('scroll', update, { passive: true })
    update()
    return () => {
      observer.disconnect()
      list.removeEventListener('scroll', update)
    }
  }, [])

  function step(direction: -1 | 1) {
    const list = track.current
    if (!list || !(direction === -1 ? edges.previous : edges.next)) return
    const [first, second] = Array.from(list.children)
    const cardStep = first && second
      ? second.getBoundingClientRect().left - first.getBoundingClientRect().left
      : list.clientWidth
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    list.scrollBy({ left: direction * cardStep, behavior: reduceMotion ? 'instant' : 'smooth' })
  }

  return (
    <div className="home-guide-carousel">
      <ul className="home-guide-box__list" id={trackId} ref={track} tabIndex={0} aria-label="Articles à faire défiler">
        {children}
      </ul>
      <div className="home-guide-carousel__controls" role="group" aria-label="Défilement des guides">
        <button type="button" aria-label="Guides précédents" aria-controls={trackId} aria-disabled={!edges.previous} onClick={() => step(-1)}>
          <span aria-hidden="true">←</span>
        </button>
        <button type="button" aria-label="Guides suivants" aria-controls={trackId} aria-disabled={!edges.next} onClick={() => step(1)}>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  )
}
