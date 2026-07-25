# InstrumentOS Music X-Ray Blueprint: Jungle Juice

## Track Status

- **Track title:** Jungle Juice
- **Rights:** User stated they own all rights.
- **Uploaded file:** `Jungle Juice Mastered.m4a`
- **Format:** AAC/M4A, stereo, 44.1 kHz
- **Duration:** 236.31 seconds, about 3:56
- **Working BPM:** 130 BPM
- **Working time signature:** 4/4
- **Estimated structure:** 128 bars
- **Automated key estimate:** G major / G minor area, low-to-medium confidence

> Key and chord labels should be confirmed from stems, MIDI, or your own notes before final publishing. The mastered bounce gives us enough to build the visual prototype, but final educational content should use confirmed musical data.

## Why This Track Is Good for the Prototype

Jungle Juice is a strong first demo asset because the length lines up almost exactly with a clean **128-bar / 130 BPM** structure. That makes it ideal for teaching DJ phrase counting, section mapping, arrangement, beat grids, and structured progression.

## Music X-Ray Section Map

| Section | Time | Bars | Teaching Purpose |
|---|---:|---:|---|
| Opening / Intro Phrase | 0:00–0:15 | 1-8 | Introduce groove and sonic identity |
| Main Groove A | 0:15–1:14 | 9-40 | Core dance/track body; best for Play It and Produce It lessons |
| First Breakdown | 1:14–1:29 | 41-48 | Energy dip; good for arrangement and DJ phrase-counting lessons |
| Main Groove B / Drop Return | 1:29–2:13 | 49-72 | Return of energy; good for DJ mix-in/drop lessons |
| Bridge / Second Breakdown | 2:13–2:42 | 73-88 | Reduced energy/contrast; good for explaining arrangement tension |
| Final Drive | 2:42–3:27 | 89-112 | High-energy continuation; good for improvisation and performance challenges |
| Outro / Final Phrase | 3:27–3:56 | 113-128 | Exit section; good for DJ mix-out lessons |

## First Learning Paths

### 1. Music X-Ray Overview

The first screen should show:

- Waveform overview
- Tempo: 130 BPM
- Bar grid: 128 bars
- Section timeline
- Energy map
- Learning path cards: **Play It**, **Produce It**, **DJ It**, **Improvise**, **Theory**

### 2. DJ It

This should be the strongest first path because the track has a clean dance/electronic structure.

Beginner DJ lessons:

1. What BPM means using Jungle Juice at 130 BPM.
2. Count beats, bars, and 8-bar phrases.
3. Set hot cues at section starts.
4. Practice starting a second track on a phrase boundary.
5. Use the outro/final phrase as a mix-out zone.
6. Practice low-EQ control to avoid bass clash.

Suggested hot cues:

| Cue | Time | Bars | Purpose |
|---|---:|---:|---|
| A | 0:00 | 1 | Opening / track start |
| B | 0:14 | 9 | Main groove |
| C | 1:13 | 41 | First breakdown |
| D | 1:28 | 49 | Drop return |
| E | 2:12 | 73 | Bridge / second breakdown |
| F | 2:42 | 89 | Final drive |
| G | 3:26 | 113 | Outro / mix-out zone |

### 3. Produce It

Mini DAW lessons:

1. Show the track as stacked layers: drums, bass, musical hook/chords, FX/texture.
2. Explain arrangement blocks using the section map.
3. Let users mute/solo learning layers once stems are available.
4. Teach how drops and breakdowns create energy contrast.
5. Rebuild a simplified 8-bar loop inspired by the main groove.

### 4. Play It

Because the exact chords are not confirmed yet, the first keyboard lessons should begin with rhythm and root-note concepts, then move into confirmed chords after stems/MIDI are available.

Beginner path:

1. Tap the 4/4 pulse at 130 BPM.
2. Count 8-bar phrases.
3. Play simple one-note rhythmic patterns with the groove.
4. Learn the confirmed key center.
5. Play simplified root notes and chord stabs.
6. Add rhythm variations.

### 5. Improvise

Beginner improvisation can start with a safe-note set after key confirmation. Until then, use a placeholder exercise:

- Play short rhythmic phrases.
- Repeat one idea.
- Change the ending.
- Leave space after each phrase.
- Treat the track as a call-and-response partner.

### 6. Theory

Theory lessons should explain:

- BPM and tempo
- 4/4 time
- Bars and 8-bar phrases
- Energy contrast between groove and breakdown
- Arrangement structure
- Key/chord analysis after confirmation

## Codex Build Route

### Build Task 1: Track Data + Music X-Ray Page

Create a Next.js/React/TypeScript page for `/xray/jungle-juice` using data from `jungle-juice-track-data.ts`.

Acceptance criteria:

- Show title, duration, BPM, estimated key, and section map.
- Show audio player using `/public/audio/jungle-juice-mastered.m4a`.
- Show section timeline.
- Show learning path cards.
- Show DJ hot cues.
- Show warning that key/chords are estimated until confirmed.

### Build Task 2: DJ It Path

Create `/xray/jungle-juice/dj`.

Acceptance criteria:

- Show virtual two-deck layout.
- Show BPM 130.
- Show hot cue list.
- Teach beats, bars, and 8-bar phrases.
- Include a beginner transition checklist.
- Include a simple progress state saved to localStorage.

### Build Task 3: Produce It Path

Create `/xray/jungle-juice/produce`.

Acceptance criteria:

- Show mini DAW layer view.
- Show arrangement blocks based on the section map.
- Include placeholder stems until real stems are uploaded.
- Teach breakdown vs drop energy.

### Build Task 4: Play It / Improvise Path

Create `/xray/jungle-juice/play` and `/xray/jungle-juice/improvise`.

Acceptance criteria:

- Teach pulse and phrase counting first.
- Add key/chord lessons only after confirmation.
- Include simple visual rhythm grid.

## Needed From You Later

For a more accurate version, provide any of the following:

- Confirmed BPM if different from 130.
- Confirmed key.
- Chord progression.
- Stems: drums, bass, chords, melody, vocals, FX.
- MIDI files if available.
- DAW project screenshots.
- Notes on what you want users to learn from this track.

## Product Decision

Use Jungle Juice as the first flagship demo track for the prototype. Start with **manual Music X-Ray metadata** instead of automatic song analysis. Build a polished vertical slice first, then automate analysis later.
