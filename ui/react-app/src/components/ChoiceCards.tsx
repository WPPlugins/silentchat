import { useId } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

export interface Choice<T extends string> {
  value: T;
  title: string;
  text: string;
}

interface ChoiceCardsProps<T extends string> {
  /** Name der Gruppe für Screenreader (meist die Kartenüberschrift). */
  label: string;
  value: T;
  options: Choice<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
}

/**
 * Eine Wahl unter wenigen, jede mit ihrer Erklärung — alle Möglichkeiten
 * sichtbar, nichts hinter einem Aufklappmenü (wie die 1.2-Oberfläche).
 * Darunter eine echte Radiogruppe (Radix): Pfeiltasten wechseln, Tab springt
 * hinein und hinaus.
 */
export function ChoiceCards<T extends string>({ label, value, options, onChange, disabled }: ChoiceCardsProps<T>) {
  const id = useId();
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onValueChange={(next) => onChange(next as T)}
      disabled={disabled}
      className="gap-3"
    >
      {options.map((option) => {
        const itemId = `${id}-${option.value}`;
        const selected = option.value === value;
        return (
          <label
            key={option.value}
            htmlFor={itemId}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-accent/50",
              "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2",
              selected && "border-primary bg-primary/5",
            )}
          >
            <RadioGroupItem id={itemId} value={option.value} aria-describedby={`${itemId}-text`} className="mt-0.5" />
            <span className="min-w-0 space-y-1">
              <span className="block text-sm font-medium leading-snug">{option.title}</span>
              <span id={`${itemId}-text`} className="block text-sm text-muted-foreground">
                {option.text}
              </span>
            </span>
          </label>
        );
      })}
    </RadioGroup>
  );
}
