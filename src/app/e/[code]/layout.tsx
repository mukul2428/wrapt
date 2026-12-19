import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { getEventByCode } from "@/lib/repo";
import { formatMoney, getTheme } from "@/lib/themes";

/** Title and description for shared event links (the image comes from opengraph-image.tsx). */
export async function generateMetadata({ params }: LayoutProps<"/e/[code]">): Promise<Metadata> {
  const { code } = await params;
  const event = await getEventByCode(code).catch(() => null);
  if (!event) return { title: "Wrapt" };
  const theme = getTheme(event.occasion);
  const title = `${event.name} · Wrapt`;
  const description =
    event.status === "open"
      ? `You're invited! Join, add your wishlist and become someone's ${theme.santa}. Budget ${formatMoney(event.budget, event.currency)}.`
      : `${theme.label} gift exchange on Wrapt. Open your hub to see who you're gifting.`;
  return {
    title,
    description,
    openGraph: { title: event.name, description, siteName: "Wrapt", type: "website" },
    twitter: { card: "summary_large_image", title: event.name, description },
  };
}

/** Marks the segment as request-time so the metadata above can read the database. */
async function Dynamic() {
  await connection();
  return null;
}

export default function EventLayout({ children }: LayoutProps<"/e/[code]">) {
  return (
    <>
      {children}
      <Suspense fallback={null}>
        <Dynamic />
      </Suspense>
    </>
  );
}
