import { connection } from "next/server";
import { ogImage, OG_SIZE } from "@/lib/og";
import { getEventByCode } from "@/lib/repo";
import { formatMoney, getTheme } from "@/lib/themes";

export const alt = "Invitation to a secret gift exchange on Wrapt";
export const size = OG_SIZE;
export const contentType = "image/png";

const prettyDate = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

/** The invite card people see when an event link is pasted into WhatsApp, Slack, etc. */
export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  await connection();
  const { code } = await params;
  const event = await getEventByCode(code).catch(() => null);
  if (!event) {
    return ogImage({ theme: getTheme("anyday"), kicker: "Secret Santa · Diwali · Eid · Holi & more", title: "Secret gift exchanges your team will love", cta: "Open Wrapt" });
  }
  const theme = getTheme(event.occasion);
  const closed = event.status !== "open";
  return ogImage({
    theme,
    kicker: closed ? `${theme.label} exchange` : `You're invited · ${theme.label}`,
    title: event.name,
    detail: `Budget ${formatMoney(event.budget, event.currency)} · Exchange ${prettyDate(event.exchange_date)}`,
    cta: event.status === "revealed" ? "See the reveal" : closed ? "Open your hub" : `Become someone's ${theme.santa}`,
    brandName: event.brand_name || null,
  });
}
