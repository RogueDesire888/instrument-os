import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InstrumentOS · Interactive Music X-Ray Learning",
  description: "A music-learning platform prototype with Jungle Juice as the first featured Music X-Ray demo."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <div className="appShell">{children}</div>
      </body>
    </html>
  );
}
