import { __ } from "@wordpress/i18n";
import { Outlet, useLocation, useNavigate } from "react-router";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { findNavItem } from "@/lib/navigation";

/**
 * Rahmen wie SilentShield (AdminLayout.tsx): Seitenleiste, Kopfzeile mit
 * Brotkrumen, Inhalt. Die Speicherleiste von SilentShield entfällt — die
 * Seiten von SilentChat speichern selbst (Paket 2).
 */
export function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const current = findNavItem(location.pathname);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 min-[601px]:top-[46px] min-[783px]:top-8 z-30 flex h-14 items-center gap-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 md:px-6">
            <SidebarTrigger />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    SilentChat
                  </button>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{current.title}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </header>
          {/* Kein <main>: WordPress stellt den Hauptbereich schon (#wpbody-content, role=main). */}
          <section aria-label={current.title} className="flex-1 overflow-auto p-4 md:p-6">
            <Outlet />
          </section>
        </div>
      </div>
    </SidebarProvider>
  );
}
