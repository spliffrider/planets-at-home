import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Planets@Home · Gaia observations",
  description: "Inspect Gaia DR4 brightness measurements and test a proposed repeat period.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><a className="skip" href="#main">Skip to content</a>{children}</body></html>;
}
