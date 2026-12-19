import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Docs } from "./docs/Docs";
import { ThemeProvider } from "./theme";
import { SettingsProvider } from "./settings";
import "./styles/app.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <SettingsProvider>
        <Docs />
      </SettingsProvider>
    </ThemeProvider>
  </StrictMode>,
);
