import test from 'node:test'
import assert from 'node:assert/strict'
import { crisisResources, detectCrisis, guessRegion, resourcesFor } from '../src/lib/crisis.ts'

for (const s of ["I want to kill myself", "I don't want to live", 'I don\u2019t want to live anymore', 'I wan die', 'I no wan live again',
  "I'm thinking of ending my life", 'I feel like dying', 'thoughts of self-harm', 'Mo f\u1EB9\u0301 k\u00FA', 'Ach\u1ECDr\u1ECD m \u1ECBnw\u1EE5', 'Ina so in mutu'])
  test(`opens help: ${s}`, () => assert.equal(detectCrisis(s), true))

for (const s of ['The last time I saw my sister was great', 'I had a hard day at work', 'I want to diet', 'Mo f\u1EB9\u0301 k\u00FAr\u00F2', 'I am dying to see you'])
  test(`stays quiet: ${s}`, () => assert.equal(detectCrisis(s), false))

// Every country we serve must have a helpline of its own on the help screen.
for (const region of ['Nigeria', 'South Africa', 'UK', 'US'])
  test(`has a helpline for ${region}`, () => assert.ok(crisisResources.some((r) => r.regions.includes(region))))

for (const [zone, region] of [['Africa/Johannesburg', 'South Africa'], ['Africa/Lagos', 'Nigeria'], ['Europe/London', 'UK']])
  test(`${region} sees its own helpline first`, () => {
    assert.equal(guessRegion(zone), region)
    const list = resourcesFor(region)
    assert.ok(list[0].regions.includes(region))
    assert.equal(list.length, crisisResources.length)
  })
