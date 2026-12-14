import type { ReactNode } from "react";
import { __ } from "@wordpress/i18n";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExternalAnchorProps {
  href: string | undefined;
  children: ReactNode;
  className?: string;
}

/** Link in einem neuen Tab, mit Symbol und dem Hinweis für Screenreader. */
export function ExternalAnchor({ href, children, className }: ExternalAnchorProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center gap-1 font-medium text-primary underline-offset-2 hover:underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      {children}
      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span className="sr-only">{__("(opens in a new tab)", "silentchat")}</span>
    </a>
  );
}

/** Setzt einen Knoten an die Stelle des %s im übersetzten Satz. */
export function withNode(sentence: string, node: ReactNode): ReactNode[] {
  const [before, after = ""] = sentence.split("%s");
  return [before, <span key="node">{node}</span>, after];
}
