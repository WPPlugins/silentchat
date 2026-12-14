import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

/**
 * Pakete, die WordPress selbst mitbringt, werden nicht gebündelt, sondern aus
 * den globalen Objekten gelesen (Muster SilentShield, ui/react-app/vite.config.ts).
 * ES-Module kennen Rollups `output.globals` nicht, daher ersetzt dieses Plugin
 * die Importe beim Bauen durch kleine Module, die aus `window.*` re-exportieren.
 *
 * So teilen sich alle Plugins auf der Seite eine React-Instanz, und das Paket
 * bleibt klein.
 */
function wpExternals(): Plugin {
  const externals: Record<string, { global: string; named: string[] }> = {
    "@wordpress/i18n": {
      global: "window.wp.i18n",
      named: ["__", "_x", "_n", "_nx", "sprintf", "setLocaleData"],
    },
    react: {
      global: "window.React",
      named: [
        "Children", "Component", "Fragment", "Profiler", "PureComponent",
        "StrictMode", "Suspense",
        "cloneElement", "createContext", "createElement", "createRef",
        "forwardRef", "isValidElement", "lazy", "memo", "startTransition",
        "useCallback", "useContext", "useDebugValue", "useDeferredValue",
        "useEffect", "useId", "useImperativeHandle", "useInsertionEffect",
        "useLayoutEffect", "useMemo", "useReducer", "useRef", "useState",
        "useSyncExternalStore", "useTransition", "version",
      ],
    },
    "react-dom": {
      global: "window.ReactDOM",
      named: ["createPortal", "flushSync", "version"],
    },
    "react-dom/client": {
      global: "window.ReactDOM",
      named: ["createRoot", "hydrateRoot"],
    },
  };

  /*
   * react/jsx-runtime: WordPress registriert `react-jsx-runtime` erst ab 6.6,
   * das Plugin unterstützt aber 6.3. Darum: das globale Objekt, wenn es da ist,
   * sonst ein kleiner Ersatz über React.createElement. Statische Kinder (jsxs)
   * werden dabei ausgebreitet, damit React keine Key-Warnung ausgibt.
   */
  const jsxRuntime = `
const R = window.React;
function make(isStatic) {
  return function (type, props, key) {
    const rest = {};
    let children;
    for (const k in props) {
      if (k === "children") children = props[k];
      else rest[k] = props[k];
    }
    if (key !== undefined) rest.key = key;
    if (children === undefined) return R.createElement(type, rest);
    if (isStatic && Array.isArray(children)) return R.createElement(type, rest, ...children);
    return R.createElement(type, rest, children);
  };
}
const m = window.ReactJSXRuntime || { Fragment: R.Fragment, jsx: make(false), jsxs: make(true) };
export default m;
export const Fragment = m.Fragment;
export const jsx = m.jsx;
export const jsxs = m.jsxs;
export const jsxDEV = m.jsxDEV || m.jsx;
`;

  return {
    name: "wp-externals",
    enforce: "pre",
    resolveId(source) {
      if (source in externals) return "\0wp-external:" + source;
      if (source === "react/jsx-runtime" || source === "react/jsx-dev-runtime") return "\0wp-jsx-runtime";
      return null;
    },
    load(id) {
      if (id === "\0wp-jsx-runtime") return jsxRuntime;
      if (!id.startsWith("\0wp-external:")) return null;
      const pkg = id.slice("\0wp-external:".length);
      const { global, named } = externals[pkg];
      const destructured = named.join(", ");
      return `const m = ${global}; export default m; export const { ${destructured} } = m;`;
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), wpExternals()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  base: "./",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      // Einstieg direkt, ohne index.html: Die Seite rendert PHP
      // (Extension_Settings_Page::render), und dist/ soll nur ausliefern, was
      // WordPress lädt.
      input: path.resolve(__dirname, "src/main.tsx"),
      output: {
        entryFileNames: "silentchat-admin.js",
        chunkFileNames: "silentchat-[name]-[hash].js",
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith(".css")) {
            return "silentchat-admin.css";
          }
          return "assets/[name]-[hash][extname]";
        },
        manualChunks: {
          "vendor-lib": ["react-router", "@tanstack/react-query", "@tanstack/query-core"],
          // Formulare (Einbindung, Sichtbarkeit): eigener Chunk, die Übersicht lädt ihn nicht.
          "vendor-form": ["react-hook-form"],
          "vendor-ui": [
            "@radix-ui/react-dialog", "@radix-ui/react-tooltip", "@radix-ui/react-accordion",
            "@radix-ui/react-switch", "@radix-ui/react-radio-group", "@radix-ui/react-separator",
            "@radix-ui/react-label", "@radix-ui/react-slot",
          ],
          // Chunks dürfen nie aus dem Einstieg importieren (siehe src/main.tsx);
          // sonst legt Rollup Vites Preload-Helfer dorthin.
          "vite-preload": ["\0vite/preload-helper.js"],
        },
      },
    },
    sourcemap: mode === "development",
  },
}));
