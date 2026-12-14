import { __ } from "@wordpress/i18n";
import { BookOpen, Code2, Eye, LayoutDashboard, Lock, type LucideIcon } from "lucide-react";

export interface NavItem {
  title: string;
  /** Kurzer Satz unter dem Seitentitel. */
  lead: string;
  url: string;
  icon: LucideIcon;
}

/**
 * Die fünf Bereiche der Einstellungsseite — Navigation (AppSidebar),
 * Seitentitel (AdminLayout) und Routen (App) lesen aus dieser einen Liste.
 */
export const mainNav: NavItem[] = [
  {
    title: __("Overview", "silentchat"),
    lead: __("What SilentChat does on your website right now.", "silentchat"),
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: __("Embedding", "silentchat"),
    lead: __("Connect your site to SilentChat and decide when the chat loads.", "silentchat"),
    url: "/embedding",
    icon: Code2,
  },
  {
    title: __("Visibility", "silentchat"),
    lead: __("Decide on which pages and for whom the chat appears.", "silentchat"),
    url: "/visibility",
    icon: Eye,
  },
  {
    title: __("Privacy", "silentchat"),
    lead: __("What the plugin loads and what it sends.", "silentchat"),
    url: "/privacy",
    icon: Lock,
  },
  {
    title: __("Help", "silentchat"),
    lead: __("Answers to common questions and where to get more.", "silentchat"),
    url: "/help",
    icon: BookOpen,
  },
];

export function findNavItem(pathname: string): NavItem {
  return mainNav.find((item) => item.url === pathname) ?? mainNav[0];
}
