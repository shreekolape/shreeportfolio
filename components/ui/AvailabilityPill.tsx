import { site } from "@/content/site";

/**
 * "Open for new projects" (saffron dot) or "Booked until {date}" (muted dot),
 * following site.availability. Used in the footer's base row and the hero's meta row.
 */
export function AvailabilityPill({ className = "" }: { className?: string }) {
  const { status, bookedUntil } = site.availability;
  const { open, booked } = site.footer.base;
  const isBooked = status === "booked";
  return (
    <span className={`chip ${className}`}>
      <span aria-hidden="true" className={`chip-dot ${isBooked ? "chip-dot-off" : ""}`} />
      {isBooked ? booked.replace("{date}", bookedUntil ?? "") : open}
    </span>
  );
}
