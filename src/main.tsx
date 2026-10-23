import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";

import { AppProviders } from "@/app/providers";
import { AppErrorBoundary } from "@/app/error-page";
import { router } from "@/app/router";
import "@/styles/globals.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppErrorBoundary><AppProviders><RouterProvider router={router} /></AppProviders></AppErrorBoundary>
  </React.StrictMode>,
);
