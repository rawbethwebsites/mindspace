import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'

// Rob, 25 Dec 2026: every app screen is one page on a phone. What does not fit opens on its own page
// (/mood?part=history), and long lists turn pages instead of scrolling. Wider screens are unchanged.
const query = '(max-width: 767px)'
export function usePhone() {
  const [phone, setPhone] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const change = () => setPhone(media.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  return phone
}

/** The part of this screen that is open on a phone. Always null on wider screens, which show everything. */
export function usePart() {
  const phone = usePhone()
  const [params, setParams] = useSearchParams()
  return {
    phone,
    part: phone ? params.get('part') : null,
    open: (part: string) => setParams({ part }),
    close: () => setParams({}, { replace: true }),
  }
}

export function PartHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <header className="part-head">
      <button onClick={onBack} aria-label="Back" className="press"><ArrowLeft size={20} aria-hidden="true" /></button>
      <h1 className="page-title">{title}</h1>
    </header>
  )
}

export function PartRow({ icon, title, note, onClick }: { icon?: ReactNode; title: string; note?: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="card press part-row">
      {icon && <span className="icon-tile w-9 h-9 shrink-0">{icon}</span>}
      <span className="min-w-0 flex-1"><b>{title}</b>{note && <small>{note}</small>}</span>
      <ArrowRight size={16} aria-hidden="true" />
    </button>
  )
}

const GAP = 8, FOOT = 48

/** As many rows as fit in the space left, then "1 of 3" with Back and Next. The parent must have a fixed height (.fit). */
export function Pages<T>({ items, rowHeight, render, label }: { items: T[]; rowHeight: number; render: (item: T) => ReactNode; label: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(0)
  const [page, setPage] = useState(0)
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height))
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])
  const fit = (space: number) => Math.max(1, Math.floor((space + GAP) / (rowHeight + GAP)))
  const per = fit(height) >= items.length ? items.length || 1 : fit(height - FOOT)
  const last = Math.max(0, Math.ceil(items.length / per) - 1)
  const at = Math.min(page, last)
  return (
    <div className="pages" ref={box}>
      <div className="pages-rows" style={{ gridAutoRows: rowHeight }}>{height > 0 && items.slice(at * per, at * per + per).map(render)}</div>
      {height > 0 && last > 0 && (
        <nav className="pages-foot" aria-label={`${label} pages`}>
          <button onClick={() => setPage(at - 1)} disabled={at === 0} aria-label="Previous page"><ArrowLeft size={18} /></button>
          <span aria-live="polite">{at + 1} of {last + 1}</span>
          <button onClick={() => setPage(at + 1)} disabled={at === last} aria-label="Next page"><ArrowRight size={18} /></button>
        </nav>
      )}
    </div>
  )
}
