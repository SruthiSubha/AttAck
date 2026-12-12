import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AttackReplay | AI Security Lab",
  description:
    "A local-only AI security research lab for replaying synthetic attack scenarios and testing defenses.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
