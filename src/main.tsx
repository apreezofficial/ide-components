import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Docs } from "./docs/Docs";
import { ThemeProvider } from "./theme";
import "./styles/app.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <Docs />
    </ThemeProvider>
  </StrictMode>,
);
