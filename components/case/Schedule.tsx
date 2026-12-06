import { caseStudyLabels as L } from "@/content/labels";
import type { WorkItem } from "@/content/types";
import { typeset } from "@/lib/typography";
import { Chip } from "@/components/ui/Chip";

/**
 * "What I worked on" as a specification schedule. The Area and Status columns
 * only exist when the project has them. Stacks into cards on small screens.
 */
export function Schedule({ items, caption }: { items: readonly WorkItem[]; caption: string }) {
  const hasArea = items.some((i) => i.title);
  const hasStatus = items.some((i) => i.status);
  return (
    <table className="schedule">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">{L.item}</th>
          {hasArea && <th scope="col">{L.area}</th>}
          <th scope="col">{L.description}</th>
          {hasStatus && <th scope="col">{L.status}</th>}
        </tr>
      </thead>
      <tbody>
        {items.map((item, i) => (
          <tr key={item.title ?? item.body}>
            <td className="schedule-item">{String(i + 1).padStart(2, "0")}</td>
            {hasArea && <th scope="row">{item.title}</th>}
            <td className="schedule-body">{typeset(item.body)}</td>
            {hasStatus && (
              <td className="schedule-status">{item.status && <Chip variant="status" off={item.status !== "Shipped"} label={item.status} />}</td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
