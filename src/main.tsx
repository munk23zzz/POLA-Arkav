import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import { App } from "./app/App";
import { Boundary } from "./app/errors/AppErrorBoundary";
import { AppProviders } from "./app/providers/AppProviders";
import "./shared/styles/index.css";
const isFile = location.protocol === "file:";
const Router = isFile ? HashRouter : BrowserRouter;
// GitHub Pages menyajikan aplikasi di subpath (/POLA-Arkav/); router harus ikut.
const basename = isFile ? undefined : import.meta.env.BASE_URL.replace(/\/$/, "") || "/";
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Boundary>
      <Router basename={basename}>
        <AppProviders>
          <App />
        </AppProviders>
      </Router>
    </Boundary>
  </React.StrictMode>,
);
