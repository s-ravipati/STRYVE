# PowerThru website

Marketing site for PowerThru, a calf band and app in development. Vite, React, TypeScript and three.js.

```bash
npm install
npm run dev      # local development
npm run build    # type-check and build to dist/
```

## Turn on pilot sign-ups

The form at `/pilot` sends nothing until you set one of these (in Vercel: Settings, Environment Variables, then redeploy):

| Variable | What it does |
| --- | --- |
| `VITE_PILOT_ENDPOINT` | Sends answers as a JSON POST to this URL (Formspree or similar) |
| `VITE_PILOT_EMAIL` | Opens the visitor's email app with the answers filled in |

With neither set, the form tells visitors that sign-ups aren't open. The values are public: they ship in the page.

## Where things are

- `src/sections/` one file per home page section, in scroll order: Court, Session, Fit, Evidence, Team, Close
- `src/three/CourtScene.tsx` the 3D court. `WIDE` and `TALL` list the camera shots for landscape and portrait; `t` is scroll position from 0 to 1. Caption timing is in `src/sections/Court.tsx`
- `src/index.css` all styles, with colour and type tokens at the top
- `src/config.ts` sign-up destination and target price
- `models/`, `scripts/export_model.py` the Blender source and the script that produces `public/models/powerthru-sleeve.glb`

## Claims

The copy follows the PowerThru write-up. The model scores come from a public EMG data set, not our band, and the sample session is labelled as made up. Keep it that way until there is pilot data. Fatigue detection and cramp prediction are both unproven.
