import { __ } from "@wordpress/i18n";
import { ExternalLink } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/PageHeader";
import { SettingsCard } from "@/components/SettingsCard";
import { findNavItem } from "@/lib/navigation";

function MoreLink({ href, children }: { href: string | undefined; children: string }) {
  return (
    <Button asChild variant="outline" size="sm">
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
        <ExternalLink className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
        <span className="sr-only">{__("(opens in a new tab)", "silentchat")}</span>
      </a>
    </Button>
  );
}

export default function HelpPage() {
  const nav = findNavItem("/help");
  const config = window.silentChatConfig;

  const faq = [
    {
      id: "not-shown",
      question: __("The chat does not appear", "silentchat"),
      answer: __(
        "Check that the key is saved, clear your page cache (for example WP Rocket or W3 Total Cache) and make sure optimisation plugins do not combine or delay silentchat.min.js. With “Only on click” there is no floating button — add a chat link.",
        "silentchat",
      ),
    },
    {
      id: "consent",
      question: __("My consent tool blocks the chat", "silentchat"),
      answer: __("Tools such as Borlabs Cookie, Real Cookie Banner or Complianz may block unknown scripts. Add or allow cdn.silentchat.de as a service there.", "silentchat"),
    },
    {
      id: "appearance",
      question: __("Where do I change colours, texts and language?", "silentchat"),
      answer: __(
        "In the SilentChat dashboard, on your widget. The plugin only embeds the chat; how it looks and what it says is set there and applies to your site at once.",
        "silentchat",
      ),
    },
    {
      id: "storage",
      question: __("Where is the data stored?", "silentchat"),
      answer: __("In Germany: application and database at Hetzner in Falkenstein, encrypted backups at Strato, AI processing at IONOS.", "silentchat"),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={nav.title} lead={nav.lead} />

      <SettingsCard title={__("Common questions", "silentchat")}>
        {/* Mehrere Antworten dürfen gleichzeitig offen sein, wie bei <details> in 1.2. */}
        <Accordion type="multiple" className="-mt-2">
          {faq.map((entry) => (
            <AccordionItem key={entry.id} value={entry.id}>
              <AccordionTrigger className="text-left text-sm rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {entry.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{entry.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </SettingsCard>

      <SettingsCard title={__("More", "silentchat")}>
        <div className="flex flex-wrap gap-2">
          <MoreLink href={config?.appUrl}>{__("Open the SilentChat dashboard", "silentchat")}</MoreLink>
          <MoreLink href={config?.homeUrl}>{__("silentchat.de", "silentchat")}</MoreLink>
          <MoreLink href={config?.forumUrl}>{__("Support forum", "silentchat")}</MoreLink>
        </div>
      </SettingsCard>
    </div>
  );
}
