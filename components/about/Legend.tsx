import { about } from "@/content/about";
import type { SkillTier } from "@/content/types";
import { Chip } from "@/components/ui/Chip";

const STYLES = ["legend-solid", "legend-outline", "legend-dashed"];

/** Skills as a drawing legend: solid = used, outlined = workflow, dashed = still being built. */
export function Legend({ tiers }: { tiers: readonly SkillTier[] }) {
  return (
    <div className="legend mt-16">
      <p className="t-mono legend-title">{about.legend.title}</p>
      {tiers.map((tier, i) => (
        <div key={tier.title} className="legend-row sheet gap-y-5">
          <div className="col-span-full flex items-start gap-4 lg:col-span-3">
            <span aria-hidden="true" className={`legend-swatch ${STYLES[i]}`} />
            <div>
              <h3 className="font-semibold">{tier.title}</h3>
              {about.legend.keys[i] && <p className="t-mono mt-1 text-muted">{about.legend.keys[i]}</p>}
            </div>
          </div>
          <div className="col-span-full grid gap-6 lg:col-span-9">
            {tier.items && <Items items={tier.items} style={STYLES[i]} />}
            {tier.groups?.map((g) => (
              <div key={g.title}>
                <h4 className="t-mono mb-3 text-muted">{g.title}</h4>
                <Items items={g.items} style={STYLES[i]} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Items({ items, style }: { items: readonly string[]; style: string }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item} className="max-w-full">
          <Chip label={item} className={style} />
        </li>
      ))}
    </ul>
  );
}
