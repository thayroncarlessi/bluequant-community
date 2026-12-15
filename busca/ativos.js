'use strict'

// BlueQuant Community · catálogo de pesquisa, sem preços ou ordens.
// Cada linha contém código, nome, mercado e formas adicionais de pesquisar.
const BlueQuantSearch = (() => {
  const rows = [
    ['^BVSP', 'Ibovespa', 'Índice', 'IBOV', 'BVSP', 'Bovespa'],
    ['^GSPC', 'S&P 500', 'Índice', 'SPX', 'SP500', 'SP 500', 'S&P500'],
    ['^IXIC', 'Nasdaq Composite', 'Índice', 'NASDAQ', 'IXIC'],
    ['^VIX', 'CBOE Volatility Index', 'Índice', 'VIX', 'volatilidade'],
    ['DX-Y.NYB', 'Índice do dólar', 'Índice', 'DXY', 'USDX', 'US Dollar Index', 'Dólar americano · DXY'],
    ['USDBRL=X', 'Dólar / Real', 'Câmbio', 'USD/BRL', 'USDBRL', 'Dólar / Real · PTAX', 'dólar'],
    ['^TNX', 'Treasury 10Y Yield', 'Juros', 'US10Y', 'TNX'],
    ['^TYX', 'Treasury 30Y Yield', 'Juros', 'US30Y', 'TYX'],
    ['XAU', 'Ouro à vista', 'Spot · USD/oz', 'XAU/USD', 'XAUUSD', 'XAU-USD', 'ouro spot', 'gold spot'],
    ['XAG', 'Prata à vista', 'Spot · USD/oz', 'XAG/USD', 'XAGUSD', 'XAG-USD', 'prata spot', 'silver spot'],
    ['GC=F', 'Ouro · contrato futuro', 'Futuro', 'GOLD F', 'ouro futuro', 'gold futures'],
    ['SI=F', 'Prata · contrato futuro', 'Futuro', 'prata futura', 'silver futures'],
    ['BZ=F', 'Petróleo Brent', 'Futuro', 'brent', 'brent crude oil', 'brent oil'],
    ['CL=F', 'Petróleo WTI', 'Futuro', 'WTI', 'WTI crude oil', 'West Texas Intermediate'],
    ['NG=F', 'Gás natural Henry Hub', 'Futuro', 'gás natural', 'natural gas', 'henry hub'],
    ['HG=F', 'Cobre', 'Futuro', 'copper'],
    ['TIO=F', 'Minério 62% Fe · CFR China', 'Futuro', 'minério de ferro', 'iron ore'],
    ['ZC=F', 'Milho', 'Futuro', 'corn'],
    ['ZS=F', 'Soja', 'Futuro', 'soybeans'],
    ['ZW=F', 'Trigo', 'Futuro', 'wheat'],
    ['KC=F', 'Café arábica', 'Futuro', 'café', 'coffee', 'arabica coffee'],
    ['CC=F', 'Cacau', 'Futuro', 'cocoa'],
    ['BTC-USD', 'Bitcoin USD', 'Cripto', 'BTC', 'BTCUSD', 'BTC/USD', 'bitcoin'],
    ['ETH-USD', 'Ethereum USD', 'Cripto', 'ETH', 'ETHUSD', 'ETH/USD', 'ethereum'],
    ['PETR4.SA', 'Petrobras PN', 'B3'],
    ['PETR3.SA', 'Petrobras ON', 'B3'],
    ['VALE3.SA', 'Vale ON', 'B3'],
    ['VALE', 'Vale ADR', 'EUA'],
    ['ITUB4.SA', 'Itaú Unibanco PN', 'B3', 'Itaú'],
    ['BBDC4.SA', 'Banco Bradesco PN', 'B3', 'Bradesco'],
    ['ABEV3.SA', 'Ambev ON', 'B3', 'Ambev'],
    ['B3SA3.SA', 'B3 ON', 'B3'],
    ['BBAS3.SA', 'Banco do Brasil ON', 'B3', 'Banco do Brasil'],
    ['WEGE3.SA', 'WEG ON', 'B3', 'WEG'],
    ['BOVA11.SA', 'ETF iShares Ibovespa', 'ETF · B3'],
    ['LFTS11.SA', 'Tesouro Selic ETF', 'ETF · B3'],
    ['IRFM11.SA', 'Títulos prefixados', 'ETF · B3'],
    ['B5P211.SA', 'Inflação até 5 anos', 'ETF · B3'],
    ['IMAB11.SA', 'Inflação ampla', 'ETF · B3'],
    ['IB5M11.SA', 'Inflação acima de 5 anos', 'ETF · B3'],
    ['SPY', 'SPDR S&P 500 ETF', 'ETF · EUA'],
    ['QQQ', 'Invesco Nasdaq 100 ETF', 'ETF · EUA'],
    ['TLT', 'iShares 20+ Year Treasury Bond ETF', 'ETF · EUA', 'UST 20Y+ (TLT)'],
    ['IEF', 'iShares 7–10 Year Treasury Bond ETF', 'ETF · EUA', 'UST 7–10Y (IEF)'],
    ['SHY', 'iShares 1–3 Year Treasury Bond ETF', 'ETF · EUA', 'UST 1–3Y (SHY)'],
    ['AAPL', 'Apple Inc.', 'EUA', 'Apple', 'AAPL.US'],
    ['MSFT', 'Microsoft Corporation', 'EUA', 'Microsoft'],
    ['GOOGL', 'Alphabet Inc.', 'EUA', 'Alphabet', 'Google'],
    ['AMZN', 'Amazon.com Inc.', 'EUA', 'Amazon'],
    ['NVDA', 'NVIDIA Corporation', 'EUA', 'Nvidia'],
    ['TSLA', 'Tesla Inc.', 'EUA', 'Tesla'],
    ['META', 'Meta Platforms Inc.', 'EUA'],
    ['BRK.B', 'Berkshire Hathaway Inc.', 'EUA', 'BRK-B', 'BRK/B'],
    ['JPM', 'JPMorgan Chase & Co.', 'EUA', 'JP Morgan'],
    ['V', 'Visa Inc.', 'EUA', 'Visa'],
    ['0700.HK', 'Tencent Holdings Ltd.', 'Hong Kong', 'Tencent'],
    ['9988.HK', 'Alibaba Group Holding Ltd.', 'Hong Kong', 'Alibaba'],
    ['1211.HK', 'BYD Company Ltd.', 'Hong Kong', 'BYD'],
    ['600519.SS', 'Kweichow Moutai Co., Ltd.', 'Xangai'],
    ['300750.SZ', 'Contemporary Amperex Technology Co., Ltd.', 'Shenzhen', 'CATL'],
    ['7203.T', 'Toyota Motor Corporation', 'Tóquio', 'Toyota'],
    ['6758.T', 'Sony Group Corporation', 'Tóquio', 'Sony'],
    ['8306.T', 'Mitsubishi UFJ Financial Group', 'Tóquio', 'MUFG'],
    ['9984.T', 'SoftBank Group Corp.', 'Tóquio', 'SoftBank'],
    ['8035.T', 'Tokyo Electron Limited', 'Tóquio'],
    ['SAP.DE', 'SAP SE', 'Alemanha'],
    ['SIE.DE', 'Siemens AG', 'Alemanha', 'Siemens'],
    ['MC.PA', 'LVMH Moët Hennessy Louis Vuitton SE', 'Paris', 'LVMH'],
    ['AIR.PA', 'Airbus SE', 'Paris', 'Airbus'],
    ['AZN.L', 'AstraZeneca PLC', 'Londres', 'AstraZeneca'],
    ['SHEL.L', 'Shell plc', 'Londres', 'Shell'],
    ['ASML.AS', 'ASML Holding N.V.', 'Amsterdã', 'ASML'],
    ['NESN.SW', 'Nestlé S.A.', 'Suíça', 'Nestlé'],
    ['ROP.SW', 'Roche Holding AG', 'Suíça', 'Roche'],
    ['RACE.MI', 'Ferrari N.V.', 'Milão', 'Ferrari']
  ]

  function clean(value) {
    return value.normalize('NFKD').replace(/\p{M}/gu, '').trim().replace(/\s+/g, ' ').toUpperCase()
  }

  const aliases = new Map()
  const catalog = new Map()
  for (const [symbol, name, market, ...words] of rows) {
    const entry = Object.freeze({symbol, name, market})
    if (catalog.has(symbol)) throw Error('Código repetido: ' + symbol)
    catalog.set(symbol, entry)
    if (symbol.endsWith('.SA')) words.push(symbol.slice(0, -3))
    for (const word of [symbol, name, ...words]) {
      const key = clean(word)
      if (aliases.has(key) && aliases.get(key) !== symbol) throw Error('Conflito: ' + key)
      aliases.set(key, symbol)
    }
  }

  const choices = new Map()
  for (const [terms, ids] of [
    [['petróleo', 'óleo', 'oil', 'crude', 'crude oil', 'petróleo bruto'], ['BZ=F', 'CL=F']],
    [['ouro', 'gold'], ['GC=F', 'XAU']],
    [['prata', 'silver'], ['SI=F', 'XAG']],
    [['petrobras', 'petro'], ['PETR4.SA', 'PETR3.SA']]
  ]) for (const term of terms) choices.set(clean(term), ids)

  // A B3-shaped string is a candidate, not evidence that it is listed or tradable.
  function search(input) {
    const empty = {kind: 'none', items: []}
    if (typeof input !== 'string' || input.length > 100) return empty
    const q = clean(input)
    if (!q || q.startsWith('/') || q.includes('..')) return empty
    function result(kind, ids) { return {kind, items: ids.map(id => catalog.get(id))} }
    if (choices.has(q)) return result('choice', choices.get(q))
    if (q === 'APPL') return result('suggestion', ['AAPL'])
    if (aliases.has(q)) return result('match', [aliases.get(q)])
    if (/^[A-Z0-9]{4}\d{1,2}B?(?:\.SA)?$/.test(q) && /[A-Z]/.test(q.split('.')[0].slice(0, 4))) {
      const symbol = q.replace(/\.SA$/, '') + '.SA'
      return {kind: 'candidate', items: [{symbol, name: 'Conferir listagem na B3', market: 'Não verificado'}]}
    }
    if (q.length < 2) return empty
    const found = new Set()
    for (const [name, id] of aliases) {
      if (name.startsWith(q) || (q.length >= 3 && name.includes(' ' + q))) found.add(id)
    }
    return found.size ? result('suggestion', [...found].slice(0, 8)) : empty
  }
  return Object.freeze({search, count: catalog.size})
})()

if (typeof module !== 'undefined' && module.exports) module.exports = BlueQuantSearch
