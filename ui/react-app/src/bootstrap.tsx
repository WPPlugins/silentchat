import { createRoot } from "react-dom/client";
import App from "./App.tsx";

const rootElement = document.getElementById("silentchat-root");

if (rootElement) {
  createRoot(rootElement).render(<App />);
}
