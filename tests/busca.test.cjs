'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const {search, count} = require('../busca/ativos.js')

function check(query, kind, ...symbols) {
  const result = search(query)
  assert.equal(result.kind, kind, String(query))
  assert.deepEqual(result.items.map(item => item.symbol), symbols, String(query))
}

test('separa o índice do dólar do par de câmbio', () => {
  check(' Dxy ', 'match', 'DX-Y.NYB')
  check('índice do dolar', 'match', 'DX-Y.NYB')
  check('USD/BRL', 'match', 'USDBRL=X')
})

test('distingue metais à vista de contratos futuros', () => {
  for (const query of ['XAU', 'xau/usd', 'ouro spot']) check(query, 'match', 'XAU')
  check('XAGUSD', 'match', 'XAG')
  check('ouro futuro', 'match', 'GC=F')
  check('prata futura', 'match', 'SI=F')
  for (const query of ['Prata', 'silver']) check(query, 'choice', 'SI=F', 'XAG')
  check('gold', 'choice', 'GC=F', 'XAU')
})

test('petróleo permite escolher o contrato', () => {
  for (const query of ['petróleo', 'petroleo', '  CRUDE   Oil  ']) check(query, 'choice', 'BZ=F', 'CL=F')
  check('brent', 'match', 'BZ=F')
  check('WTI', 'match', 'CL=F')
})

test('APPL apenas sugere Apple', () => {
  check('appl', 'suggestion', 'AAPL')
  for (const query of ['aapl', 'Apple', 'AAPL.US']) check(query, 'match', 'AAPL')
})

test('preserva o mercado e as classes de ações', () => {
  check('Petrobras', 'choice', 'PETR4.SA', 'PETR3.SA')
  check('petr4', 'match', 'PETR4.SA')
  check('petr3.sa', 'match', 'PETR3.SA')
  check('vale', 'match', 'VALE')
  check('vale3', 'match', 'VALE3.SA')
  check('B5P211', 'match', 'B5P211.SA')
  check('brk-b', 'match', 'BRK.B')
  check('0700.HK', 'match', '0700.HK')
})

test('candidatos da B3 não ganham confirmação automática', () => {
  for (const query of ['A1AP34', 'EQMA3B', 'ZZZZ11']) {
    check(query, 'candidate', query + '.SA')
    assert.equal(search(query + '.SA').items[0].market, 'Não verificado')
  }
})

test('busca parcial mostra sugestões sem repetir símbolos', () => {
  assert.ok(count >= 75)
  check('petrob', 'suggestion', 'PETR4.SA', 'PETR3.SA')
  check('bren', 'suggestion', 'BZ=F')
})

test('ignora entradas vazias, comandos e formatos inválidos', () => {
  for (const query of [null, {}, '', '   ', '/HELP', '123456', 'PETR4..SA', '<script>', 'X'.repeat(101)]) {
    check(query, 'none')
  }
})
