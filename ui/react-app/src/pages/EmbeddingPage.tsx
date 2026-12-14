import { useEffect, useRef } from "react";
import { __ } from "@wordpress/i18n";
import { useForm } from "react-hook-form";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ChoiceCards } from "@/components/ChoiceCards";
import { CopyButton } from "@/components/CopyButton";
import { ExternalAnchor, withNode } from "@/components/ExternalAnchor";
import { PageHeader } from "@/components/PageHeader";
import { SettingsCard } from "@/components/SettingsCard";
import { SettingsGate } from "@/components/SettingsGate";
import { useAutoSave } from "@/hooks/use-plugin-data";
import { findNavItem } from "@/lib/navigation";
import { WIDGET_KEY_PATTERN } from "@/lib/rules";
import type { LoadMode, PluginSettings } from "@/types";

const invalidKeyMessage = () =>
  __(
    'That does not look like a SilentChat widget key. It starts with "pk_" — copy it from your SilentChat dashboard under Your website → Chat window → your chat window → Install.',
    "silentchat",
  );

interface KeyForm {
  widget_key: string;
}

/**
 * Der Widget-Schlüssel wird beim Verlassen des Feldes oder mit Enter
 * gespeichert (wie 1.2), nicht bei jedem Tastendruck. Ein ungültiger Schlüssel
 * wird gar nicht erst gesendet; lehnt der Server ihn trotzdem ab
 * (silentchat_invalid_key), steht seine Meldung am Feld und die Eingabe bleibt
 * stehen, damit man sie korrigieren kann.
 */
function KeyField({ saved }: { saved: string }) {
  const { save } = useAutoSave();
  const config = window.silentChatConfig;
  const form = useForm<KeyForm>({ mode: "onChange", defaultValues: { widget_key: saved } });
  const value = form.watch("widget_key").trim();
  const invalid = !!form.formState.errors.widget_key;
  // Enter und das anschließende Verlassen des Feldes dürfen nicht zweimal speichern.
  const pending = useRef(false);

  // Hat ein anderer Weg den Schlüssel geändert (Neuladen der Daten), folgt das
  // Feld — außer man tippt gerade darin.
  useEffect(() => {
    if (!form.formState.isDirty) {
      form.reset({ widget_key: saved });
    }
  }, [saved, form]);

  const commit = form.handleSubmit(async ({ widget_key }) => {
    const key = widget_key.trim();
    if (key === saved || pending.current) {
      return;
    }
    pending.current = true;
    const stored = await save(
      { widget_key: key },
      {
        onError: (error) => {
          if (error.code !== "silentchat_invalid_key") {
            return false;
          }
          form.setError("widget_key", { type: "server", message: error.message || invalidKeyMessage() }, { shouldFocus: true });
          return true;
        },
      },
    );
    pending.current = false;
    if (stored) {
      form.reset({ widget_key: stored.widget_key });
    }
  });

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void commit();
        }}
        className="space-y-2"
      >
        <FormField
          control={form.control}
          name="widget_key"
          rules={{
            validate: (input) => {
              const key = input.trim();
              return key === "" || WIDGET_KEY_PATTERN.test(key) || invalidKeyMessage();
            },
          }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{__("Widget key", "silentchat")}</FormLabel>
              <div className="flex flex-wrap items-center gap-2">
                <FormControl>
                  <Input
                    {...field}
                    onBlur={() => {
                      field.onBlur();
                      void commit();
                    }}
                    placeholder="pk_…"
                    autoComplete="off"
                    spellCheck={false}
                    className="max-w-md font-mono"
                  />
                </FormControl>
                {value !== "" && !invalid && (
                  <Badge variant="outline" className="border-success bg-success/10 text-foreground">
                    <CheckCircle2 className="mr-1 h-3 w-3 text-success" aria-hidden="true" />
                    {__("Looks like a valid key.", "silentchat")}
                  </Badge>
                )}
              </div>
              <FormMessage />
              <FormDescription>
                {withNode(
                  /* translators: %s: link "SilentChat dashboard" */
                  __("You find the key in your %s under Your website → Chat window → your chat window → Install. Without a key, the plugin loads nothing.", "silentchat"),
                  <ExternalAnchor href={config?.appUrl}>{__("SilentChat dashboard", "silentchat")}</ExternalAnchor>,
                )}
              </FormDescription>
              {!saved && (
                <p className="text-sm text-muted-foreground">
                  {__("No SilentChat account yet?", "silentchat")}{" "}
                  <ExternalAnchor href={config?.registerUrl}>{__("Create one here", "silentchat")}</ExternalAnchor>
                </p>
              )}
            </FormItem>
          )}
        />
      </form>
    </Form>
  );
}

