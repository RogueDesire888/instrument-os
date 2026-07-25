# InstrumentOS v0 — Jungle Juice Music X-Ray Prototype

This is the first buildable vertical slice for **InstrumentOS**, a visual music-learning platform that teaches instruments, DAWs, synths, and DJ decks by turning one song into a complete learning world.

The prototype uses the user-owned track **Jungle Juice** as the first flagship Music X-Ray demo.

## What this prototype includes

- Next.js + TypeScript app structure
- User-owned demo audio in `public/audio`
- Waveform image in `public/images`
- Structured track data in `data/jungleJuiceTrack.ts`
- Music X-Ray page at `/xray/jungle-juice`
- Learning path pages:
  - `/xray/jungle-juice/dj`
  - `/xray/jungle-juice/produce`
  - `/xray/jungle-juice/play`
  - `/xray/jungle-juice/improvise`
  - `/xray/jungle-juice/theory`
- Local progress checklist for first mastery moments
- DJ hot cue table
- Section timeline
- 8-bar phrase energy visualization

## What this prototype intentionally does not include yet

- Authentication
- Payments
- User song upload
- Automatic AI song analysis
- Real-time note scoring
- MIDI hardware support
- Stem separation
- Community features
- Teacher dashboard

The goal is to prove one polished Music X-Ray learning experience before expanding.

## Run locally

```bash
npm install
npm run dev
```

Then open:

```text
http://localhost:3000
```

## Suggested first Codex task

```text
Open this repository and run the app. Fix any TypeScript, package, or Next.js compatibility issues. Preserve the current product structure and visual direction.

Then improve the `/xray/jungle-juice` page by making the section timeline and hot cue list feel more interactive, while keeping all track metadata sourced from `data/jungleJuiceTrack.ts`.
```

## Next product tasks

1. Confirm the exact key and chord progression for Jungle Juice.
2. Add stems for drums, bass, hook/chords, lead, and FX.
3. Turn the Produce It page into a real mute/solo mini DAW.
4. Add a true beginner DJ exercise with a scoring rubric.
5. Add a first keyboard or MIDI lesson after harmony is confirmed.
