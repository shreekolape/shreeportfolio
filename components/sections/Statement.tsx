import { home } from "@/content/home";
import { AnnotatedStatement } from "@/components/type/AnnotatedStatement";

/** Home: the annotated statement, directly after the hero. */
export function Statement() {
  return (
    <section className="wrap py-24 sm:py-36">
      <AnnotatedStatement items={home.statement} />
    </section>
  );
}
