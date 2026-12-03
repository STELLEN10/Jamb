// Application entry point: mounts the page shell into #root and boots the controller.
import { renderAppShell } from "./pages/shell.js";
import { bootApp } from "./app.js";

const root = document.getElementById("root");
if (root) {
  root.innerHTML = renderAppShell();
}

bootApp();
