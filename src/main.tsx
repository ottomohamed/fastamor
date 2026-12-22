import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { initPartnerLinks } from "./lib/partner-click";

// A tab opened before a new release asks for files that no longer exist, which
// leaves a blank screen. Reload once to get the current release.
window.addEventListener("vite:preloadError", (event) => {
  try {
    const last = Number(sessionStorage.getItem("fastamor-reload") || 0);
    if (Date.now() - last < 60_000) return;
    sessionStorage.setItem("fastamor-reload", String(Date.now()));
  } catch {
    return;
  }
  event.preventDefault();
  window.location.reload();
});

initPartnerLinks();

const root = document.getElementById("root")!;
// The /go/ page only checks the visitor and sends them on (see partner-click.ts).
if (location.pathname.startsWith("/go/")) root.dataset.static = "1";
// Flight route pages are fully server-rendered static pages: keep their HTML.
if (!root.dataset.static) {
  // App removes the loader (data-ssr) after its first commit; see App.tsx.
  createRoot(root).render(<App />);
}
