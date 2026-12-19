# NeurixOne Score Bug

![NeurixOne Score Bug](thumbnail.png)

Two-team score bug with period and a game clock that counts down or up. Score changes flash on update.

## Data fields

| Field | Label | Default |
|---|---|---|
| `homeName` | Home team | "LIONS" |
| `homeScore` | Home score | 0 |
| `homeColor` | Home color | "#c8102e" |
| `awayName` | Away team | "HAWKS" |
| `awayScore` | Away score | 0 |
| `awayColor` | Away color | "#0b6e4f" |
| `period` | Period | "1ST" |
| `clock` | Game clock (m:ss) | "12:00" |
| `clockDirection` | Clock direction | "down" |

## Files

- `scorebug.ograf.json`: the OGraf manifest
- `graphic.mjs`: the graphic (a web component)
- `lib/`: shared base element and the bundled Saira font

Part of [NeurixOne OGraf Templates](../../README.md). MIT License.
