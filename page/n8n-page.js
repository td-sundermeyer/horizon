// Code of the n8n node "Seite oder Feed bauen" (workflow "HORIZON: Seite und Podcast-Feed").
// The HTML template comes from the node "Vorlage" (page/horizon.html), this code only builds the data.
// Without parameters: page of the newest episode. ?d=YYYY-MM-DD: an older one. ?v=feed: private podcast feed.
const q = $('Seite oder Feed (Webhook)').first().json.query || {};
// In production the webhook path contains a secret. Replace with your own address.
const BASE = 'https://n8n.example.com/webhook/horizon-CHANGE-ME';
const COVER = 'https://td-sundermeyer.de/media/horizon-cover.jpg';
const rows = $('Folgen lesen').all().map((i) => i.json).filter((r) => r && r.datum);
const nachDatum = {};
const folgen = [];
for (const r of rows) {
  if (nachDatum[r.datum]) continue;
  nachDatum[r.datum] = r;
  folgen.push(r);
}
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inhalt = (r) => { try { return JSON.parse(r.inhalt) || {}; } catch (e) { return {}; } };
const datumLang = (d) => { const p = String(d).split('-'); return p[2] + '.' + p[1] + '.' + p[0]; };

if (q.v === 'feed') {
  const items = folgen.map((r) => {
    const f = inhalt(r);
    const text = (f.ueberblick || []).join(' ') + ' Textfassung mit Quellen: ' + BASE + '?d=' + r.datum;
    return '<item><title>' + esc(datumLang(r.datum) + ': ' + r.titel) + '</title>'
      + '<guid isPermaLink="false">horizon-' + esc(r.datum) + '</guid>'
      + '<pubDate>' + new Date(r.createdAt).toUTCString() + '</pubDate>'
      + '<link>' + esc(BASE + '?d=' + r.datum) + '</link>'
      + '<description>' + esc(text) + '</description>'
      + '<enclosure url="' + esc(r.audio_url) + '" length="' + Number(r.audio_bytes || 0) + '" type="audio/mpeg"/>'
      + '<itunes:duration>' + Number(r.dauer_sek || 0) + '</itunes:duration><itunes:explicit>false</itunes:explicit></item>';
  }).join('');
  const xml = '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"><channel>'
    + '<title>HORIZON</title><link>' + esc(BASE) + '</link><language>de</language>'
    + '<description>Persönliches Morgenbriefing: Welt, KI, Fotografie, Motorrad, Reisen und was sonst wichtig ist.</description>'
    + '<itunes:author>Timo Dorian Sundermeyer</itunes:author><itunes:explicit>false</itunes:explicit><itunes:block>Yes</itunes:block><itunes:category text="News"/>'
    + '<itunes:image href="' + COVER + '"/><image><url>' + COVER + '</url><title>HORIZON</title><link>' + esc(BASE) + '</link></image>'
    + items + '</channel></rss>';
  return [{ json: { typ: 'application/rss+xml; charset=utf-8', body: xml } }];
}

const r = (q.d && nachDatum[q.d]) ? nachDatum[q.d] : folgen[0];
const chronologisch = folgen.map((x) => x.datum).sort();
let aktuell = null;
if (r) {
  const f = inhalt(r);
  f.skriptAbs = String(f.skript || '').split(String.fromCharCode(10) + String.fromCharCode(10)).filter(Boolean);
  delete f.skript;
  let erzeugt = '';
  try { erzeugt = new Date(r.createdAt).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' Uhr'; } catch (e) { erzeugt = String(r.createdAt); }
  aktuell = { datum: r.datum, titel: r.titel, audio: r.audio_url, dauer: Number(r.dauer_sek || 0), nr: chronologisch.indexOf(r.datum) + 1, erzeugt, f };
}
// Feedback comes newest first. Per link the newest entry counts, separately for rating (w) and reading list (g).
const stand = {};
const gemerkt = [];
for (const z of $input.all().map((i) => i.json)) {
  if (!z || !z.link || !z.wert) continue;
  const s = stand[z.link] || (stand[z.link] = {});
  if (z.wert === 'merken' || z.wert === 'entmerken') {
    if (s.g !== undefined) continue;
    s.g = z.wert === 'merken' ? 1 : 0;
    if (s.g) gemerkt.push({ titel: z.titel, link: z.link, quelle: z.quelle, rubrik: z.rubrik, datum: z.datum });
  } else if (s.w === undefined) s.w = z.wert;
}
// Operating figures of the last 14 episodes for the section "Betrieb": size, tokens, sources without contribution.
const zahlen = (x) => {
  const f = inhalt(x);
  const st = f.quellenstatus || [];
  return { m: (f.meldungen || []).length, w: f.woerter || 0, z: f.zeichen || 0, ti: f.tokens ? f.tokens.prompt_tokens : 0, to: f.tokens ? f.tokens.completion_tokens : 0, qo: st.filter((s) => s.ok).length, qn: st.length, leer: st.filter((s) => !s.ok || !s.artikel).map((s) => s.quelle) };
};
const daten = { base: BASE, fb: BASE + '-fb', stand, gemerkt: gemerkt.slice(0, 40), folgen: folgen.map((x, i) => ({ datum: x.datum, titel: x.titel, dauer: Number(x.dauer_sek || 0), st: i < 14 ? zahlen(x) : null })), aktuell };
const json = JSON.stringify(daten).replace(/</g, String.fromCharCode(92) + 'u003c');
const vorlage = $('Vorlage').first().json.html;
return [{ json: { typ: 'text/html; charset=utf-8', body: vorlage.replace('"__DATA__"', () => json) } }];
