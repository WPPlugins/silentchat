interface PageHeaderProps {
  title: string;
  lead?: string;
}

/** Seitentitel wie bei SilentShield: h1 groß, darunter ein Satz in gedämpfter Farbe. */
export function PageHeader({ title, lead }: PageHeaderProps) {
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {lead && <p className="mt-1 text-sm text-muted-foreground">{lead}</p>}
    </div>
  );
}
