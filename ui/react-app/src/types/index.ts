/** Von PHP per wp_localize_script() übergeben (Extension_Settings_Page::enqueue). */
export interface SilentChatConfig {
  /** rest_url('silentchat/v1/') — nie fest "/wp-json/", sonst bricht es bei Plain-Permalinks. */
  restUrl: string;
  nonce: string;
  version: string;
  locale: string;
  siteUrl: string;
  appUrl: string;
  registerUrl: string;
  homeUrl: string;
  forumUrl: string;
  /** Seitentitel der Regeln, Schlüssel = Beitrags-ID. */
  ruleTitles: Record<string, string>;
  /** Zusätzliche Absätze für die Datenschutzseite, von PHP mit wp_kses_post() gefiltert. */
  privacyHtml: string;
}

export type LoadMode = "immediate" | "interaction" | "click";
export type ExcludeMode = "hide" | "show";
export type HideFor = "none" | "editors" | "loggedin";

/** GET/POST silentchat/v1/settings */
export interface PluginSettings {
  widget_key: string;
  load: LoadMode;
  /** Eine Regel je Zeile: Beitrags-ID oder Pfad mit * als Platzhalter. */
  exclude: string;
  exclude_mode: ExcludeMode;
  hide_for: HideFor;
}

/** GET silentchat/v1/status */
export interface PluginStatus {
  has_widget_key: boolean;
  load: LoadMode;
  exclude_mode: ExcludeMode;
  hide_for: HideFor;
  rule_count: number;
  plugin_version: string;
  wp_version: string;
}

/** GET silentchat/v1/pages?search= */
export interface PageSearchResult {
  id: number;
  title: string;
  /** Lesbarer Name der Inhaltsart („Seite“, „Beitrag“), schon übersetzt. */
  type_label: string;
}
