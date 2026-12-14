import { __ } from "@wordpress/i18n";
import { ExternalLink, LayoutGrid, LifeBuoy, MessageCircle, type LucideIcon } from "lucide-react";
import { useLocation } from "react-router";
import { NavLink } from "@/components/NavLink";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { mainNav } from "@/lib/navigation";

interface ExternalNavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

/**
 * Links, die WordPress verlassen — eigene Gruppe, weil sie sich anders
 * verhalten (neuer Tab). Die Adressen baut PHP (mit UTM-Angaben); fehlt eine,
 * erscheint der Eintrag nicht, statt ins Leere zu zeigen.
 */
function externalNav(): ExternalNavItem[] {
  const config = window.silentChatConfig;
  const candidates: (Omit<ExternalNavItem, "href"> & { href?: string })[] = [
    { title: __("SilentChat dashboard", "silentchat"), href: config?.appUrl, icon: LayoutGrid },
    { title: __("Support forum", "silentchat"), href: config?.forumUrl, icon: LifeBuoy },
  ];
  return candidates.filter((item): item is ExternalNavItem => typeof item.href === "string" && item.href !== "");
}

/** Seitenleiste wie SilentShield (AppSidebar.tsx), Inhalte für SilentChat. */
export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const resources = externalNav();

  const isActive = (url: string) => (url === "/" ? location.pathname === "/" : location.pathname.startsWith(url));

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-semibold">SilentChat</span>
              <span className="text-[10px] text-muted-foreground">
                v{window.silentChatConfig?.version ?? ""} – {__("Live Chat & AI Chatbot", "silentchat")}
              </span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{__("Sections", "silentchat")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNav.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                    <NavLink
                      to={item.url}
                      end={item.url === "/"}
                      className="flex items-center gap-2"
                      aria-current={isActive(item.url) ? "page" : undefined}
                    >
                      <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {collapsed ? <span className="sr-only">{item.title}</span> : <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {resources.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>{__("Resources", "silentchat")}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {resources.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild tooltip={item.title}>
                      <a href={item.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                        <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className={collapsed ? "sr-only" : undefined}>{item.title}</span>
                        <span className="sr-only">{__("(opens in a new tab)", "silentchat")}</span>
                        {!collapsed && <ExternalLink className="ml-auto h-3 w-3 shrink-0 opacity-50" aria-hidden="true" />}
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
