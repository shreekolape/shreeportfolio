import { home } from "@/content/home";

/** The proof strip: three plain counts between hairlines. No dots. */
export function ProofStrip() {
  return (
    <div className="wrap">
      <ul className="proof t-mono">
        {home.proof.map((p) => (
          <li key={p.label}>
            <b>{p.value}</b> {p.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
