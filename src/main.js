// Application entry point: mounts the modular page shell into #root and boots the controller.
import { renderAppShell } from "./pages/shell.js";
import { bootApp, navigateAppRoute } from "./app.js";

const root = document.getElementById("root");
if (root) {
  root.innerHTML = renderAppShell();
  root.querySelectorAll("[data-route-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      navigateAppRoute(link.getAttribute("data-route-link") || "student");
    });
  });
}

bootApp();
