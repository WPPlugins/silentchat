import { useId, type ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";

interface SettingsCardProps {
  title: string;
  hint?: string;
  children: ReactNode;
}

/**
 * Ein Abschnitt einer Einstellungsseite: Karte mit Überschrift (h2 unter dem
 * h1 der Seite) und einem Satz Erklärung. Die Karte ist per aria-labelledby
 * benannt, damit Screenreader sie als Bereich anbieten.
 */
export function SettingsCard({ title, hint, children }: SettingsCardProps) {
  const id = useId();
  return (
    <Card role="region" aria-labelledby={`${id}-title`}>
      <CardHeader>
        <h2 id={`${id}-title`} className="text-base font-semibold leading-none tracking-tight">
          {title}
        </h2>
        {hint && <CardDescription>{hint}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-5">{children}</CardContent>
    </Card>
  );
}
