import { isBrowserPwaRuntime } from "@/utils/runtime";

export function registerServiceWorker(): void {
  if (!isBrowserPwaRuntime() || !("serviceWorker" in navigator)) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.warn("Aurora service worker registration failed.", error);
    });
  });
}
