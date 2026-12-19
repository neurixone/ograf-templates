# NeurixOne Poll Results

![NeurixOne Poll Results](thumbnail.png)

Poll question with up to five answers. Bars and percentages animate on every vote update, and the leading answer is highlighted.

## Data fields

| Field | Label | Default |
|---|---|---|
| `question` | Question | "Which feature should we build next?" |
| `options` | Answers | [{"label": "Live polls", "votes": 482}, {"label": "Instant replays", "votes": 361}] |
| `showVotes` | Show total votes | true |
| `accentColor` | Accent color | "#0088fc" |

## Files

- `poll.ograf.json`: the OGraf manifest
- `graphic.mjs`: the graphic (a web component)
- `lib/`: shared base element and the bundled Saira font

Part of [NeurixOne OGraf Templates](../../README.md). MIT License.
