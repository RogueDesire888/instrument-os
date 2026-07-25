# InstrumentOS Architecture Notes

InstrumentOS is the platform. It is meant to teach music through interactive lessons for songs, instruments, synths, DAWs, DJ setups, theory, production, improvisation, and future learning areas.

Music X-Ray is the reusable system inside InstrumentOS. A Music X-Ray track has metadata for audio, timing, sections, phrase energy, hot cues, learning paths, and provisional analysis notes.

Jungle Juice is the first featured demo track. It is not the whole product. The current public routes stay focused on `/xray/jungle-juice` while the code now uses a generic `MusicXrayTrack` type, a track registry in `data/tracks`, and reusable featured-demo dashboard/X-Ray components.

Future track data should follow the `MusicXrayTrack` type in `types/musicXray.ts`. Add new track files under `data/tracks`, export them through `data/tracks/index.ts`, and add track-specific learning path config when a new demo path is introduced.

The five current learning paths live in `data/learningPaths.ts`. Their checklist storage keys intentionally remain unchanged so existing local progress still works.

User uploads, automatic AI analysis, accounts, payments, cloud sync, and databases are intentionally not part of v0.
