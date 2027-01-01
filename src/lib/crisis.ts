// Phrases that open the crisis help screen. Written the way normalise() leaves text:
// lower case, straight apostrophes dropped, no accents, single spaces.
// Whole words only, so "want to diet" or "mo fe kuro" (I want to leave) never match.
const crisisPhrases = [
  'kill myself', 'killing myself', 'kill my self', 'kms',
  'end my life', 'ending my life', 'end my own life', 'end it all', 'ending it all', 'want to end it',
  'take my life', 'take my own life', 'taking my own life', 'taking my life',
  'suicide', 'suicidal',
  'self harm', 'self harming', 'cut myself', 'cutting myself', 'hurt myself', 'hurting myself', 'harm myself', 'harming myself',
  'want to die', 'wants to die', 'wanna die', 'feel like dying', 'ready to die', 'wish i was dead', 'wish i were dead', 'wish i could die', 'rather be dead',
  'dont want to live', 'dont wanna live', 'do not want to live', 'dont want to be alive', 'dont want to be here anymore', 'no longer want to live',
  'no reason to live', 'nothing to live for', 'tired of living', 'not worth living',
  'better off dead', 'better off without me', 'everyone would be better off',
  'goodbye forever', 'final goodbye',
  // Naija Pidgin
  'wan die', 'no wan live', 'no want live', 'don tire to live', 'don tire for life', 'tire for this life',
  // Yoruba, Igbo, Hausa: "I want to die" and "kill myself"
  'mo fe ku', 'pa ara mi', 'achoro m inwu', 'gbuo onwe m', 'ina so in mutu', 'kashe kaina',
]

const normalise = (text: string) =>
  text.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // accents and tone marks
    .replace(/[\u2018\u2019\u02bc'`]/g, '') // phones type a curly apostrophe
    .replace(/[^a-z0-9]+/g, ' ')

export function detectCrisis(text: string): boolean {
  const clean = ` ${normalise(text)} `
  return crisisPhrases.some((p) => clean.includes(` ${p} `))
}

/** Opens the help screen when the words sound like danger. Returns true if it did. */
export function showCrisisIfNeeded(text: string): boolean {
  if (!detectCrisis(text)) return false
  window.dispatchEvent(new CustomEvent('show-crisis'))
  return true
}

export const crisisResources = [
  {
    name: 'Find A Helpline: Nigeria',
    phone: '',
    text: '',
    url: 'https://findahelpline.com/countries/ng/topics/suicidal-thoughts',
    regions: ['Nigeria'],
    description: 'Free, confidential crisis lines in Nigeria, many open 24/7, checked and kept up to date.',
  },
  {
    // Number and 24-hour toll-free status read on sadag.org, 1 Jan 2027
    name: 'SADAG Suicide Crisis Helpline',
    phone: '0800 567 567',
    text: '',
    url: 'https://www.sadag.org',
    regions: ['South Africa'],
    description: 'Free 24/7 suicide crisis helpline in South Africa.',
  },
  {
    name: 'Samaritans',
    phone: '116 123',
    text: '',
    url: 'https://www.samaritans.org',
    regions: ['UK', 'Ireland'],
    description: '24/7 free support for anyone struggling to cope.',
  },
  {
    name: '988 Suicide & Crisis Lifeline',
    phone: '988',
    text: 'Text 988',
    url: 'https://988lifeline.org',
    regions: ['US', 'Canada'],
    description: '24/7 free and confidential support for people in distress.',
  },
  {
    name: 'Crisis Text Line',
    phone: '',
    text: 'Text HOME to 741741',
    url: 'https://www.crisistextline.org',
    regions: ['US'],
    description: 'Free 24/7 crisis support via text message.',
  },
  {
    name: 'Shout',
    phone: '',
    text: 'Text SHOUT to 85258',
    url: 'https://giveusashout.org',
    regions: ['UK'],
    description: 'Free, confidential 24/7 text support in the UK.',
  },
  {
    name: 'Text About It',
    phone: '',
    text: 'Text HELLO to 50808',
    url: 'https://www.textaboutit.ie',
    regions: ['Ireland'],
    description: 'Free 24/7 text support in Ireland.',
  },
  {
    name: 'International Association for Suicide Prevention',
    phone: '',
    text: '',
    url: 'https://www.iasp.info/resources/Crisis_Centres/',
    regions: ['Global'],
    description: 'Find crisis centers and hotlines worldwide.',
  },
  {
    name: 'SAMHSA National Helpline',
    phone: '1-800-662-4357',
    text: '',
    url: 'https://www.samhsa.gov/find-help/national-helpline',
    regions: ['US'],
    description: 'Free, confidential, 24/7 treatment referral and information.',
  },
  {
    name: 'The Trevor Project',
    phone: '1-866-488-7386',
    text: 'Text START to 678-678',
    url: 'https://www.thetrevorproject.org',
    regions: ['US'],
    description: 'Crisis intervention for LGBTQ+ youth (24/7).',
  },
]

/** The person's country, read from the phone's own clock setting. */
export function guessRegion(zone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  if (zone === 'Africa/Lagos') return 'Nigeria'
  if (zone === 'Africa/Johannesburg') return 'South Africa'
  if (zone === 'Europe/London') return 'UK'
  if (zone === 'Europe/Dublin') return 'Ireland'
  if (/America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns)/.test(zone)) return 'Canada'
  if (/America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Anchorage)/.test(zone)) return 'US'
  return 'Global'
}

/** The same helplines, with the person's own country at the top. */
export function resourcesFor(region: string) {
  const mine = crisisResources.filter((r) => r.regions.includes(region))
  return [...mine, ...crisisResources.filter((r) => !mine.includes(r))]
}
