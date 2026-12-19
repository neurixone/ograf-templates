# NeurixOne News Ticker

![NeurixOne News Ticker](thumbnail.png)

Continuous headline crawl with a fixed label block. Update the headlines at any time without stopping the crawl.

## Data fields

| Field | Label | Default |
|---|---|---|
| `label` | Label | "LATEST" |
| `items` | Headlines | ["Markets open higher as technology shares lead early trading"] |
| `speed` | Speed (pixels per second) | 140 |
| `accentColor` | Accent color | "#0088fc" |

## Files

- `ticker.ograf.json`: the OGraf manifest
- `graphic.mjs`: the graphic (a web component)
- `lib/`: shared base element and the bundled Saira font

Part of [NeurixOne OGraf Templates](../../README.md). MIT License.
