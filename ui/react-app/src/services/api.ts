import type { PageSearchResult, PluginSettings, PluginStatus } from "@/types";

/** Fehler einer REST-Antwort im WordPress-Format ({ code, message, data.status }). */
export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

function isErrorBody(value: unknown): value is { code?: unknown; message?: unknown } {
  return typeof value === "object" && value !== null;
}

/**
 * Ruft eine Route unter silentchat/v1 auf. Die Basisadresse kommt aus PHP
 * (rest_url), die Nonce als X-WP-Nonce — so prüft WordPress die Sitzung des
 * angemeldeten Admins, und die Route prüft manage_options selbst.
 */
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const config = window.silentChatConfig;
  if (!config) {
    throw new ApiError("Missing configuration", "silentchat_no_config", 0);
  }

  // Bei Plain-Permalinks endet restUrl auf "?rest_route=/silentchat/v1/" —
  // der Pfad wird darum nur angehängt, nie per URL() zusammengesetzt.
  const response = await fetch(config.restUrl + path, {
    ...init,
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      "X-WP-Nonce": config.nonce,
      ...(init.headers ?? {}),
    },
  });

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message = isErrorBody(body) && typeof body.message === "string" ? body.message : response.statusText;
    const code = isErrorBody(body) && typeof body.code === "string" ? body.code : "silentchat_http_error";
    throw new ApiError(message, code, response.status);
  }

  return body as T;
}

/**
 * Hängt Abfrageparameter an. Bei Plain-Permalinks steckt die Route selbst schon
 * in "?rest_route=…" — dann geht es mit "&" weiter, sonst mit "?".
 */
export function withQuery(base: string, path: string, query: Record<string, string>): string {
  const params = new URLSearchParams(query).toString();
  if (!params) {
    return path;
  }
  return path + ((base + path).includes("?") ? "&" : "?") + params;
}

export const api = {
  getStatus: () => request<PluginStatus>("status"),
  getSettings: () => request<PluginSettings>("settings"),
  /** Speichert nur die übergebenen Felder. Ungültiger Schlüssel: ApiError mit code "silentchat_invalid_key". */
  saveSettings: (changes: Partial<PluginSettings>) =>
    request<PluginSettings>("settings", { method: "POST", body: JSON.stringify(changes) }),
  /** Veröffentlichte Seiten und Beiträge nach Titel (höchstens acht). */
  searchPages: (term: string, signal?: AbortSignal) =>
    request<PageSearchResult[]>(withQuery(window.silentChatConfig?.restUrl ?? "", "pages", { search: term }), { signal }),
};
