import Link from "next/link";
import { featuredDemoTrack } from "@/data/tracks";
import { TrackHero } from "@/components/TrackHero";
import { LearningPathGrid } from "@/components/LearningPathGrid";
import { MainNav } from "@/components/MainNav";
import { ProgressPanel } from "@/components/ProgressPanel";

const futureModules = [
  {
    title: "Instruments",
    copy: "Piano, guitar, bass, drums, voice, strings, brass, woodwinds, and more."
  },
  {
    title: "Synths",
    copy: "Oscillators, filters, envelopes, LFOs, samplers, drum machines, and modular concepts."
  },
  {
    title: "DAWs",
    copy: "Ableton, FL Studio, Logic, Pro Tools, Studio One, Bitwig, and production workflows."
  },
  {
    title: "DJ Decks",
    copy: "Controllers, CDJs, XDJs, turntables, software, cueing, transitions, and live sets."
  },
  {
    title: "Music Theory",
    copy: "Structure, rhythm, harmony, form, tension, release, and practical listening skills."
  },
  {
    title: "Production",
    copy: "Arrangement, layers, drums, bass, energy, effects, mix decisions, and final drive."
  },
  {
    title: "Improvisation",
    copy: "Short phrases, motifs, response, variation, space, groove, and musical confidence."
  }
];

const platformTerms = [
  {
    term: "InstrumentOS",
    definition: "The full learning platform."
  },
  {
    term: "Music X-Ray",
    definition: "The system that breaks music into visual lessons."
  },
  {
    term: "Featured Demo",
    definition: "The current example track, Jungle Juice."
  },
  {
    term: "Learning Path",
    definition: "DJ It, Produce It, Theory, Play It, Improvise."
  },
  {
    term: "Mastery Moment",
    definition: "A small proof that the user learned something real."
  }
];

export default function HomePage() {
  const featuredTrack = featuredDemoTrack;

  return (
    <main>
      <MainNav track={featuredTrack} />

      <TrackHero track={featuredTrack} />

      <div className="gridTwo">
        <div>
          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">What InstrumentOS is</p>
              <h2>A music-learning platform built around interactive understanding</h2>
            </div>
            <p className="mutedText">
              InstrumentOS is not a single-song app. It is a platform for turning music tools, songs, instruments, and workflows into guided lessons that users can see, hear, practice, and prove.
            </p>
            <div className="featureGrid">
              <div className="featureCard"><h3>Visual lessons</h3><p>Waveforms, sections, grids, layers, controls, and musical maps.</p></div>
              <div className="featureCard"><h3>Practice paths</h3><p>Small guided routes that teach one useful musical skill at a time.</p></div>
              <div className="featureCard"><h3>Mastery moments</h3><p>Concrete checkpoints that prove the user learned something real.</p></div>
              <div className="featureCard"><h3>Expandable platform</h3><p>Future lessons can cover instruments, synths, DAWs, DJ decks, songs, and theory.</p></div>
            </div>
          </section>

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">What Music X-Ray does</p>
              <h2>Music becomes a map you can practice</h2>
            </div>
            <p className="mutedText">
              Music X-Ray breaks a track or tool into timing, structure, sections, energy, learning paths, and small mastery moments. Jungle Juice is the first Music X-Ray demo, but the same system is designed to grow into more tracks, instruments, DAWs, synths, and DJ gear.
            </p>
          </section>

          <section className="card" id="featured-demo">
            <div className="cardHeader">
              <p className="eyebrow">Featured demo</p>
              <h2>Jungle Juice is the first proof-of-concept track</h2>
            </div>
            <p className="mutedText">
              The current prototype uses {featuredTrack.title} as the featured Music X-Ray demo. It proves that one original song can become a learning journey across DJing, production, theory, playing, and improvisation before the platform expands.
            </p>
            <div className="heroActions compactActions">
              <Link className="primaryButton" href={featuredTrack.xrayRoute}>Open Featured Music X-Ray Demo</Link>
              <Link className="secondaryButton" href="/dashboard">Open Dashboard</Link>
            </div>
          </section>

          <LearningPathGrid track={featuredTrack} />

          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Future modules</p>
              <h2>Where InstrumentOS expands after the demo</h2>
            </div>
            <div className="featureGrid">
              {futureModules.map((module) => (
                <div className="featureCard" key={module.title}>
                  <span className="statusBadge">Coming later</span>
                  <h3>{module.title}</h3>
                  <p>{module.copy}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
        <div>
          <section className="card">
            <div className="cardHeader">
              <p className="eyebrow">Platform Terms</p>
              <h2>How to read the prototype</h2>
            </div>
            <div className="termGrid">
              {platformTerms.map((item) => (
                <div className="termCard" key={item.term}>
                  <strong>{item.term}</strong>
                  <p>{item.definition}</p>
                </div>
              ))}
            </div>
          </section>
          <ProgressPanel />
        </div>
      </div>
    </main>
  );
}
