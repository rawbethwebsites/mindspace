// Every screen must fit one phone page (Rob, 25 Dec 2026). Needs Playwright and `npx vite --port 5189`:
//   BASE=http://localhost:5189 node tests/one-page.cjs
// Runs each screen empty and full of data, on a small and a normal phone, inside the TBN app's header.
// Against a live address it checks the empty screens only (data is added through the dev server's own code).
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright')
const base = process.env.BASE || 'https://mindspace.theboostnation.space', shots = process.env.SHOTS
const dev = base.includes('localhost')
const routes = ['/', '/journal', '/mood', '/mood?part=tags', '/mood?part=history', '/tools', '/resources', '/resources?part=signs', '/resources?part=therapy', '/resources?part=find', '/exercises', '/settings', '/settings?part=memory-you-control', '/settings?part=b-language', '/settings?part=b-night', '/settings?part=b-faith', '/settings?part=safe-mode', '/chat', '/letter-to-future-you', '/burn-it', '/rehearsal-room', '/wins-jar', '/wins-jar?part=list', '/patterns', '/patterns?part=tags', '/tonight-story', '/week-music', '/your-people', '/proof-heart', '/safe-mode', '/bridge-help', '/bridge-help?part=summary']
const looks = ['paper', 'glass', 'signal']
const seed = async () => {
  const db = await import('/src/lib/db.ts')
  const q = indexedDB.open('mindspace'); await new Promise((r) => { q.onsuccess = r })
  const t = q.result.transaction('moods', 'readwrite')
  for (let i = 0; i < 30; i++) {
    const d = new Date(Date.now() - i * 864e5), date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    t.objectStore('moods').put({ id: 'mood-' + date, date, mood: i % 3 ? 4 : i ? 1 : 0, note: 'A longer note about how the whole day went for me', tags: i % 3 ? ['exercise', 'rain'] : ['power-cut', 'traffic', 'slept-badly'], createdAt: d.getTime() })
  }
  await new Promise((r) => { t.oncomplete = r }); q.result.close()
  for (let i = 0; i < 12; i++) { await db.addWin('Sent the email I had been avoiding for two weeks, number ' + i); await db.saveJournalEntry('j' + i, 'A day worth writing about ' + i, 'Today was long and I had a lot on my mind. '.repeat(6), 'You noticed something kind.') }
  for (let i = 0; i < 3; i++) await db.saveTrustedPerson('p' + i, 'Oluwaseun Adebayo', '+234 800 000 000' + i)
  for (let i = 0; i < 4; i++) await db.saveMemory('My sister is called Tolu and lives in Ibadan')
}
;(async () => {
  const b = await chromium.launch(); let bad = 0, n = 0
  const run = async (size, full, part) => {
    const c = await b.newContext({ viewport: { width: size[0], height: size[1] }, isMobile: true, hasTouch: true, timezoneId: 'Africa/Lagos' })
    await c.addInitScript(() => { localStorage.setItem('mindspace-ack', 'true'); localStorage.setItem('mindspace-intro-seen', '1'); localStorage.setItem('mindspace-night-mode', '0'); sessionStorage.setItem('mindspace-launched', '1'); sessionStorage.setItem('mindspace-entered', '1') })
    const p = await c.newPage(), errors = []; p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(base + '/tools'); await p.waitForTimeout(600); if (full) await p.evaluate(seed)
    const check = async (name, u) => {
      await p.goto(base + u); await p.waitForTimeout(700)
      const r = await p.evaluate(() => {
        const bar = document.querySelector('.tabbar')?.getBoundingClientRect().top ?? innerHeight
        const low = Math.max(0, ...[...document.querySelectorAll('#main-content a,#main-content button,#main-content p,#main-content input,#main-content textarea,#main-content select')].filter((e) => e.checkVisibility()).map((e) => e.getBoundingClientRect().bottom))
        return [document.documentElement.scrollHeight - innerHeight, Math.round(low - bar), document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll('.pages')].some((e) => e.clientHeight < 50) ? 1 : 0, [...document.querySelectorAll('.pages-rows > *')].filter((e) => e.scrollHeight - e.clientHeight > 2).length]
      })
      const fail = r[0] > 0 || r[1] > 0 || r[2] > 0 || r[3] || r[4] || errors.length; n++; if (fail) { bad++; console.log('TOO LONG', size.join('x'), full ? 'full ' : 'empty', name, `page +${r[0]}, under tab bar +${r[1]}, sideways +${r[2]}, missing list ${r[3]}, cut rows ${r[4]}`, errors.splice(0).join(' | ')) }
      if (shots) await p.screenshot({ path: `${shots}/${size[1]}-${full ? 'full' : 'empty'}-${name.replace(/\W+/g, '_')}.png` })
    }
    for (const u of part === 0 ? routes.slice(0, 16) : part === 1 ? routes.slice(16) : []) await check(u, u)
    if (part === 2) for (const l of looks) { await p.evaluate((x) => localStorage.setItem('mindspace-look', x), l); for (const u of ['/', '/mood', '/resources', '/tools']) await check(l + ' ' + u, u) }
    await c.close()
  }
  const jobs = [[[375, 579], false], [[390, 740], false]]; if (dev) jobs.push([[375, 579], true], [[390, 740], true])
  await Promise.all(jobs.flatMap((j) => [0, 1, 2].map((part) => run(...j, part)))); await b.close()
  console.log(bad ? `${bad} of ${n} checks do not fit one page` : `All ${n} checks fit one page`); process.exit(bad ? 1 : 0)
})()
