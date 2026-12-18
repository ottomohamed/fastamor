import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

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

const root = document.getElementById("root")!;
// Flight route pages are fully server-rendered static pages: keep their HTML.
if (!root.dataset.static) {
  // App removes the loader (data-ssr) after its first commit; see App.tsx.
  createRoot(root).render(<App />);
}
