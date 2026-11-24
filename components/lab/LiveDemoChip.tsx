import { lab, type LabDemo } from "@/content/lab";
import { Chip } from "@/components/ui/Chip";

/** "Open live demo ↗" once the demo is online; until then, a status chip. */
export function LiveDemoChip({ demo }: { demo: LabDemo }) {
  return demo.liveUrl ? (
    <Chip variant="link" href={demo.liveUrl} label={lab.openLive} />
  ) : (
    <Chip variant="status" off label={lab.liveSoon} />
  );
}
