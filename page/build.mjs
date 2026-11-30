// Builds a static preview of the HORIZON page: runs the same code as the n8n node "Seite oder Feed bauen"
// (page/n8n-page.js) with the sample episode and the template page/horizon.html.
// Usage from the repository root: node page/build.mjs  ->  out/index.html
import fs from 'node:fs'

const root = new URL('..', import.meta.url)
const read = (p) => fs.readFileSync(new URL(p, root), 'utf8').replace(/\r\n/g, '\n')
const template = read('page/horizon.html')
const code = read('page/n8n-page.js')
const rows = JSON.parse(read('sample/episode.json'))

const nodes = { 'Seite oder Feed (Webhook)': { query: {} }, Vorlage: { html: template } }
const $ = (name) => ({ first: () => ({ json: nodes[name] }), all: () => (name === 'Folgen lesen' ? rows.map((json) => ({ json })) : []) })
const $input = { all: () => [] }
const result = new Function('$', '$input', code)($, $input)

fs.mkdirSync(new URL('out/', root), { recursive: true })
fs.writeFileSync(new URL('out/index.html', root), result[0].json.body)
console.log('out/index.html', result[0].json.body.length, 'characters')
