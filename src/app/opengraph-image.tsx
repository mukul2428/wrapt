import { ogImage, OG_SIZE } from "@/lib/og";
import { getTheme } from "@/lib/themes";

export const alt = "Wrapt: secret gift exchanges for Secret Santa, Diwali, Eid, Holi, New Year, birthdays and farewells";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    theme: getTheme("santa"),
    kicker: "Secret gift exchanges for teams",
    title: "Gift secretly. Reveal loudly.",
    detail: "Secret Santa, Diwali, Eid, Holi, New Year & more",
    cta: "Start an exchange",
    allOccasions: true,
  });
}
