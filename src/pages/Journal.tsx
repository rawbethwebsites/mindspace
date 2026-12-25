import { useState, type ReactNode } from 'react'
import { BookOpen, Sparkles, Trash2, Loader2, Plus } from 'lucide-react'
import { getJournalEntries, saveJournalEntry, deleteJournalEntry, addWin } from '../lib/db'
import { getJournalReflection, AI_ENABLED } from '../lib/ai'
import { showCrisisIfNeeded } from '../lib/crisis'
import { Pages, usePhone } from '../components/OneScreen'
import { useEffect } from 'react'

type Entry = { id: string; title: string; body: string; reflection?: string; createdAt: number; updatedAt: number }

type StoredJournal = Awaited<ReturnType<typeof getJournalEntries>>[number]
function EntryList({ phone, items, render }: { phone: boolean; items: StoredJournal[]; render: (entry: StoredJournal) => ReactNode }) {
  return phone ? <Pages label="Entries" items={items} rowHeight={104} render={render} /> : <div className="space-y-4">{items.map(render)}</div>
}

export default function Journal() {
  const phone = usePhone()
  const [entries, setEntries] = useState<Entry[]>([])
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [reflection, setReflection] = useState<string | undefined>(undefined)
  const [gettingReflection, setGettingReflection] = useState(false)

  useEffect(() => {
    loadEntries()
  }, [])

  const loadEntries = async () => {
    const all = await getJournalEntries()
    setEntries(all as Entry[])
  }

  const newEntry = () => {
    setEditing(true)
    setEditId(null)
    setTitle('')
    setBody('')
    setReflection(undefined)
  }

  const editEntry = (entry: Entry) => {
    setEditing(true)
    setEditId(entry.id)
    setTitle(entry.title)
    setBody(entry.body)
    setReflection(entry.reflection)
  }

  const handleSave = async () => {
    if (!title.trim() && !body.trim()) return
    showCrisisIfNeeded(`${title}\n${body}`)
    const id = editId || `journal-${Date.now()}`
    await saveJournalEntry(id, title.trim() || 'Untitled', body.trim(), reflection)
    setEditing(false)
    loadEntries()
  }

  const handleCancel = () => {
    const original = entries.find((e) => e.id === editId)
    const changed = title !== (original?.title ?? '') || body !== (original?.body ?? '')
    if (changed && !window.confirm('Leave without saving what you wrote?')) return
    setEditing(false)
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this entry? This cannot be undone.')) return
    await deleteJournalEntry(id)
    loadEntries()
  }

  const handleAddToWins = async (entry: Entry) => {
    const snippet = entry.title.trim() || entry.body.trim().slice(0, 80)
    if (!snippet) return
    await addWin(snippet)
    // Quiet feedback — the small badge on the card already hints a reflection exists.
  }

  const handleReflection = async () => {
    if (!body.trim()) return
    showCrisisIfNeeded(body)
    setGettingReflection(true)
    try {
      const r = await getJournalReflection(body)
      setReflection(r)
      if (editId) {
        await saveJournalEntry(editId, title || 'Untitled', body, r)
      }
    } catch {
      setReflection('Unable to get reflection right now. Please try again later.')
    } finally {
      setGettingReflection(false)
    }
  }

  if (editing) {
    return (
      <div className="app-page fit">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="page-title text-2xl">{editId ? 'Edit Entry' : 'New Entry'}</h1>
            <button onClick={handleCancel} className="text-sm text-[var(--color-on-surface-muted)] hover:text-[var(--color-on-surface)]">Cancel</button>
          </div>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title..."
            className="w-full px-4 py-3 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-lg font-semibold text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-subtle)] focus:outline-none focus:border-[var(--color-primary)] transition-colors mb-4"
          />

          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write freely... this is your space."
            rows={12}
            className="grow w-full px-4 py-3 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-subtle)] focus:outline-none focus:border-[var(--color-primary)] transition-colors resize-none mb-4 leading-relaxed"
          />

          {reflection && (
            <div className="card p-4 mb-4 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary)]/8 to-transparent" aria-hidden="true" />
              <div className="relative">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={16} className="text-[var(--color-primary)]" />
                  <span className="text-xs font-semibold text-[var(--color-primary)] uppercase tracking-wide">AI Reflection</span>
                </div>
                <p className="text-sm text-[var(--color-on-surface)] italic leading-relaxed">{reflection}</p>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              className="btn-sunset flex-1 py-3"
            >
              Save Entry
            </button>
            {AI_ENABLED && <button
              onClick={handleReflection}
              disabled={!body.trim() || gettingReflection}
              className="px-4 py-3 rounded-lg bg-[var(--color-surface)] border border-[var(--color-primary)]/30 text-[var(--color-primary)] font-medium hover:bg-[var(--color-surface-hover)] transition-colors disabled:opacity-40 flex items-center gap-2"
            >
              {gettingReflection ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {reflection ? 'New Reflection' : 'Get Reflection'}
            </button>}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app-page fit glow-bg">
      <div className="max-w-3xl mx-auto">
        <header className="flex items-start justify-between gap-4 mb-8">
          <div>
            <p className="page-kicker mb-2">Private reflection</p>
            <h1 className="page-title mb-2">Journal</h1>
            <p className="page-subtitle">{AI_ENABLED ? 'Write freely. Entries stay on this device. If you ask for a reflection, that entry goes to our AI to get one.' : 'Write freely. Your entries stay on this device.'}</p>
          </div>
          <button
            onClick={newEntry}
            className="btn-sunset shrink-0 whitespace-nowrap flex items-center gap-2 px-4 py-2.5 text-sm min-h-[44px]"
          >
            <Plus size={16} /> New Entry
          </button>
        </header>

        {entries.length === 0 ? (
          <div className="text-center py-20">
            <div className="icon-tile w-16 h-16 mx-auto mb-4">
              <BookOpen size={28} className="text-[var(--color-primary)]" />
            </div>
            <h3 className="text-lg font-semibold text-[var(--color-on-surface)] mb-2">Your journal is empty</h3>
            <p className="text-sm text-[var(--color-on-surface-muted)] mb-6">Writing can help you process and reflect. Start your first entry.</p>
            <button
              onClick={newEntry}
              className="btn-sunset px-6 py-3"
            >
              Write first entry
            </button>
          </div>
        ) : (
          <EntryList phone={phone} items={entries} render={entry => (
              <div
                key={entry.id}
                onClick={() => editEntry(entry)}
                className="card card-hover p-5 max-md:!py-2 cursor-pointer group"
              >
                <div className="flex items-start justify-between mb-2 max-md:mb-0 max-md:items-center">
                  <h3 className="max-md:truncate font-semibold text-[var(--color-on-surface)]">{entry.title}</h3>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleAddToWins(entry) }}
                      aria-label="Add this entry to your wins jar"
                      title="Add to wins jar"
                      className="md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 text-[var(--color-on-surface-muted)] hover:text-[var(--color-primary)] transition-all min-w-[44px] min-h-[44px] flex items-center justify-center"
                    >
                      <Sparkles size={15} aria-hidden="true" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(entry.id) }}
                      aria-label="Delete this entry"
                      className="md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 text-[var(--color-on-surface-muted)] hover:text-[var(--color-error)] transition-all min-w-[44px] min-h-[44px] flex items-center justify-center"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[var(--color-on-surface-muted)] line-clamp-1 md:line-clamp-2 mb-3 max-md:mb-0">{entry.body}</p>
                {entry.reflection && (
                  <div className="wide-only flex items-start gap-2 text-xs text-[var(--color-primary)] italic">
                    <Sparkles size={12} className="mt-0.5 shrink-0" />
                    <span className="line-clamp-2">{entry.reflection}</span>
                  </div>
                )}
                <p className="text-xs text-[var(--color-on-surface-subtle)] mt-2 max-md:mt-0.5">
                  {new Date(entry.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
          )} />
        )}
      </div>
    </div>
  )
}
