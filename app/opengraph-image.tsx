import { home } from "@/content/home";
import { site } from "@/content/site";
import { workPage } from "@/content/labels";
import { ogSize, renderOgImage } from "@/lib/ogImage";
import { pageInfo } from "@/lib/sheets";

export const alt = `${site.name}: ${site.pitch}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    kicker: home.hero.smallLine,
    title: site.name,
    subtitle: home.hero.line,
    sheet: `${workPage.sheetWord} ${pageInfo("/").sheet}`,
  });
}
