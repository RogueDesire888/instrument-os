import type { MusicXrayTrack } from "@/types/musicXray";

type EnergyCurveProps = {
  track: MusicXrayTrack;
};

export function EnergyCurve({ track }: EnergyCurveProps) {
  const maxEnergy = Math.max(...track.phraseEnergy.map((phrase) => phrase.energy));

  return (
    <section className="card">
      <div className="cardHeader splitHeader">
        <div>
          <p className="eyebrow">Energy X-Ray</p>
          <h2>8-bar phrase energy</h2>
        </div>
        <span className="tinyBadge">16 phrases</span>
      </div>
      <div className="energyChart" aria-label="Energy chart by 8-bar phrase">
        {track.phraseEnergy.map((phrase) => {
          const height = Math.max(10, (phrase.energy / maxEnergy) * 100);
          const isBreakdown = phrase.energy < 0.2;
          return (
            <div className="energyColumn" key={phrase.phrase} title={`Phrase ${phrase.phrase}, bars ${phrase.bars}`}>
              <div className={isBreakdown ? "energyBar lowEnergy" : "energyBar"} style={{ height: `${height}%` }} />
              <span>{phrase.phrase}</span>
            </div>
          );
        })}
      </div>
      <p className="mutedText">
        Use this as the first visual lesson: phrases 6 and 11 are the strongest contrast points, so they become natural breakdown and transition lessons.
      </p>
    </section>
  );
}
