import React from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import "./styles.css";

let pwaUpdateAvailable = false;
let showPwaUpdate;

const notifyPwaUpdate = () => {
  pwaUpdateAvailable = true;
  showPwaUpdate?.();
};

const updateSW = import.meta.env.PROD
  ? registerSW({
      onNeedRefresh() {
        notifyPwaUpdate();
      },
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;

        window.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") {
            registration.update();
          }
        });

        window.addEventListener("online", () => {
          registration.update();
        });
      },
    })
  : () => {};

// Remove a previously installed production worker that could serve stale
// HTML while Vite is running locally. This is dev-only and origin-scoped.
if (import.meta.env.DEV && "serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    registrations
      .filter((registration) => registration.scope.startsWith(window.location.origin))
      .forEach((registration) => registration.unregister());
  });
}

createRoot(document.getElementById("root")).render(
  <App
    onPwaUpdateReady={(showUpdate) => {
      showPwaUpdate = showUpdate;
      if (pwaUpdateAvailable) {
        showPwaUpdate();
      }
    }}
    onApplyPwaUpdate={() => updateSW(true)}
  />,
);
