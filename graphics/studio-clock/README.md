# NeurixOne Studio Clock

![NeurixOne Studio Clock](thumbnail.png)

Live clock for any time zone with a city label, 12 or 24 hour format and optional seconds.

## Data fields

| Field | Label | Default |
|---|---|---|
| `label` | City label | "NEW YORK" |
| `timeZone` | Time zone (IANA) | "America/New_York" |
| `hour12` | 12 hour format | true |
| `showSeconds` | Show seconds | true |

## Files

- `studio-clock.ograf.json`: the OGraf manifest
- `graphic.mjs`: the graphic (a web component)
- `lib/`: shared base element and the bundled Saira font

Part of [NeurixOne OGraf Templates](../../README.md). MIT License.
