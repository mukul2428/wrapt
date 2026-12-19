import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], weight: ["500", "700", "800"] });
const bodyFont = DM_Sans({ variable: "--font-dmsans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Wrapt: secret gift exchanges your team will love",
  description:
    "Secret Santa, Diwali, Eid, Holi, New Year, birthdays and farewells. Auto-matching, wishlists, anonymous chat, AI gift ideas and an epic reveal.",
};

export const viewport: Viewport = { themeColor: "#15241f" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${bodyFont.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
