import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Navigate, Route, Routes } from "react-router";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AdminLayout } from "@/components/AdminLayout";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Skeleton } from "@/components/ui/skeleton";

// Seiten werden nachgeladen (eigene Chunks), wie bei SilentShield.
const OverviewPage = lazy(() => import("@/pages/OverviewPage"));
const EmbeddingPage = lazy(() => import("@/pages/EmbeddingPage"));
const VisibilityPage = lazy(() => import("@/pages/VisibilityPage"));
const PrivacyPage = lazy(() => import("@/pages/PrivacyPage"));
const HelpPage = lazy(() => import("@/pages/HelpPage"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10_000),
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
      // Nie offline zurückhalten: Ein pausiertes Speichern würde beim
      // Wiederverbinden still nachgeholt. Sofort scheitern, damit onError es zeigt.
      networkMode: "always",
    },
  },
});

function PageSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-8 w-48 mb-2" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-28 rounded-lg" />
      </div>
      <Skeleton className="h-64 rounded-lg" />
    </div>
  );
}

function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
    </ErrorBoundary>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <HashRouter>
        <Routes>
          <Route element={<AdminLayout />}>
            <Route path="/" element={<PageWrapper><OverviewPage /></PageWrapper>} />
            <Route path="/embedding" element={<PageWrapper><EmbeddingPage /></PageWrapper>} />
            <Route path="/visibility" element={<PageWrapper><VisibilityPage /></PageWrapper>} />
            <Route path="/privacy" element={<PageWrapper><PrivacyPage /></PageWrapper>} />
            <Route path="/help" element={<PageWrapper><HelpPage /></PageWrapper>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
