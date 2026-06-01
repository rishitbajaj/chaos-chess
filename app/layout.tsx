import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Chaos Chess — Play Online",
  description: "Two-player chess with wild chaos events. Built with Next.js 16, Zustand, chess.js.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
