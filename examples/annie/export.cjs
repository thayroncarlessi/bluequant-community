// Run only against the verified public Windows 1.3.0 Beta 1 ZIP.
'use strict'
const { readFileSync, writeFileSync } = require('node:fs')
const { resolve, join } = require('node:path')
const { createHash } = require('node:crypto')

if (!process.argv[2]) throw Error('Uso: node export.cjs "pasta do BlueQuant Community"')
const file = resolve(process.argv[2], 'resources', 'app', 'math.js')
const digest = createHash('sha256').update(readFileSync(file)).digest('hex')
if (digest !== '4e10c201d252e376fc7a6b90fd33f204dda69790331f3b4886a61274b174bd3f') {
  throw Error('Módulo diferente da Beta 1 validada. Exportação cancelada.')
}
const { metrics } = require(file)
const { ytd } = metrics([
  { d: '2025-12-30', c: 100 },
  { d: '2026-01-02', c: 110 },
  { d: '2026-01-05', c: 121 }
])
if (!Number.isFinite(ytd)) throw Error('Indicador indisponível.')
const snapshot = { sample: 'bq-win-1.3.0-beta1-ytd', percent: Number((100 * ytd).toFixed(6)) }
writeFileSync(join(__dirname, 'terminal.json'), JSON.stringify(snapshot) + '\n')
console.log(snapshot)
