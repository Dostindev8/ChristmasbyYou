import type { ReactNode } from "react";
import { AppChrome } from "./AppChrome";

export function AppWindow({ children }: { children: ReactNode; current?: "home" | "news" | "about" | "contact" }) {
  return (
    <div className="stage">
      <div className="window">
        <AppChrome />
        {children}
      </div>
    </div>
  );
}
