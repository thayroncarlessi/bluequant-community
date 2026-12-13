'use strict'

// Run only on a trusted, checksum-verified Windows ZIP extracted locally.
// These checks exercise the packaged modules directly, without starting Electron.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { resolve, join } = require('node:path')
const { existsSync } = require('node:fs')

const root = process.argv[2]
if (!root || !existsSync(join(root, 'resources', 'app', 'math.js'))) {
  console.error('Usage: node tests/market-data.cjs "./BlueQuant Community"')
  process.exit(2)
}

const app = resolve(root, 'resources', 'app')
const { metrics } = require(join(app, 'math.js'))
const data = require(join(app, 'data.cjs'))
const observations = [
  { d: '2025-12-30', c: 100 },
  { d: '2026-01-02', c: 110 },
  { d: '2026-01-05', c: 121 }
]

function percent(fraction) {
  assert.ok(Number.isFinite(fraction), 'Expected a finite return')
  return Number((fraction * 100).toFixed(6))
}

test('Control | a flat series with a prior close returns 0%', () => {
  assert.equal(percent(metrics(observations.map(row => ({ ...row, c: 100 }))).ytd), 0)
})

test('YTD | include the first trading day', () => {
  assert.equal(percent(metrics(observations).ytd), 21)
})

test('YTD | a missing prior year is unavailable', () => {
  assert.equal(metrics(observations.slice(1)).ytd, null)
})

const epoch = date => Date.parse(date) / 1000

function history(t, symbol, dates, closes, meta) {
  const result = {
    meta: { symbol, ...meta },
    timestamp: dates.map(epoch),
    indicators: { quote: [{ close: closes }] }
  }
  t.mock.method(globalThis, 'fetch', async () => Response.json({ chart: { result: [result] } }))
  return data.history(symbol)
}

test('Daily bars | retain the latest valid close and sort by day', async t => {
  const h = await history(t, 'DAILY',
    ['2025-07-04T12:00Z', '2025-07-03T18:00Z', '2025-07-03T15:00Z', '2025-07-03T19:00Z'],
    [121, 110, 100, null], { exchangeTimezoneName: 'UTC', gmtoffset: 0 })
  assert.deepEqual(h.points.map(p => [p.d, p.c]), [['2025-07-03', 110], ['2025-07-04', 121]])
})

test('Exchange dates | apply the historical UTC offset', async t => {
  // 04:30 UTC in January is 23:30 on the previous day in New York.
  const h = await history(t, 'ZONE', ['2026-01-07T04:30Z', '2026-01-07T15:00Z'],
    [100, 110], { exchangeTimezoneName: 'America/New_York', gmtoffset: -4 * 3600 })
  assert.deepEqual(h.points.map(p => p.d), ['2026-01-06', '2026-01-07'])
})

test('Live quote | use the previous close while the current bar is pending', async t => {
  const dates = ['2026-01-05T15:00Z', '2026-01-06T15:00Z', '2026-01-07T15:00Z']
  const h = await history(t, 'PENDING', dates, [100, 110, null], {
    exchangeTimezoneName: 'UTC', regularMarketPrice: 121, regularMarketTime: epoch(dates[2])
  })
  assert.equal(percent(h.delta / 100), 10)
  assert.equal(h.date, '2026-01-07')
  assert.equal(h.points.length, 2)
})

test('News | reuse cached results until the user requests a refresh', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('<rss/>'))
  await data.news('DEMO')
  await data.news('DEMO')
  assert.equal(fetch.mock.callCount(), 1)
  await data.news('DEMO', true)
  assert.equal(fetch.mock.callCount(), 2)
})
