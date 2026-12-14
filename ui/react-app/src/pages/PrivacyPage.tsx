import { useMemo } from "react";
import { __ } from "@wordpress/i18n";
import { Check } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SettingsCard } from "@/components/SettingsCard";
import { findNavItem } from "@/lib/navigation";
import { renderSafeHtml } from "@/lib/safe-html";

export default function PrivacyPage() {
  const nav = findNavItem("/privacy");
  // Absätze anderer Teile des Plugins (Hook silentchat/settings/privacy) — die
  // Update-Abfrage des eigenen Kanals legt sich hier offen. Ohne innerHTML,
  // siehe lib/safe-html.tsx.
  const extra = useMemo(() => renderSafeHtml(window.silentChatConfig?.privacyHtml ?? ""), []);

  const facts = [
    __("In the visitor’s browser it loads exactly one external script: cdn.silentchat.de, and only with a valid widget key.", "silentchat"),
    __("No fonts, images or trackers from other servers — neither on your site nor on this screen.", "silentchat"),
    __("WordPress sends nothing from this plugin that identifies your site or your widget key.", "silentchat"),
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={nav.title} lead={nav.lead} />

      <SettingsCard title={__("What the plugin does", "silentchat")}>
        <ul className="space-y-3">
          {facts.map((fact) => (
            <li key={fact} className="flex items-start gap-3 text-sm">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success/10 text-success" aria-hidden="true">
                <Check className="h-3 w-3" />
              </span>
              <span>{fact}</span>
            </li>
          ))}
        </ul>
        {extra.length > 0 && (
          <div data-testid="silentchat-privacy-extra" className="space-y-3 border-t pt-4 text-sm text-muted-foreground [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
            {extra}
          </div>
        )}
      </SettingsCard>

      <SettingsCard title={__("What is left for you", "silentchat")}>
        <div className="space-y-3 text-sm">
          <p>
            {__(
              "The widget sets no cookies and creates no identifier before the first chat. Consent before the chat, AI labelling and the links to your privacy policy and imprint are set in the SilentChat dashboard under your widget → Privacy. Conclude the data processing agreement there as well, and mention the chat in your privacy policy.",
              "silentchat",
            )}
          </p>
          <p>{__("If your consent tool blocks unknown scripts, allow cdn.silentchat.de there.", "silentchat")}</p>
        </div>
      </SettingsCard>
    </div>
  );
}
