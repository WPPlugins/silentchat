/** Eine Regel der Seitenliste: Beitrags-ID oder Pfad, der mit "/" beginnt. */
export interface Rule {
  type: "id" | "path";
  value: string;
}

/**
 * Die Seitenliste wird als Text gespeichert, eine Regel je Zeile. Die Seite
 * zeigt sie als Liste; dies ist der Weg zwischen beidem. Der Server
 * normalisiert bei jedem Speichern noch einmal (Exclusions::parse).
 */
export function parseRules(raw: string | null | undefined): Rule[] {
  return (raw ?? "")
    .split(/\r\n|\r|\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((value) => ({ type: /^\d+$/.test(value) ? "id" : "path", value }));
}

export function stringifyRules(rules: Rule[]): string {
  return rules.map((rule) => rule.value).join("\n");
}

/** Pfadregel: beginnt mit "/" und ist mehr als nur "/" (wie die 1.2-Oberfläche). */
export function isValidPath(value: string): boolean {
  const clean = value.trim();
  return clean.startsWith("/") && clean.length > 1;
}

/** Dieselbe Form, die der Server annimmt (core/WidgetKey.php). */
export const WIDGET_KEY_PATTERN = /^pk_[A-Za-z0-9-]{16,64}$/;
