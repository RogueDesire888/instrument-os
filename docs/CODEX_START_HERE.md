# Codex Start Here

## Mission

Build the first polished vertical slice of InstrumentOS using **Jungle Juice** as the flagship demo track.

The user should feel this immediately:

> “This app can break a song down and teach me how to understand it, DJ it, produce it, play it, improvise over it, and eventually remix it.”

## Current route

Do not build the full platform yet. Build one amazing demo:

```text
Landing page
  ↓
Music X-Ray: Jungle Juice
  ↓
DJ It / Produce It / Play It / Improvise / Theory
  ↓
First mastery moments
```

## Product rules

1. All track metadata must come from `data/jungleJuiceTrack.ts`.
2. Do not hardcode song sections inside pages.
3. Do not invent confirmed chords or key. The current key label is provisional.
4. Prioritize DJ and production learning first because the mastered track supports those paths right now.
5. Keep the interface beginner-friendly and highly visual.
6. Avoid building accounts, payments, uploads, or AI automation in this phase.

## First task

```text
Run the project, fix any install/build errors, and make sure these routes render:

/
/xray/jungle-juice
/xray/jungle-juice/dj
/xray/jungle-juice/produce
/xray/jungle-juice/play
/xray/jungle-juice/improvise
/xray/jungle-juice/theory
```

## Second task

```text
Improve the Music X-Ray page.

Add:
- A clearer “First Mastery Moment” callout
- A beginner explanation of BPM, bars, and phrases
- Clickable hot cue cards that seek the audio player if possible
- A visible warning that harmony is provisional until stems/MIDI are added
```

## Third task

```text
Improve the DJ It path.

Add a guided lesson state machine with these steps:
1. Load track
2. Count first 8 bars
3. Jump to cue G
4. Practice 16-bar mix-out
5. Mark transition complete

Use localStorage for now.
```

## Fourth task

```text
After stems are provided, create a Mini DAW component with mute/solo controls for each stem.
```
