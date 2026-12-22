import type { ReactNode } from "react";
import { AppChrome } from "./AppChrome";
import { Garland } from "./Garland";

export function AppWindow({ children }: { children: ReactNode; current?: "home" | "news" | "about" | "contact" }) {
  return (
    <div className="stage">
      <Garland />
      <div className="window">
        <AppChrome />
        {children}
      </div>
    </div>
  );
}
