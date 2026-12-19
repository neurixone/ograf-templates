<p align="center">
  <img src="docs/showcase.png" alt="NeurixOne OGraf templates on air: score bug, studio clock, lower third, poll results and news ticker" width="100%">
</p>

<h1 align="center">NeurixOne OGraf Templates</h1>

<p align="center">
  Free, broadcast-ready HTML graphics built on the <a href="https://ograf.ebu.io">EBU OGraf</a> open standard.<br>
  Use them in <a href="https://neurixone.com">Neurix Live</a> or in any OGraf-compatible renderer.
</p>

<p align="center">
  <a href="https://github.com/neurixone/ograf-templates/actions/workflows/ci.yml"><img src="https://github.com/neurixone/ograf-templates/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0088fc" alt="MIT License"></a>
  <a href="https://ograf.ebu.io"><img src="https://img.shields.io/badge/EBU%20OGraf-v1-0088fc" alt="EBU OGraf v1"></a>
</p>

---

## Templates

| Template | What it does | Custom actions |
|---|---|---|
| [**Lower Third**](graphics/lower-third) | Name and title with an optional tag such as LIVE. Long names shrink to fit. | None |
| [**News Ticker**](graphics/ticker) | Seamless headline crawl with a fixed label. Change headlines without stopping the crawl. | None |
| [**Score Bug**](graphics/scorebug) | Two teams, scores, period and a game clock. Score changes flash on air. | Start clock, Stop clock, Set clock |
| [**Poll Results**](graphics/poll) | Up to five answers with animated bars. The leading answer is highlighted. | None |
| [**Studio Clock**](graphics/studio-clock) | Live time for any time zone, 12 or 24 hour, with or without seconds. | None |

Every template:

- follows the **EBU OGraf v1 Graphics specification** and passes the official JSON schemas in CI
- is a **self-contained folder**: manifest, code and fonts, with no internet access needed on air
- is designed at **1920x1080** and scales to any 16:9 output
- handles **interrupted actions** cleanly, so an operator can take a graphic off while it is still animating on
- uses **Saira** (SIL Open Font License), bundled in each template

## Quick start

### Preview in your browser

```bash
git clone https://github.com/neurixone/ograf-templates.git
cd ograf-templates
npm install
npm run preview
```

Open http://localhost:8080/preview/ to play, update and stop each template, or http://localhost:8080/preview/showcase.html to see them all on air together.

### Use in an OGraf renderer

Copy a folder from [`graphics/`](graphics) into your renderer's graphics library. The renderer finds the `*.ograf.json` manifest and loads `graphic.mjs`.

### Use in Neurix Live

Neurix Live is built on EBU OGraf, so these templates use the same open format as Neurix Live graphics. Neurix Live controls graphics from the browser and sends them to OBS. Learn more at [neurixone.com](https://neurixone.com).

## Controlling a template

Templates follow the standard OGraf lifecycle:

```js
import LowerThird from "./graphics/lower-third/graphic.mjs";

customElements.define("nx-lower-third", LowerThird);
const graphic = document.createElement("nx-lower-third");
document.body.append(graphic);

await graphic.load({ data: { name: "Emily Carter", title: "Senior Political Correspondent" }, renderType: "realtime" });
await graphic.playAction({});                                   // animate on
await graphic.updateAction({ data: { name: "Michael Brooks" } }); // change data on air
await graphic.playAction({});                                   // single-step graphic: animates off
await graphic.dispose();
```

The score bug also supports custom actions:

```js
await scorebug.customAction({ id: "setClock", payload: { time: "15:00" } });
await scorebug.customAction({ id: "startClock" });
await scorebug.updateAction({ data: { homeScore: 7 } });
```

Each manifest's `schema` describes every field, so OGraf-aware control software can build the input form for you.

## Development

| Command | What it does |
|---|---|
| `npm run preview` | Starts a local server for the preview and showcase pages |
| `npm run validate` | Checks every manifest against the official EBU OGraf v1 schemas |
| `npm test` | Runs every template through load, play, update, custom actions, interrupt, stop and dispose in Chromium |
| `npm run thumbnails` | Runs the tests and renders each template's `thumbnail.png` |
| `npm run sync` | Copies the shared base element (`tools/src/nx-graphic.mjs`) into each template and refreshes `graphics/index.json` |

The shared base element lives in [`tools/src/nx-graphic.mjs`](tools/src/nx-graphic.mjs). Each template keeps its own copy in `lib/` so that every folder works on its own.

## Contributing

Issues and pull requests are welcome. Please read the [contributing guide](https://github.com/neurixone/.github/blob/main/CONTRIBUTING.md) first. New templates should pass `npm run validate` and `npm test`.

## License

Code: [MIT](LICENSE), Copyright (c) 2026 Neurixmedia LLC.
Saira font: SIL Open Font License 1.1, see `lib/fonts/OFL.txt` in each template.
OGraf JSON schemas in `tools/schemas`: MIT, Copyright (c) European Broadcasting Union, see `tools/schemas/LICENSE-EBU`.

EBU and OGraf are names of the European Broadcasting Union. This project is not affiliated with or endorsed by the EBU.

---

<p align="center"><a href="https://neurixone.com">neurixone.com</a> · Real-time graphics, digital signage and live data. One account. Every NeurixOne app.</p>
