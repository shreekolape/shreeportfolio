import { CustomEase } from "gsap/CustomEase";
import { gsap } from "./gsap";

/** The Sheet Stack's one ease, for its scrubbed stacking and the zoom into a case study. */
export const SHEET_EASE = "sheet";
/** The blade: the same curve as --ease-blade in the CSS. */
export const BLADE_EASE = "blade";

if (typeof window !== "undefined") {
  gsap.registerPlugin(CustomEase);
  if (!CustomEase.get(SHEET_EASE)) CustomEase.create(SHEET_EASE, "M0,0 C0.65,0 0.35,1 1,1");
  if (!CustomEase.get(BLADE_EASE)) CustomEase.create(BLADE_EASE, "M0,0 C0.7,0 0.2,1 1,1");
}
