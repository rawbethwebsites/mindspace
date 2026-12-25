import { settingsSections } from '../features'
import { deleteEverything } from './Resources'
import { PartHeader, PartRow, usePart } from '../components/OneScreen'

export default function Settings() {
  const { phone, part, open, close } = usePart()
  const section = settingsSections.find((s) => s.id === part)
  if (section) return (
    <div className={`app-page setting-part ${section.id === 'memory-you-control' ? 'fit' : ''}`}><div><PartHeader title={section.title} onBack={close} /><div className="grow">{section.element}</div></div></div>
  )
  if (phone) return (
    <div className="app-page fit">
      <div>
        <h1 className="page-title">Settings</h1>
        {settingsSections.map((s) => <PartRow key={s.id} title={s.title} onClick={() => open(s.id)} />)}
        <PartRow title="Delete all my data" note="Your entries stay on this device, except what you send to the AI" onClick={deleteEverything} />
      </div>
    </div>
  )
  return (
    <div className="app-page">
      <div className="max-w-2xl mx-auto">
        <p className="page-kicker mb-1.5">Make it yours</p>
        <h1 className="page-title mb-6">Settings</h1>
        {settingsSections.length === 0 && <p className="text-[var(--text-muted)]">Nothing to set yet.</p>}
        <div className="space-y-4">
          {settingsSections.map((s) => (
            <section key={s.id} className="card p-5">
              <h2 className="panel-label mb-3">{s.title}</h2>
              {s.element}
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
