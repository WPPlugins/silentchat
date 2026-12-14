import { __, _n, sprintf } from "@wordpress/i18n";
import { Link } from "react-router";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  Globe,
  KeyRound,
  LayoutGrid,
  RefreshCw,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/PageHeader";
import { useSettings, useStatus } from "@/hooks/use-plugin-data";
import { findNavItem } from "@/lib/navigation";
import type { ExcludeMode, HideFor, LoadMode, PluginStatus } from "@/types";

const loadLabels: Record<LoadMode, string> = {
  immediate: __("Right away", "silentchat"),
  interaction: __("After the first interaction", "silentchat"),
  click: __("Only on click", "silentchat"),
};

const hideForLabels: Record<HideFor, string> = {
  none: __("All visitors", "silentchat"),
  editors: __("Everyone except logged-in editors", "silentchat"),
  loggedin: __("Only visitors who are not logged in", "silentchat"),
};

function whereLabel(mode: ExcludeMode, ruleCount: number): string {
  if (ruleCount === 0) {
    return __("On every page", "silentchat");
  }
  return mode === "show"
    ? sprintf(
        /* translators: %d: number of rules */
        _n("Only where your %d rule matches", "Only where your %d rules match", ruleCount, "silentchat"),
        ruleCount,
      )
    : sprintf(
        /* translators: %d: number of rules */
        _n("Everywhere except where your %d rule matches", "Everywhere except where your %d rules match", ruleCount, "silentchat"),
        ruleCount,
      );
}

/** Zeigt nur Anfang und Ende des Schlüssels — genug zum Wiedererkennen. */
function maskKey(key: string): string {
  return key.length > 12 ? `${key.slice(0, 7)}…${key.slice(-4)}` : key;
}

interface SummaryCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  to: string;
}

function SummaryCard({ icon: Icon, label, value, to }: SummaryCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
      </CardHeader>
      <CardContent>
        <p className="text-base font-semibold leading-snug">{value}</p>
        <Link
          to={to}
          className="mt-2 inline-block text-xs font-medium text-primary hover:underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {__("Change", "silentchat")}
          <span className="sr-only">: {label}</span>
        </Link>
      </CardContent>
    </Card>
  );
}

function StatusCard({ status }: { status: PluginStatus }) {
  const active = status.has_widget_key;
  return (
    <Card className={active ? "border-success/40" : "border-warning/50"}>
      <CardHeader className="flex flex-row items-start gap-4 space-y-0">
        <div
          className={
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full " +
            (active ? "bg-success/10 text-success" : "bg-warning/10 text-warning")
          }
        >
          {active ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> : <AlertCircle className="h-5 w-5" aria-hidden="true" />}
        </div>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-lg">
              {active ? __("The chat is set up", "silentchat") : __("The chat is not active yet", "silentchat")}
            </CardTitle>
            {/* Text in Vordergrundfarbe: Grün/Orange auf Weiß erreicht kein 4,5:1 (WCAG AA). */}
            <Badge variant="outline" className={active ? "border-success bg-success/10 text-foreground" : "border-warning bg-warning/10 text-foreground"}>
              {active ? __("Key saved", "silentchat") : __("Not set", "silentchat")}
            </Badge>
          </div>
          <CardDescription>
            {active
              ? __("Your widget key is saved. When and where visitors get the chat depends on the settings below.", "silentchat")
              : __("Without a widget key the plugin loads nothing. Three steps and you are live.", "silentchat")}
          </CardDescription>
        </div>
      </CardHeader>
    </Card>
  );
}

