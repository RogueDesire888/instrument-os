import type { ReactNode } from "react";
import { MainNav } from "@/components/MainNav";
import { featuredDemoTrack } from "@/data/tracks";

type PathShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

export function PathShell({ eyebrow, title, description, children }: PathShellProps) {
  const featuredTrack = featuredDemoTrack;

  return (
    <main>
      <MainNav track={featuredTrack} />
      <section className="pathHero">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="miniMeta">
          <span>{featuredTrack.title}</span>
          <span>{featuredTrack.bpm} BPM</span>
          <span>{featuredTrack.barCount} bars</span>
        </div>
      </section>
      {children}
    </main>
  );
}
