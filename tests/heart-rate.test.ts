import test from 'node:test'
import assert from 'node:assert/strict'
import { estimateBpm } from '../src/components/heart-rate/ppg.ts'

// A clean simulated fingertip: 20 s of red brightness pulsing at a known rate.
for (const fps of [15, 30, 60]) for (const bpm of [55, 72, 95, 120])
  test(`${bpm} bpm at ${fps} frames a second reads within 2`, () => {
    const samples = Array.from({ length: 20 * fps }, (_, i) => {
      const t = (i * 1000) / fps
      return { t, r: 150 + 3 * Math.sin((2 * Math.PI * bpm * t) / 60000) + 0.4 * Math.sin(i * 7.3), g: 20 }
    })
    const got = estimateBpm(samples, 20000).bpm
    assert.ok(got !== null && Math.abs(got - bpm) <= 2, `read ${got}`)
  })