function SetupSteps() {
  const config = window.silentChatConfig;
  const steps = [
    {
      title: __("Create a free SilentChat account", "silentchat"),
      hint: __("There is a free plan, no credit card needed.", "silentchat"),
      action: (
        <Button asChild size="sm">
          <a href={config?.registerUrl} target="_blank" rel="noopener noreferrer">
            {__("Create account", "silentchat")}
            <ExternalLink className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">{__("(opens in a new tab)", "silentchat")}</span>
          </a>
        </Button>
      ),
    },
    {
      title: __("Copy your widget key", "silentchat"),
      hint: __("In the SilentChat dashboard under Your website → Chat window → your chat window → Install.", "silentchat"),
      action: (
        <Button asChild size="sm" variant="outline">
          <a href={config?.appUrl} target="_blank" rel="noopener noreferrer">
            {__("Open dashboard", "silentchat")}
            <ExternalLink className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">{__("(opens in a new tab)", "silentchat")}</span>
          </a>
        </Button>
      ),
    },
    {
      title: __("Paste the key under Embedding", "silentchat"),
      hint: __("The chat appears on your site as soon as the key is saved.", "silentchat"),
      action: (
        <Button asChild size="sm" variant="outline">
          <Link to="/embedding">{__("Go to Embedding", "silentchat")}</Link>
        </Button>
      ),
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{__("Set up in three steps", "silentchat")}</CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="space-y-4">
          {steps.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{step.title}</p>
                <p className="text-xs text-muted-foreground">{step.hint}</p>
              </div>
              <div className="shrink-0">{step.action}</div>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}

function QuickActions() {
  const config = window.silentChatConfig;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{__("Quick actions", "silentchat")}</CardTitle>
        <CardDescription>
          {__("Colours, texts, languages, opening hours and privacy of the chat are set in the dashboard, on your widget.", "silentchat")}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm">
          <a href={config?.siteUrl} target="_blank" rel="noopener noreferrer">
            <Globe className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            {__("View your website", "silentchat")}
            <span className="sr-only">{__("(opens in a new tab)", "silentchat")}</span>
          </a>
        </Button>
        <Button asChild variant="outline" size="sm">
          <a href={config?.appUrl} target="_blank" rel="noopener noreferrer">
            <LayoutGrid className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            {__("Open the SilentChat dashboard", "silentchat")}
            <span className="sr-only">{__("(opens in a new tab)", "silentchat")}</span>
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <span className="sr-only">{__("Loading …", "silentchat")}</span>
      <Skeleton className="h-24 rounded-lg" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-28 rounded-lg" />
      </div>
    </div>
  );
}

export default function OverviewPage() {
  const nav = findNavItem("/");
  const status = useStatus();
  const settings = useSettings();

  return (
    <div className="space-y-6">
      <PageHeader title={nav.title} lead={nav.lead} />

      {status.isPending && <OverviewSkeleton />}

      {status.isError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>{__("An error occurred", "silentchat")}</AlertTitle>
          <AlertDescription className="space-y-3">
            <p>{__("The settings could not be loaded or saved. Please reload the page and try again.", "silentchat")}</p>
            <Button size="sm" variant="outline" onClick={() => void status.refetch()}>
              <RefreshCw className="mr-1.5 h-3 w-3" aria-hidden="true" />
              {__("Try again", "silentchat")}
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {status.data && (
        <>
          <StatusCard status={status.data} />

          {!status.data.has_widget_key && <SetupSteps />}

          <section aria-labelledby="silentchat-summary" className="space-y-3">
            <h2 id="silentchat-summary" className="text-base font-semibold">
              {__("Current setup", "silentchat")}
            </h2>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <SummaryCard
                icon={KeyRound}
                label={__("Widget key", "silentchat")}
                value={
                  status.data.has_widget_key
                    ? settings.data?.widget_key
                      ? maskKey(settings.data.widget_key)
                      : __("Key saved", "silentchat")
                    : __("Not set", "silentchat")
                }
                to="/embedding"
              />
              <SummaryCard icon={Clock} label={__("Loads", "silentchat")} value={loadLabels[status.data.load]} to="/embedding" />
              <SummaryCard
                icon={Eye}
                label={__("Appears", "silentchat")}
                value={whereLabel(status.data.exclude_mode, status.data.rule_count)}
                to="/visibility"
              />
              <SummaryCard icon={Users} label={__("Shown to", "silentchat")} value={hideForLabels[status.data.hide_for]} to="/visibility" />
            </div>
          </section>

          <QuickActions />

          <p className="text-xs text-muted-foreground">
            {/* translators: %s: plugin version */}
            {sprintf(__("Version %s", "silentchat"), status.data.plugin_version)}
            {" · "}
            {/* translators: %s: WordPress version */}
            {sprintf(__("WordPress %s", "silentchat"), status.data.wp_version)}
          </p>
        </>
      )}
    </div>
  );
}
