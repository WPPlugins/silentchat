import * as React from "react";

const MOBILE_BREAKPOINT = 768;

const QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`;

/**
 * True when the viewport is below the `md` breakpoint.
 *
 * This is the single source of truth for desktop-vs-mobile in the sidebar: the markup no
 * longer carries `hidden md:block` / `hidden md:flex`, because those lose a pure
 * source-order race against WordPress core's `.hidden{display:none}` (see sidebar.tsx).
 * Two consequences for this hook:
 *
 * - Read from the media query, never from `window.innerWidth`. They can disagree (some
 *   browsers exclude the scrollbar from media queries, and innerWidth is rounded to an
 *   integer while the query compares the exact fractional width), and any disagreement
 *   now shows up as a visibly wrong layout rather than being masked by the CSS.
 * - Seed the state synchronously. Deferring it to the effect meant the first render always
 *   claimed "desktop", which `hidden` used to cover up; without it a narrow viewport would
 *   flash the desktop sidebar before switching to the sheet. This app only ever runs in the
 *   browser (mounted onto #silentchat-root), so reading matchMedia during render is safe.
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean>(() => window.matchMedia(QUERY).matches);

  React.useEffect(() => {
    const mql = window.matchMedia(QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
    };
    mql.addEventListener("change", onChange);
    // Re-sync in case the viewport changed between render and effect.
    setIsMobile(mql.matches);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}
