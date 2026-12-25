import { useEffect, useRef, useState, type ReactNode } from 'react'
import { isSafeModeEnabled, initSafeMode, fullWipe } from '../../lib/safe-mode'
import SafeModeCalculator from './SafeModeCalculator'

const CALC_ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='5' y='2' width='22' height='28' rx='4' fill='%23333'/%3E%3Crect x='9' y='6' width='14' height='6' rx='1' fill='%23cfe'/%3E%3Cpath d='M9 16h4v4H9zM19 16h4v4h-4zM9 23h4v4H9zM19 23h4v4h-4z' fill='%23fff'/%3E%3C/svg%3E"

/**
 * Safe-at-home: when on, the app opens to a working calculator. Typing the person's 4-digit
 * code then "=" opens Mindspace. It locks again whenever the app goes to the background.
 * A shake starts a neutral 5-second "Resetting" countdown with Cancel before anything is wiped.
 *
 * It wraps every route (the intro world and the first-run notice too), so nothing named
 * Mindspace is drawn before the code is typed.
 */
export default function SafeModeGuard({ children }: { children: ReactNode }) {
  const [locked, setLocked] = useState(() => isSafeModeEnabled())
  const [opened, setOpened] = useState(() => !isSafeModeEnabled()) // the app is first drawn after the first unlock
  const [countdown, setCountdown] = useState<number | null>(null)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    initSafeMode()
    const onHide = () => { if (document.visibilityState === 'hidden' && isSafeModeEnabled()) setLocked(true) }
    const onWipe = () => { if (isSafeModeEnabled()) setCountdown((c) => (c === null ? 5 : c)) }
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('safe-wipe-request', onWipe)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('safe-wipe-request', onWipe)
    }
  }, [])

  // The browser tab must not give it away either.
  useEffect(() => {
    if (!locked) return
    const icons = [...document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]')]
    const before = icons.map((l) => l.href)
    const title = document.title
    document.title = 'Calculator'
    icons.forEach((l) => { l.href = CALC_ICON })
    return () => {
      document.title = title
      icons.forEach((l, i) => { l.href = before[i] })
    }
  }, [locked])

  useEffect(() => {
    if (countdown === null) return
    if (countdown === 0) { fullWipe(); return }
    timer.current = window.setTimeout(() => setCountdown((c) => (c === null ? null : c - 1)), 1000)
    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [countdown])

  return (
    <>
      {/* Hidden rather than removed on later locks, so half-written words are still there afterwards. */}
      {opened && <div style={{ display: locked ? 'none' : 'contents' }}>{children}</div>}
      {locked && <SafeModeCalculator onUnlock={() => { setLocked(false); setOpened(true) }} />}
      {countdown !== null && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80" role="alertdialog" aria-label="Resetting">
          <div className="text-center text-white">
            <p className="text-5xl font-light tabular-nums mb-2">{countdown}</p>
            <p className="text-sm opacity-80 mb-6">Resetting</p>
            <button onClick={() => setCountdown(null)} className="press min-h-[48px] px-8 rounded-full bg-white text-black font-semibold">Cancel</button>
          </div>
        </div>
      )}
    </>
  )
}
