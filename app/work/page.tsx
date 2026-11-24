import { workPage } from "@/content/labels";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { pageInfo } from "@/lib/sheets";
import { PageTitle } from "@/components/type/PageTitle";
import { Register } from "@/components/work/Register";

const titles = projects.map((p) => p.title);

export const metadata = pageMetadata({
  title: workPage.heading,
  // Built from the project list so it never drifts from the data.
  description: `Client projects: ${titles.slice(0, -1).join(", ")} and ${titles.at(-1)}.`,
  path: "/work",
});

/** Work, "Index of Drawings": every project as a row in the drawing register. */
export default function WorkPage() {
  return (
    <div className="page-top wrap pb-24 sm:pb-36">
      <PageTitle label={`${workPage.sheetWord} ${pageInfo("/work").sheet} / ${workPage.heading}`} title={workPage.heading}>
        <p className="t-mono text-muted">
          {workPage.subtitle} · {projects.length} {workPage.countWord}
        </p>
      </PageTitle>
      <Register projects={projects} />
    </div>
  );
}
