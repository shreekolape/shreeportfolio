import { workPage } from "@/content/labels";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { PageTitle } from "@/components/type/PageTitle";
import { Register } from "@/components/work/Register";

const titles = projects.map((p) => p.title);
// Built from the project list so it never drifts from the data.
const intro = `Client projects: ${titles.slice(0, -1).join(", ")} and ${titles.at(-1)}.`;

export const metadata = pageMetadata({
  title: workPage.heading,
  description: intro,
  path: "/work",
});

/** Work, "Index of Drawings": every project as a row in the drawing register. */
export default function WorkPage() {
  return (
    <div className="page-top wrap pb-24 sm:pb-36">
      <PageTitle title={workPage.heading}>
        <p className="t-lead text-ink-2">{intro}</p>
      </PageTitle>
      <Register projects={projects} />
    </div>
  );
}
