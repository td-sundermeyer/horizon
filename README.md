# HORIZON

**My personal morning briefing: news sources in, a three-page newspaper and a ten-minute podcast out. Built in n8n.**

**[Open the demo issue](https://td-sundermeyer.github.io/horizon/)**: one real issue as a static page, with placeholder images and without audio.

![HORIZON, the job and tech page of one issue](docs/images/desktop-beruf.png)

Every morning at 5:40 an n8n workflow reads about fifty RSS feeds, an AI editor picks around 25 stories for three pages (news, work, personal interests) and writes a podcast script. Text to speech turns it into an episode with chapter marks. The page and a private podcast feed are served from n8n.

<sub>🇩🇪 HORIZON ist mein persönliches Morgenbriefing: rund fünfzig Quellen, eine KI-Redaktion, drei Seiten und ein Podcast von etwa zehn Minuten. Läuft komplett in n8n auf meinem eigenen Server.</sub>

## How it works

```mermaid
flowchart LR
    A[~50 RSS feeds] --> B[Code: parse, dedupe,<br/>age limits, skip what<br/>ran in the last 2 issues]
    W[Weather API] --> C
    B --> C[AI editor<br/>one call, JSON out]
    C --> D[Code: attach links<br/>and images]
    C --> E[Text to speech<br/>per paragraph]
    E --> F[Code: join MP3,<br/>chapter marks]
    D --> G[Page + podcast feed]
    F --> G
    classDef ai fill:#e6f4ee,stroke:#067054,color:#111
    classDef code fill:#eeeeee,stroke:#555555,color:#111
    class C,E ai
    class A,B,D,F,G,W code
```

## A few decisions I like

- **The model only sees a shortened candidate list** and may only use what is in it. Links and sources are attached by code afterwards, so the AI cannot invent a source.
- **One model call for all three pages** with a fixed JSON format: cheaper and consistent.
- **No repeats:** stories from the last two issues are filtered in code. Sundays get a weekly review.
- **Chapter marks without a library:** the length of each audio part is calculated from its MP3 frames in plain JavaScript.
- **Small rules stay rules:** "is it a motorcycle day?" is a weather threshold in code, not a model call.
- **Feedback buttons** (more, less, save) flow back into the next editorial brief as a soft tendency.

<table>
<tr>
<td width="68%"><img src="docs/images/desktop.png" alt="HORIZON front page with lead story and one-minute summary"></td>
<td width="32%"><img src="docs/images/mobile.png" alt="HORIZON on a phone"></td>
</tr>
</table>

## What is in this repository

- [workflows/horizon-episode.json](workflows/horizon-episode.json): the n8n workflow that produces an episode (19 nodes). Credentials and private addresses removed, weather location set to Hamburg.
- [page/](page/): the page template (one HTML file, data embedded as JSON), the code of the n8n node that serves page and feed, and a build script for a local preview.
- [sample/episode.json](sample/episode.json): one real issue with placeholder images and no audio.

Preview locally: `node page/build.mjs`, then open `out/index.html`. The static demo for GitHub Pages: `node page/build-demo.mjs` writes `demo/`.

## Status

Ran daily from October 2026, currently paused. Estimated cost per issue: 20 to 25 cents (model plus speech), not measured exactly. Built for one reader, not a product.

**Stack:** n8n · OpenAI (text and speech) · Open-Meteo · Nextcloud · n8n Data Tables · plain HTML, CSS and JavaScript. Built with Claude Code.

---

Built by [Timo Dorian Sundermeyer](https://td-sundermeyer.de) · [LinkedIn](https://www.linkedin.com/in/timo-dorian-sundermeyer)
