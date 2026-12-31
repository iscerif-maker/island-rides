import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import "./i18n";
import "./index.css";
import { router } from "./router";
// Loaded here so it hears the browser's install offer, which can come before any screen is drawn.
import "./utils/installPrompt";
import { watchAccount } from "./managers/accountManager";

watchAccount();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
