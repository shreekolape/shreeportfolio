import type { Project } from "@/content/types";

/** The one-word status before any detail: "Live · ongoing development" → "Live". */
export function statusWord(project: Pick<Project, "status">): string {
  return project.status.split(" · ")[0];
}

export function isLive(project: Pick<Project, "status">): boolean {
  return statusWord(project) === "Live";
}
