// Builds the static demo for GitHub Pages from out/index.html (run page/build.mjs first).
// The sample issue has no audio and no feedback server, so player, listen buttons and rating
// buttons are hidden, and a short note says what the visitor is looking at.
// Usage from the repository root: node page/build.mjs && node page/build-demo.mjs  ->  demo/index.html
import fs from 'node:fs'

const root = new URL('..', import.meta.url)
let html = fs.readFileSync(new URL('out/index.html', root), 'utf8')

const css = '<style>'
  + '.dock,.fbs,.hear,.listen{display:none!important}'
  + 'body{padding-bottom:4rem!important}'
  + '#demo-note{position:fixed;right:14px;bottom:14px;z-index:50;max-width:min(330px,calc(100vw - 28px));'
  + 'background:#111815;color:#f4f1e8;font:500 13px/1.45 "JetBrains Mono",ui-monospace,monospace;padding:9px 14px;'
  + 'border-radius:2px;box-shadow:0 8px 24px rgba(0,0,0,.25);text-align:left}'
  + '#demo-note a{color:#3ed2a4}'
  + '</style>'
const note = '<div id="demo-note" role="note">Demo: one real issue from October 2026 with placeholder images, without audio. '
  + '<a href="https://github.com/td-sundermeyer/horizon">How it is built</a></div>'

if (!html.includes('</head>') || !html.includes('</body>')) throw new Error('unexpected page structure')
html = html.replace('</head>', css + '</head>').replace('</body>', note + '</body>')

fs.mkdirSync(new URL('demo/', root), { recursive: true })
fs.writeFileSync(new URL('demo/index.html', root), html)
fs.writeFileSync(new URL('demo/.nojekyll', root), '')
console.log('demo/index.html', html.length, 'characters')
