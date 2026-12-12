import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AttackReplay | AI Attack Lab",
  description:
    "Safely replay synthetic AI attack scenarios, test simulated defenses, and inspect local-only outcomes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
