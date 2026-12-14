import { useEffect, useRef, useState } from "react";
import { __ } from "@wordpress/i18n";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CopyButtonProps {
  text: string;
  /** Was kopiert wird, für Screenreader („Kopieren: Shortcode“). */
  label: string;
}

/** Ersatzweg für Browser ohne Clipboard-API (http ohne s, ältere Safari). */
function copyWithTextarea(text: string): void {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  document.body.removeChild(area);
}

/** Kopiert einen Text und sagt es kurz — sichtbar und für Screenreader. */
export function CopyButton({ text, label }: CopyButtonProps) {
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      copyWithTextarea(text);
    }
    setDone(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(false), 1600);
  };

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => void copy()}>
        {done ? <Check className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />}
        {done ? __("Copied.", "silentchat") : __("Copy", "silentchat")}
        <span className="sr-only">: {label}</span>
      </Button>
      <span className="sr-only" role="status" aria-live="polite">
        {done ? __("Copied.", "silentchat") : ""}
      </span>
    </>
  );
}
