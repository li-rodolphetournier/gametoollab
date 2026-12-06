import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { Entry, Rank } from './tier-list-storage'

type Point = { x: number; y: number }
type Drag = Point & { entry: Entry; over?: Rank }
type Gesture = {
  entry: Entry
  pointerId: number
  origin: Point
  position: Point
  moving: boolean
}

export function useTierDrag(onDrop: (entry: Entry, rank: Rank) => void) {
  const board = useRef<HTMLFieldSetElement>(null)
  const gesture = useRef<Gesture | null>(null)
  const frame = useRef<number | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
  }, [])

  function rankAt({ x, y }: Point) {
    const target = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-tier-drop]')
    if (target && board.current?.contains(target)) return target.dataset.tierDrop as Rank
  }

  function showDrag({ entry, position }: Gesture) {
    const rank = rankAt(position)
    setDrag({ entry, ...position, over: rank === entry.rank ? undefined : rank })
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
      const rank = rankAt({ x: event.clientX, y: event.clientY })
      if (rank && rank !== active.entry.rank) onDrop(active.entry, rank)
    }
  }

  return { board, drag, start, move, finish }
}
