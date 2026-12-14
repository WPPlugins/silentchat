import { __ } from "@wordpress/i18n";
import { Component, type ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <Card className="border-destructive/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4" />
              {this.props.fallbackTitle || __("An error occurred", "silentchat")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground">
              {__("This page could not be loaded. Please try again.", "silentchat")}
            </p>
            {this.state.error && (
              <pre className="text-[10px] text-muted-foreground bg-accent rounded-lg p-3 overflow-auto max-h-24">
                {this.state.error.message}
              </pre>
            )}
            <Button size="sm" variant="outline" onClick={this.handleReset}>
              <RefreshCw className="mr-1.5 h-3 w-3" />
              {__("Try again", "silentchat")}
            </Button>
          </CardContent>
        </Card>
      );
    }

    return this.props.children;
  }
}
