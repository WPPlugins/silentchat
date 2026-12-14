import type { ReactNode } from "react";
import { __ } from "@wordpress/i18n";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { loadOrSaveError, useSettings } from "@/hooks/use-plugin-data";
import type { PluginSettings } from "@/types";

/**
 * Lädt die Einstellungen und zeigt erst dann die Seite. Lade- und
 * Fehlerzustand sehen auf jeder Seite gleich aus.
 */
export function SettingsGate({ children }: { children: (settings: PluginSettings) => ReactNode }) {
  const settings = useSettings();

  if (settings.isPending) {
    return (
      <div className="space-y-4" aria-busy="true">
        <span className="sr-only">{__("Loading …", "silentchat")}</span>
        <Skeleton className="h-40 rounded-lg" />
        <Skeleton className="h-56 rounded-lg" />
      </div>
    );
  }

  if (settings.isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" aria-hidden="true" />
        <AlertTitle>{__("An error occurred", "silentchat")}</AlertTitle>
        <AlertDescription className="space-y-3">
          <p>{loadOrSaveError()}</p>
          <Button size="sm" variant="outline" onClick={() => void settings.refetch()}>
            <RefreshCw className="mr-1.5 h-3 w-3" aria-hidden="true" />
            {__("Try again", "silentchat")}
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return <>{children(settings.data)}</>;
}
