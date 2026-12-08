// The preloader shows once per browser session.
export const PRELOADED_KEY = "sk-preloaded";

/** Only roomy desktops with a mouse, motion allowed, get the preloader; phones and reduced motion never do. */
export const PRELOADER_QUERY = "(pointer: fine) and (min-width: 64rem) and (prefers-reduced-motion: no-preference)";

/** Runs in <head> before paint: hides the preloader markup on repeat visits and on phones. */
export const preloadedHeadScript = `try{if(sessionStorage.getItem("${PRELOADED_KEY}")==="1"||!matchMedia("${PRELOADER_QUERY}").matches)document.documentElement.setAttribute("data-preloaded","")}catch(e){}`;

/** Fired on window when the preloader has finished its exit. */
export const PRELOADER_DONE_EVENT = "sk:preloaded";
