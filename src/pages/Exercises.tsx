import { useState, useEffect } from 'react'
import { Wind, Brain, Eye, Hand, Ear, Coffee, Check, X } from 'lucide-react'
import HeartCheck from '../components/heart-rate/HeartCheck'
import { logActivity } from '../lib/db'
import { usePhone } from '../components/OneScreen'

const bodyScanSteps = [
  'Find a comfortable position. Close your eyes if you like.',
  'Bring attention to your feet. Notice any tension. Release it.',
  'Move to your legs and knees. Relax any tightness.',
  'Notice your stomach and lower back. Let them soften.',
  'Bring awareness to your chest and shoulders. Drop your shoulders.',
  'Notice your arms and hands. Let them go limp.',
  'Feel your neck and jaw. Unclench your jaw.',
  'Notice your face and forehead. Smooth your brow.',
  'Take a deep breath. Notice your whole body, relaxed.',
]

export default function Exercises() {
  const [active, setActive] = useState<string | null>(null)

  const exercises = [
    { id: 'breathing', name: 'Box Breathing', icon: Wind, desc: '4-4-4-4 breathing to calm your nervous system', time: '2 min' },
    { id: 'grounding', name: '5-4-3-2-1 Grounding', icon: Brain, desc: 'Use your senses to anchor to the present', time: '3 min' },
    { id: 'cbt', name: 'CBT Thought Record', icon: Brain, desc: 'Challenge unhelpful thoughts with evidence', time: '5 min' },
    { id: 'body-scan', name: 'Body Scan', icon: Wind, desc: 'Progressive muscle relaxation', time: '5 min' },
  ]

  if (active === 'breathing') return <BreathingExercise onBack={() => setActive(null)} />
  if (active === 'grounding') return <GroundingExercise onBack={() => setActive(null)} />
  if (active === 'cbt') return <CBTExercise onBack={() => setActive(null)} />
  if (active === 'body-scan') return <BodyScanExercise onBack={() => setActive(null)} />

  return (
    <div className="app-page glow-bg">
      <div className="max-w-3xl mx-auto">
        <header className="mb-8">
          <p className="page-kicker mb-2">Practice library</p>
          <h1 className="page-title mb-2">Guided Exercises</h1>
          <p className="page-subtitle">Simple practices for calming the body, grounding attention, and making thoughts easier to hold.</p>
        </header>

        <div className="grid md:grid-cols-2 gap-4 max-md:gap-2.5">
          {exercises.map(ex => (
            <button
              key={ex.id}
              onClick={() => setActive(ex.id)}
              aria-label={`Start ${ex.name} exercise`}
              className="card card-hover p-6 max-md:!p-3 text-left min-h-[44px]"
            >
              <div className="flex items-center gap-3 mb-3 max-md:mb-1.5">
                <div className="icon-tile w-10 h-10" aria-hidden="true">
                  <ex.icon size={20} className="text-[var(--color-primary)]" />
                </div>
                <div>
                  <h3 className="font-semibold text-[var(--color-on-surface)]">{ex.name}</h3>
                  <span className="text-xs text-[var(--color-on-surface-muted)]">{ex.time}</span>
                </div>
              </div>
              <p className="text-sm text-[var(--color-on-surface-muted)]">{ex.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function BackButton({ onBack }: { onBack: () => void }) {
  return (
    <button
      onClick={onBack}
      aria-label="Go back to exercises"
      style={{ top: 'calc(1rem + env(safe-area-inset-top))' }}
      className="press absolute left-4 text-sm text-[var(--color-on-surface-muted)] hover:text-[var(--color-on-surface)] flex items-center gap-1 min-h-[44px] px-2 rounded-lg"
    >
      <X size={16} aria-hidden="true" /> Back
    </button>
  )
}

function BreathingExercise({ onBack }: { onBack: () => void }) {
  const [phase, setPhase] = useState<'inhale' | 'hold1' | 'exhale' | 'hold2'>('inhale')
  const [count, setCount] = useState(4)
  const [cycles, setCycles] = useState(0)
  const [running, setRunning] = useState(false)
  const [showHeartCheck, setShowHeartCheck] = useState(false)

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      setCount(c => {
        if (c <= 1) {
          setPhase(p => {
            if (p === 'inhale') return 'hold1'
            if (p === 'hold1') return 'exhale'
            if (p === 'exhale') { setCycles(cy => cy + 1); return 'hold2' }
            return 'inhale'
          })
          return 4
        }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [running])

  // One full round counts as a session, whether they press Stop or go back.
  const logSession = () => { if (cycles > 0) void logActivity('breathing-complete', { cycles }) }

  const phaseText = { inhale: 'Breathe in', hold1: 'Hold', exhale: 'Breathe out', hold2: 'Hold' }
  const scale = phase === 'inhale' ? 1.4 : phase === 'exhale' ? 0.8 : phase === 'hold1' ? 1.4 : 0.8

  if (showHeartCheck) {
    return (
      <div className="relative min-h-screen max-md:!min-h-[100dvh] max-md:!pb-[76px] flex flex-col items-center justify-center pb-12 px-6">
        <BackButton onBack={onBack} />
        <HeartCheck />
      </div>
    )
  }

  return (
    <div className="relative min-h-screen max-md:!min-h-[100dvh] max-md:!pb-[76px] flex flex-col items-center justify-center pb-12 px-6">
      <BackButton onBack={() => { logSession(); onBack() }} />
      <h1 className="text-2xl font-bold text-[var(--color-on-surface)] mb-2">Box Breathing</h1>
      <p className="text-sm text-[var(--color-on-surface-muted)] mb-12">4 seconds inhale, hold, exhale, hold</p>

      <div className="relative flex items-center justify-center mb-12" style={{ width: 250, height: 250 }}>
        <div className="absolute inset-0 rounded-full bg-[var(--color-primary)]/10" aria-hidden="true" />
        <div
          className="rounded-full bg-gradient-to-br from-[var(--color-primary-dark)] to-[var(--color-primary-light)] flex items-center justify-center transition-all duration-1000 ease-in-out glow-sunset"
          style={{ width: 150, height: 150, transform: `scale(${running ? scale : 1})` }}
        >
          <div className="text-center text-white">
            <p className="text-lg font-semibold">{running ? phaseText[phase] : 'Ready?'}</p>
            <p className="text-3xl font-bold">{running ? count : ''}</p>
          </div>
        </div>
      </div>

      {!running ? (
        <button
          onClick={() => setRunning(true)}
          aria-label="Start breathing exercise"
          className="btn-sunset px-8 py-3 min-h-[44px]"
        >
          Start
        </button>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <p className="text-sm text-[var(--color-on-surface-muted)]" role="status">{cycles} cycles completed</p>
          <button
            onClick={() => {
              logSession()
              setRunning(false)
              setPhase('inhale')
              setCount(4)
              setCycles(0)
              setShowHeartCheck(true)
            }}
            aria-label="Stop breathing exercise"
            className="btn-ghost px-6 py-2 text-sm min-h-[44px]"
          >
            Stop
          </button>
        </div>
      )}
    </div>
  )
}

function GroundingExercise({ onBack }: { onBack: () => void }) {
  const [step, setStep] = useState(0)
  const steps = [
    { sense: 'See', icon: Eye, prompt: 'Name 5 things you can see around you right now.', count: 5 },
    { sense: 'Touch', icon: Hand, prompt: 'Name 4 things you can physically feel.', count: 4 },
    { sense: 'Hear', icon: Ear, prompt: 'Name 3 sounds you can hear right now.', count: 3 },
    { sense: 'Smell', icon: Coffee, prompt: 'Name 2 things you can smell (or 2 smells you like).', count: 2 },
    { sense: 'Taste', icon: Coffee, prompt: 'Name 1 thing you can taste right now.', count: 1 },
  ]

  if (step >= steps.length) {
    return (
      <div className="relative min-h-screen max-md:!min-h-[100dvh] max-md:!pb-[76px] flex flex-col items-center justify-center px-6">
        <BackButton onBack={onBack} />
        <div className="text-center">
          <div className="icon-tile w-16 h-16 mx-auto mb-4">
            <Check size={28} className="text-[var(--color-primary)]" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--color-on-surface)] mb-2">You're here.</h1>
          <p className="text-sm text-[var(--color-on-surface-muted)] mb-6 max-w-sm">You've grounded yourself using your senses. Notice how you feel now compared to when you started.</p>
          <button
            onClick={onBack}
            aria-label="Complete exercise"
          className="btn-sunset px-6 py-3 min-h-[44px]"
          >
            Done
          </button>
        </div>
      </div>
    )
  }

  const s = steps[step]

  return (
    <div className="relative min-h-screen max-md:!min-h-[100dvh] max-md:!pb-[76px] flex flex-col items-center justify-center px-6">
      <BackButton onBack={onBack} />
      <div className="text-center max-w-md">
        <div className="icon-tile w-16 h-16 mx-auto mb-4" aria-hidden="true">
          <s.icon size={28} className="text-[var(--color-primary)]" />
        </div>
        <p className="text-sm text-[var(--color-on-surface-muted)] uppercase tracking-wide mb-2">Step {step + 1} of 5</p>
        <h1 className="text-2xl font-bold text-[var(--color-on-surface)] mb-3">Things you can {s.sense}</h1>
        <p className="text-[var(--color-on-surface-muted)] mb-8">{s.prompt}</p>

        <div className="flex justify-center gap-2 mb-8" aria-hidden="true">
          {Array.from({ length: s.count }).map((_, i) => (
            <div key={i} className="w-8 h-8 rounded-full bg-[var(--color-primary)]/20 border border-[var(--color-primary)]/30" />
          ))}
        </div>

        <button
          onClick={() => setStep(step + 1)}
          aria-label={step === 4 ? 'Complete grounding exercise' : 'Go to next step'}
          className="btn-sunset px-8 py-3 min-h-[44px]"
        >
          {step === 4 ? 'Complete' : 'Next'}
        </button>
      </div>
    </div>
  )
}

function CBTExercise({ onBack }: { onBack: () => void }) {
  const [situation, setSituation] = useState('')
  const [thought, setThought] = useState('')
  const [emotion, setEmotion] = useState('')
  const [evidenceFor, setEvidenceFor] = useState('')
  const [evidenceAgainst, setEvidenceAgainst] = useState('')
  const [balanced, setBalanced] = useState('')
  const [showResult, setShowResult] = useState(false)
  const phone = usePhone()
  const [step, setStep] = useState(0) // phones: one question per page

  const fields = [
    { label: '1. What happened? (Situation)', value: situation, set: setSituation, rows: 2, placeholder: 'Describe the situation...' },
    { label: '2. What thought came up?', value: thought, set: setThought, rows: 2, placeholder: 'What were you thinking?' },
    { label: '3. How did you feel?', value: emotion, set: setEmotion, rows: 1, placeholder: 'e.g., anxious, sad, angry...' },
    { label: '4. Evidence FOR this thought', value: evidenceFor, set: setEvidenceFor, rows: 2, placeholder: 'What supports this thought?' },
    { label: '5. Evidence AGAINST this thought', value: evidenceAgainst, set: setEvidenceAgainst, rows: 2, placeholder: 'What contradicts this thought?' },
    { label: '6. Balanced thought', value: balanced, set: setBalanced, rows: 3, placeholder: 'Considering all evidence, what\'s a more balanced way to think about this?' },
  ]

  return (
    <div className="relative min-h-screen max-md:!min-h-[100dvh] pb-12 px-6 md:px-10 pt-8">
      <div className="max-w-2xl mx-auto">
        <BackButton onBack={onBack} />
        <h1 className="text-2xl font-bold text-[var(--color-on-surface)] mb-2 mt-4 max-md:mt-8">CBT Thought Record</h1>
        <p className="text-sm text-[var(--color-on-surface-muted)] mb-6">Identify and challenge unhelpful thoughts with evidence.</p>

        {!(phone && showResult) && <div className="space-y-4">
          {phone && <p className="text-xs text-[var(--color-on-surface-muted)]" aria-live="polite">Question {step + 1} of {fields.length}</p>}
          {fields.map((f, i) => (phone && i !== step) ? null : (
            <div key={i} className="card p-5">
              <label htmlFor={`cbt-field-${i}`} className="text-sm font-semibold text-[var(--color-on-surface)] mb-2 block">{f.label}</label>
              {f.rows === 1 ? (
                <input
                  id={`cbt-field-${i}`}
                  value={f.value}
                  onChange={(e) => f.set(e.target.value)}
                  placeholder={f.placeholder}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--color-background)] border border-[var(--color-border)] text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-subtle)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              ) : (
                <textarea
                  id={`cbt-field-${i}`}
                  value={f.value}
                  onChange={(e) => f.set(e.target.value)}
                  placeholder={f.placeholder}
                  rows={phone ? 5 : f.rows}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--color-background)] border border-[var(--color-border)] text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-subtle)] focus:outline-none focus:border-[var(--color-primary)] resize-none"
                />
              )}
            </div>
          ))}

          <div className="flex gap-3">
            {phone && step > 0 && <button onClick={() => setStep(step - 1)} className="btn-ghost px-5 min-h-[48px]">Back</button>}
            {phone && step < fields.length - 1
              ? <button onClick={() => setStep(step + 1)} className="btn-sunset flex-1 min-h-[48px]">Next</button>
              : <button onClick={() => setShowResult(true)} aria-label="Complete CBT exercise" className="btn-sunset flex-1 py-3 min-h-[44px]">Complete Exercise</button>}
          </div>
        </div>}

        {showResult && (
          <div className="mt-6 card p-5 fade-in relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary)]/8 to-transparent" aria-hidden="true" />
            <div className="relative">
              <div className="flex items-center gap-2 mb-2">
                <Check size={18} className="text-[var(--color-primary)]" aria-hidden="true" />
                <h3 className="font-semibold text-[var(--color-primary)]">Well done</h3>
              </div>
              <p className="text-sm text-[var(--color-on-surface)]">You've taken an important step. By examining the evidence, you've given yourself a more balanced perspective. Remember: thoughts are not facts.</p>
              <button onClick={onBack} className="mt-4 text-sm text-[var(--color-primary)] hover:underline min-h-[44px]">Back to exercises →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function BodyScanExercise({ onBack }: { onBack: () => void }) {
  const [running, setRunning] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (!running) return
    if (step >= bodyScanSteps.length) return
    const timer = setTimeout(() => setStep(step + 1), 8000)
    return () => clearTimeout(timer)
  }, [running, step])

  return (
    <div className="relative min-h-screen max-md:!min-h-[100dvh] max-md:!pb-[76px] flex flex-col items-center justify-center px-6">
      <BackButton onBack={onBack} />
      <h1 className="text-2xl font-bold text-[var(--color-on-surface)] mb-2">Body Scan</h1>
      <p className="text-sm text-[var(--color-on-surface-muted)] mb-12">Progressive muscle relaxation — 5 minutes</p>

      <div className="max-w-md text-center">
        {!running ? (
          <button
            onClick={() => setRunning(true)}
            aria-label="Begin body scan"
            className="btn-sunset px-8 py-3 min-h-[44px]"
          >
            Begin
          </button>
        ) : step < bodyScanSteps.length ? (
          <div className="fade-in">
            <div className="w-32 h-32 rounded-full bg-[var(--color-primary)]/15 flex items-center justify-center mx-auto mb-6" aria-hidden="true">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[var(--color-primary-dark)] to-[var(--color-primary-light)] animate-pulse glow-sunset" />
            </div>
            <p className="text-lg text-[var(--color-on-surface)] leading-relaxed" role="status" aria-live="polite">{bodyScanSteps[step]}</p>
            <p className="text-xs text-[var(--color-on-surface-muted)] mt-4">Step {step + 1} of {bodyScanSteps.length}</p>
          </div>
        ) : (
          <div className="fade-in">
            <div className="icon-tile w-16 h-16 mx-auto mb-4">
              <Check size={28} className="text-[var(--color-primary)]" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-semibold text-[var(--color-on-surface)] mb-2">Complete</h2>
            <p className="text-sm text-[var(--color-on-surface-muted)] mb-6">Notice how your body feels now. Carry this calm with you.</p>
            <button
              onClick={() => { setRunning(false); setStep(0); onBack() }}
              aria-label="Finish body scan"
              className="btn-sunset px-6 py-3 min-h-[44px]"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
