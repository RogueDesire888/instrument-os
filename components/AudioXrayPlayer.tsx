"use client";

import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import type { MusicXrayTrack } from "@/types/musicXray";
import { clamp, formatTime, secondsToBar } from "@/lib/time";

const ACTIVE_BOUNDARY_EPSILON_SECONDS = 0.02;

type AudioXrayPlayerProps = {
  track: MusicXrayTrack;
  onTimeChange?: (seconds: number) => void;
};

export type AudioXrayPlayerHandle = {
  seekTo: (seconds: number) => void;
};

export const AudioXrayPlayer = forwardRef<AudioXrayPlayerHandle, AudioXrayPlayerProps>(function AudioXrayPlayer(
  { track, onTimeChange },
  ref
) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const progress = clamp((currentTime / track.durationSeconds) * 100, 0, 100);
  const currentBar = secondsToBar(currentTime, track.beatGrid.barSeconds);

  function updateCurrentTime(seconds: number) {
    setCurrentTime(seconds);
    onTimeChange?.(seconds);
  }

  function playAudio(audio: HTMLAudioElement) {
    void audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }

  function applySeek(audio: HTMLAudioElement, seconds: number) {
    audio.currentTime = seconds;
    updateCurrentTime(seconds);
    playAudio(audio);
  }

  function seekTo(seconds: number) {
    const nextTime = clamp(seconds, 0, track.durationSeconds);
    const audio = audioRef.current;
    if (!audio) {
      updateCurrentTime(nextTime);
      return;
    }

    if (audio.readyState === 0) {
      updateCurrentTime(nextTime);
      audio.addEventListener("loadedmetadata", () => applySeek(audio, nextTime), { once: true });
      audio.load();
      return;
    }

    applySeek(audio, nextTime);
  }

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      playAudio(audio);
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }

  function handleTimeUpdate(seconds: number) {
    updateCurrentTime(seconds);
  }

  useImperativeHandle(ref, () => ({ seekTo }));

  return (
    <section className="card audioCard">
      <div className="cardHeader splitHeader">
        <div>
          <p className="eyebrow">Music X-Ray Player</p>
          <h2>Listen, jump sections, and count the grid</h2>
        </div>
        <div className="nowReadout">
          <span>{formatTime(currentTime)}</span>
          <strong>Bar {currentBar}</strong>
        </div>
      </div>

      <audio
        ref={audioRef}
        src={track.audioUrl}
        preload="metadata"
        onTimeUpdate={(event) => handleTimeUpdate(event.currentTarget.currentTime)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      <div className="transportRow">
        <button className="primaryButton" type="button" onClick={togglePlay}>
          {isPlaying ? "Pause" : "Play Jungle Juice"}
        </button>
        <div className="progressRail" aria-label="Track progress">
          <div className="progressFill" style={{ width: `${progress}%` }} />
        </div>
        <span className="durationLabel">{track.durationDisplay}</span>
      </div>

      <div className="waveformFrame">
        <img src={track.waveformImageUrl} alt="Jungle Juice waveform with beat grid" />
      </div>

      <div className="sectionJumpGrid">
        {track.sections.map((section) => {
          const activeTime = currentTime + ACTIVE_BOUNDARY_EPSILON_SECONDS;
          const isActive = activeTime >= section.start && activeTime < section.end;
          return (
            <button
              aria-current={isActive ? "true" : undefined}
              className={isActive ? "active" : undefined}
              key={section.name}
              type="button"
              onClick={() => seekTo(section.start)}
            >
              <span>{section.bars}</span>
              <strong>{section.name}</strong>
              <small>{formatTime(section.start)} to {formatTime(section.end)}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
});
