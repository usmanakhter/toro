# Toro

Muay Thai competition platform inspired by Smoothcomp-style event workflows.

## What’s in v1

- **Discover & register** — athletes find events and sign up individually
- **Toro ID** — each registration gets a unique athlete ID (e.g. `TORO-A1B2C3`)
- **Organizer desk** — create events with capacity for 300+ fighters
- **Auto-bracketing** — split by gender, cluster weight classes with a default **10 lb** margin, build single-elimination brackets

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The first visit seeds a demo event with **320** registered athletes.

## Routes

| Path | Role |
|------|------|
| `/` | Discover events |
| `/events/[id]` | Event detail + registration |
| `/organize` | Create / list events |
| `/organize/[id]` | Registrations + generate brackets |

## Bracket rule

1. Group registrants by **gender**
2. Sort by weight and form divisions where `(heaviest − lightest) ≤ weightMarginLbs` (default 10)
3. Build a single-elimination bracket per division (byes padded to the next power of two)

Data is stored in `data/db.json` for local development.
