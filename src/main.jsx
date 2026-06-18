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

const updateSW = registerSW({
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
});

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
