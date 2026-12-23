import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./style.css";
import App from "./Niel";
const client = new QueryClient();
createRoot(document.getElementById("app")!).render(
  <BrowserRouter>
    <QueryClientProvider client={client}>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </QueryClientProvider>
  </BrowserRouter>,
);
