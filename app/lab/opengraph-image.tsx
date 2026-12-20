import { lab } from "@/content/lab";
import { stripAccents } from "@/lib/typography";
import { site } from "@/content/site";
import { workPage } from "@/content/labels";
import { ogSize, renderOgImage } from "@/lib/ogImage";
import { pageInfo } from "@/lib/sheets";

export const alt = `${lab.heading}: ${stripAccents(lab.line)}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    kicker: site.brand.name,
    title: lab.index.heading,
    subtitle: lab.line,
    sheet: `${workPage.sheetWord} ${pageInfo("/lab").sheet}`,
  });
}
