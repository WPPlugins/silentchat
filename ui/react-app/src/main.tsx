// Inter wird mitgeliefert (OFL, siehe public/licenses/Inter-OFL.txt). Vite legt
// die .woff2 nach dist/assets und schreibt die @font-face-Adressen relativ zum
// Stylesheet um — sie stimmen also, wo immer das Plugin installiert ist.
import "@fontsource-variable/inter";
import "./index.css";
import type { SilentChatConfig } from "@/types";

declare global {
  interface Window {
    /** Von PHP per wp_localize_script() gesetzt (Extension_Settings_Page::enqueue). */
    silentChatConfig?: SilentChatConfig;
  }
}

/*
 * Der Einstieg bleibt dünn. WordPress lädt ihn als `silentchat-admin.js?ver=…`,
 * während nachgeladene Chunks gemeinsame Module über ihren Dateinamen OHNE
 * Query importieren. Importierte ein Chunk aus diesem Einstieg, würde der
 * Browser ihn unter der zweiten Adresse ein weiteres Mal ausführen: eine zweite
 * React-Wurzel auf demselben Knoten (bei SilentShield SILP-156). Alles
 * Gemeinsame lebt darum in ./bootstrap und dessen Chunks.
 */
void import("./bootstrap");
