import { useEffect, useId, useRef, useState } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { FileText, Plus, Route as RouteIcon, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChoiceCards } from "@/components/ChoiceCards";
import { PageHeader } from "@/components/PageHeader";
import { SettingsCard } from "@/components/SettingsCard";
import { SettingsGate } from "@/components/SettingsGate";
import { useAutoSave } from "@/hooks/use-plugin-data";
import { findNavItem } from "@/lib/navigation";
import { isValidPath, parseRules, stringifyRules, type Rule } from "@/lib/rules";
import { api } from "@/services/api";
import type { ExcludeMode, HideFor, PageSearchResult, PluginSettings } from "@/types";

const SEARCH_INPUT_ID = "silentchat-page-search";

/** Wartet, bis eine Weile nicht getippt wurde (250 ms wie 1.2). */
function useDebounced<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

/**
 * Findet Seiten und Beiträge nach Titel, während man tippt. Gesucht wird über
 * die eigene Route silentchat/v1/pages (manage_options), nicht über
 * /wp/v2/search: so liegen Rechte und Auswahl in PHP, und die Adresse kommt
 * wie alle anderen aus rest_url(). Eine ältere Antwort überschreibt keine
 * neuere — TanStack Query ordnet sie dem Suchbegriff zu.
 */
function PageSearch({ onPick, taken }: { onPick: (entry: PageSearchResult) => void; taken: string[] }) {
  const [term, setTerm] = useState("");
  const query = useDebounced(term.trim());
  const statusId = useId();
  const enabled = query.length >= 2;

  const results = useQuery({
    queryKey: ["silentchat", "pages", query],
    queryFn: ({ signal }) => api.searchPages(query, signal),
    enabled,
    staleTime: 60_000,
    retry: 0,
  });

  const busy = term.trim().length >= 2 && (term.trim() !== query || results.isFetching);
  const list = enabled && !busy ? results.data ?? [] : null;

  let status = "";
  if (busy) {
    status = __("Searching …", "silentchat");
  } else if (list && list.length === 0) {
    status = __("Nothing found.", "silentchat");
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={SEARCH_INPUT_ID}>{__("Find a page or post", "silentchat")}</Label>
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          id={SEARCH_INPUT_ID}
          type="search"
          value={term}
          placeholder={__("Type a title …", "silentchat")}
          autoComplete="off"
          aria-describedby={statusId}
          className="pl-9"
          onChange={(event) => setTerm(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setTerm("");
            }
          }}
        />
      </div>
      <p id={statusId} role="status" aria-live="polite" className="text-sm text-muted-foreground empty:hidden">
        {status}
      </p>
      {list && list.length > 0 && (
        <ul className="max-w-md divide-y rounded-md border bg-card" aria-label={__("Find a page or post", "silentchat")}>
          {list.map((entry) => {
            const isTaken = taken.includes(String(entry.id));
            return (
              <li key={entry.id}>
                <button
                  type="button"
                  disabled={isTaken}
                  onClick={() => {
                    onPick(entry);
                    setTerm("");
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FileText className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{entry.title || `#${entry.id}`}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{entry.type_label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

interface PathForm {
  path: string;
}

function PathInput({ onAdd }: { onAdd: (path: string) => void }) {
  const form = useForm<PathForm>({ defaultValues: { path: "" } });
  const valid = isValidPath(form.watch("path"));

  const add = form.handleSubmit(({ path }) => {
    if (isValidPath(path)) {
      onAdd(path.trim());
      form.reset({ path: "" });
    }
  });

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void add();
        }}
      >
        <FormField
          control={form.control}
          name="path"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{__("Add a path", "silentchat")}</FormLabel>
              <div className="flex max-w-md gap-2">
                <FormControl>
                  <Input {...field} placeholder="/checkout/*" autoComplete="off" spellCheck={false} className="font-mono" />
                </FormControl>
                <Button type="submit" variant="outline" disabled={!valid}>
                  <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  {__("Add", "silentchat")}
                </Button>
              </div>
              <FormDescription>{__("A path starts with “/”. “*” matches anything, for example /checkout/*.", "silentchat")}</FormDescription>
            </FormItem>
          )}
        />
      </form>
    </Form>
  );
}

function RuleList({ rules, titles, onRemove }: { rules: Rule[]; titles: Record<string, string>; onRemove: (value: string) => void }) {
  const listRef = useRef<HTMLUListElement>(null);

  if (rules.length === 0) {
    return <p className="text-sm text-muted-foreground">{__("No pages or paths yet.", "silentchat")}</p>;
  }

  const labelOf = (rule: Rule) =>
    rule.type === "id"
      ? titles[rule.value] ||
        /* translators: %d: post ID of a page that no longer exists */
        sprintf(__("Page #%d", "silentchat"), Number(rule.value))
      : rule.value;

  /**
   * Nach dem Entfernen geht der Fokus auf den nächsten Eintrag, sonst auf die
   * Suche — nie ins Leere (WCAG 2.4.3).
   */
  const remove = (index: number, value: string) => {
    onRemove(value);
    window.requestAnimationFrame(() => {
      const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>("button[data-remove]");
      const next = buttons?.[Math.min(index, (buttons?.length ?? 1) - 1)];
      (next ?? document.getElementById(SEARCH_INPUT_ID))?.focus();
    });
  };

  return (
    <ul ref={listRef} className="flex flex-wrap gap-2" aria-label={__("Pages and paths", "silentchat")}>
      {rules.map((rule, index) => {
        const label = labelOf(rule);
        return (
          <li key={rule.value} className="inline-flex max-w-full items-center gap-1.5 rounded-full border bg-muted/50 py-1 pl-3 pr-1 text-sm">
            {rule.type === "id" ? (
              <FileText className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            ) : (
              <RouteIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            )}
            <span className={rule.type === "path" ? "min-w-0 truncate font-mono" : "min-w-0 truncate"}>{label}</span>
            <button
              type="button"
              data-remove
              aria-label={`${__("Remove", "silentchat")}: ${label}`}
              title={__("Remove", "silentchat")}
              onClick={() => remove(index, rule.value)}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function VisibilityForm({ settings }: { settings: PluginSettings }) {
  const { save } = useAutoSave();
  const form = useForm<Pick<PluginSettings, "exclude_mode" | "hide_for">>({
    values: { exclude_mode: settings.exclude_mode, hide_for: settings.hide_for },
  });
  const rules = parseRules(settings.exclude);
  const [titles, setTitles] = useState<Record<string, string>>(() => ({ ...(window.silentChatConfig?.ruleTitles ?? {}) }));

  const write = (next: Rule[]) => void save({ exclude: stringifyRules(next) });

  const addPage = (entry: PageSearchResult) => {
    const id = String(entry.id);
    setTitles((old) => ({ ...old, [id]: entry.title }));
    if (!rules.some((rule) => rule.value === id)) {
      write([...rules, { type: "id", value: id }]);
    }
  };

  const addPath = (path: string) => {
    if (!rules.some((rule) => rule.value === path)) {
      write([...rules, { type: "path", value: path }]);
    }
  };

  const remove = (value: string) => write(rules.filter((rule) => rule.value !== value));

  return (
    <Form {...form}>
      <SettingsCard title={__("Where does the chat appear?", "silentchat")}>
        <FormField
          control={form.control}
          name="exclude_mode"
          render={({ field }) => (
            <ChoiceCards<ExcludeMode>
              label={__("Where does the chat appear?", "silentchat")}
              value={field.value}
              onChange={(exclude_mode) => {
                field.onChange(exclude_mode);
                void save({ exclude_mode });
              }}
              options={[
                {
                  value: "hide",
                  title: __("Everywhere except these pages", "silentchat"),
                  text: __("The chat shows on every page. The pages you list below stay free of it.", "silentchat"),
                },
                {
                  value: "show",
                  title: __("Only on these pages", "silentchat"),
                  text: __("The chat shows only on the pages you list below. With an empty list it shows everywhere.", "silentchat"),
                },
              ]}
            />
          )}
        />
      </SettingsCard>

      <SettingsCard title={__("Pages and paths", "silentchat")} hint={__("Pick pages by name, or add a path with * as a wildcard.", "silentchat")}>
        <PageSearch onPick={addPage} taken={rules.map((rule) => rule.value)} />
        <PathInput onAdd={addPath} />
        <RuleList rules={rules} titles={titles} onRemove={remove} />
      </SettingsCard>

      <SettingsCard title={__("Who sees the chat?", "silentchat")} hint={__("Your own team does not need the chat on their screen.", "silentchat")}>
        <FormField
          control={form.control}
          name="hide_for"
          render={({ field }) => (
            <ChoiceCards<HideFor>
              label={__("Who sees the chat?", "silentchat")}
              value={field.value}
              onChange={(hide_for) => {
                field.onChange(hide_for);
                void save({ hide_for });
              }}
              options={[
                { value: "none", title: __("All visitors", "silentchat"), text: __("Nobody is left out.", "silentchat") },
                {
                  value: "editors",
                  title: __("Everyone except logged-in editors", "silentchat"),
                  text: __("Anyone who can edit posts — editors, authors, administrators — does not get the chat.", "silentchat"),
                },
                {
                  value: "loggedin",
                  title: __("Only visitors who are not logged in", "silentchat"),
                  text: __("Hides the chat for every logged-in account, for example shop customers.", "silentchat"),
                },
              ]}
            />
          )}
        />
      </SettingsCard>
    </Form>
  );
}

export default function VisibilityPage() {
  const nav = findNavItem("/visibility");
  return (
    <div className="space-y-6">
      <PageHeader title={nav.title} lead={nav.lead} />
      <SettingsGate>{(settings) => <VisibilityForm settings={settings} />}</SettingsGate>
    </div>
  );
}
