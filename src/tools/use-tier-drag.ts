import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { Entry, Rank } from './tier-list-storage'

type Point = { x: number; y: number }
type Target = { rank: Rank; card?: string; after?: boolean }
type Drag = Point & { entry: Entry; over?: Rank; card?: string; after?: boolean }
type Gesture = {
  entry: Entry
  pointerId: number
  origin: Point
  position: Point
  moving: boolean
}

export function useTierDrag(onDrop: (entry: Entry, target: Target) => void) {
  const board = useRef<HTMLFieldSetElement>(null)
  const gesture = useRef<Gesture | null>(null)
  const frame = useRef<number | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
  }, [])

  function targetAt({ x, y }: Point): Target | undefined {
    const element = document.elementFromPoint(x, y)
    const target = element?.closest<HTMLElement>('[data-tier-drop]')
    if (!target || !board.current?.contains(target) || !target.dataset.tierDrop) return
    const card = element?.closest<HTMLElement>('[data-tier-card]')
    const bounds = card?.getBoundingClientRect()
    return { rank: target.dataset.tierDrop, card: card?.dataset.tierCard, after: bounds ? x >= bounds.left + bounds.width / 2 : undefined }
  }

  function showDrag({ entry, position }: Gesture) {
    const target = targetAt(position)
    const usable = target && (target.rank !== entry.rank || (target.card && target.card !== entry.id))
    setDrag({ entry, ...position, over: usable ? target.rank : undefined, card: usable ? target.card : undefined, after: usable ? target.after : undefined })
  }

  function scrollNearEdge() {
    frame.current = null
    const active = gesture.current
    if (!active?.moving) return
    const edge = Math.min(64, window.innerHeight / 4)
    const { y } = active.position
    const distance = y < edge ? y - edge : Math.max(0, y - (window.innerHeight - edge))
    if (distance === 0) return
    const before = window.scrollY
    window.scrollBy({ top: Math.max(-28, Math.min(28, distance * 0.4)), behavior: 'instant' })
    showDrag(active)
    if (window.scrollY !== before) frame.current = requestAnimationFrame(scrollNearEdge)
  }

  function start(event: PointerEvent<HTMLDivElement>, entry: Entry) {
    if (!event.isPrimary || event.button !== 0 || gesture.current) return
    const origin = { x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = { entry, origin, position: origin, pointerId: event.pointerId, moving: false }
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const active = gesture.current
    if (!active || active.pointerId !== event.pointerId) return
    const position = { x: event.clientX, y: event.clientY }
    if (!active.moving && Math.hypot(position.x - active.origin.x, position.y - active.origin.y) < 6) return
    active.moving = true
    active.position = position
    showDrag(active)
    if (frame.current === null) frame.current = requestAnimationFrame(scrollNearEdge)
  }

  function finish(event: PointerEvent<HTMLDivElement>, dropped = false) {
    const active = gesture.current
    if (!active || active.pointerId !== event.pointerId) return
    gesture.current = null
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current)
      frame.current = null
    }
    setDrag(null)
    if (dropped && active.moving) {
      const target = targetAt({ x: event.clientX, y: event.clientY })
      if (target && (target.rank !== active.entry.rank || (target.card && target.card !== active.entry.id))) onDrop(active.entry, target)
    }
  }

  return { board, drag, start, move, finish }
}
