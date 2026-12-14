/**
 * Ziel für Radix-Portale (Sheet, Dialog …).
 *
 * Tailwind wirkt nur unter #silentchat-root (tailwind.config.ts, `important`).
 * Ein Portal, das wie üblich an <body> hängt, stünde außerhalb und wäre
 * ungestaltet. Darum hängen alle Portale in den eigenen Wurzelknoten.
 */
export function getPortalContainer(): HTMLElement | undefined {
  return document.getElementById("silentchat-root") ?? undefined;
}
