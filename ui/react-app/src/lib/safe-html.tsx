import { Fragment, type ReactNode } from "react";

/**
 * Wandelt die Absätze aus dem Hook `silentchat/settings/privacy` in
 * React-Knoten um — ohne innerHTML.
 *
 * PHP filtert sie schon mit wp_kses_post() (Extension_Settings_Page::privacy_extra).
 * Der Hook ist aber öffentliche API, andere Plugins schreiben hinein, und
 * wp_kses_post() erlaubt mehr, als diese Seite braucht (Bilder, iframes in
 * manchen Installationen per Filter). Darum gilt hier eine zweite, enge
 * Erlaubnisliste: Text, Absätze, Hervorhebung, Listen und Links auf http(s)
 * oder mailto. Alles andere wird auf seinen Text reduziert; Attribute außer
 * href werden nie übernommen. Ein Bild oder Skript kann so nicht entstehen,
 * und es geht kein fremder Aufruf vom Admin aus.
 */
const BLOCK_TAGS = new Set(["p", "ul", "ol", "li"]);
const INLINE_TAGS = new Set(["strong", "b", "em", "i", "code", "br"]);
const SAFE_HREF = /^(https?:|mailto:)/i;

function convert(node: Node, key: string): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const element = node as Element;
  const tag = element.tagName.toLowerCase();
  const children = Array.from(element.childNodes).map((child, index) => convert(child, `${key}-${index}`));

  if (tag === "br") {
    return <br key={key} />;
  }
  if (tag === "a") {
    const href = (element.getAttribute("href") ?? "").trim();
    if (!SAFE_HREF.test(href)) {
      return <Fragment key={key}>{children}</Fragment>;
    }
    return (
      <a key={key} href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">
        {children}
      </a>
    );
  }
  if (BLOCK_TAGS.has(tag) || INLINE_TAGS.has(tag)) {
    const Tag = tag as "p";
    return <Tag key={key}>{children}</Tag>;
  }

  // Unbekanntes Element (div, span, img …): nur der Inhalt, nie das Element selbst.
  return <Fragment key={key}>{children}</Fragment>;
}

export function renderSafeHtml(html: string): ReactNode[] {
  if (!html.trim()) {
    return [];
  }
  // DOMParser führt keine Skripte aus und lädt keine Bilder — das Dokument ist inaktiv.
  const doc = new DOMParser().parseFromString(html, "text/html");
  return Array.from(doc.body.childNodes).map((child, index) => convert(child, `h${index}`));
}