function LoadChoice({ settings }: { settings: PluginSettings }) {
  const { save } = useAutoSave();
  const form = useForm<Pick<PluginSettings, "load">>({ values: { load: settings.load } });
  return (
    <Form {...form}>
      <FormField
        control={form.control}
        name="load"
        render={({ field }) => (
          <ChoiceCards<LoadMode>
            label={__("When should the chat load?", "silentchat")}
            value={field.value}
            onChange={(load) => {
              field.onChange(load);
              void save({ load });
            }}
            options={[
              {
                value: "immediate",
                title: __("Right away", "silentchat"),
                text: __("The chat button is there as soon as the page is ready. Best when the chat should be seen at once.", "silentchat"),
              },
              {
                value: "interaction",
                title: __("After the first interaction", "silentchat"),
                text: __(
                  "The script is fetched only when a visitor scrolls, clicks, touches the screen or types. Your page speed stays untouched, and visitors who only glance cause no request.",
                  "silentchat",
                ),
              },
              {
                value: "click",
                title: __("Only on click", "silentchat"),
                text: __(
                  "Nothing loads until a visitor clicks a chat link. There is no floating button in this mode — you place the link yourself, see below.",
                  "silentchat",
                ),
              },
            ]}
          />
        )}
      />
    </Form>
  );
}

interface LinkForm {
  text: string;
  cssClass: string;
}

/** Anführungszeichen und "]" würden das Shortcode-Attribut vorzeitig beenden. */
const safeAttribute = (raw: string) => raw.replace(/["\]]/g, "");

/** Baut den Shortcode und zeigt, wie der Link aussehen wird. Speichert nichts. */
function LinkBuilder() {
  const defaultText = __("Start chat", "silentchat");
  const form = useForm<LinkForm>({ defaultValues: { text: defaultText, cssClass: "" } });
  const text = form.watch("text");
  const cssClass = form.watch("cssClass").trim();
  const shortcode = `[silentchat_link text="${safeAttribute(text)}"${cssClass ? ` class="${safeAttribute(cssClass)}"` : ""}]`;

  return (
    <Form {...form}>
      <form noValidate onSubmit={(event) => event.preventDefault()} className="space-y-5">
        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            control={form.control}
            name="text"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{__("Link text", "silentchat")}</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="cssClass"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{__("CSS class (optional)", "silentchat")}</FormLabel>
                <FormControl>
                  <Input {...field} spellCheck={false} autoComplete="off" className="font-mono" />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">{__("Preview", "silentchat")}</p>
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline underline-offset-2">
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {text || defaultText}
          </span>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">{__("Shortcode for pages and posts", "silentchat")}</p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="min-w-0 break-all rounded-md border bg-muted px-3 py-2 font-mono text-sm">{shortcode}</code>
            <CopyButton text={shortcode} label={__("Shortcode for pages and posts", "silentchat")} />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">{__("For menus and buttons", "silentchat")}</p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="rounded-md border bg-muted px-3 py-2 font-mono text-sm">#silentchat-open</code>
            <CopyButton text="#silentchat-open" label={__("For menus and buttons", "silentchat")} />
          </div>
          <p className="text-sm text-muted-foreground">
            {__("Point any menu item or link at #silentchat-open, or add the attribute data-silentchat-open to an element.", "silentchat")}
          </p>
        </div>
      </form>
    </Form>
  );
}

export default function EmbeddingPage() {
  const nav = findNavItem("/embedding");
  return (
    <div className="space-y-6">
      <PageHeader title={nav.title} lead={nav.lead} />
      <SettingsGate>
        {(settings) => (
          <>
            <SettingsCard title={__("Widget key", "silentchat")} hint={__("Connects this website to your SilentChat widget.", "silentchat")}>
              <KeyField saved={settings.widget_key} />
            </SettingsCard>
            <SettingsCard
              title={__("When should the chat load?", "silentchat")}
              hint={__("All three keep your page free of cookies. They differ in when the visitor’s browser first contacts SilentChat.", "silentchat")}
            >
              <LoadChoice settings={settings} />
            </SettingsCard>
            <SettingsCard
              title={__("Chat link", "silentchat")}
              hint={__("A link that opens the chat. Needed for “Only on click”, handy everywhere else.", "silentchat")}
            >
              <LinkBuilder />
            </SettingsCard>
          </>
        )}
      </SettingsGate>
    </div>
  );
}
