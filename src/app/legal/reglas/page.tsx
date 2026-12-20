import { RULES } from "@/lib/copy";
import { AppWindow } from "@/components/AppWindow";

export default function Page() {
  return (
    <AppWindow>
      <div className="section">
        <h1>Reglas del regalo</h1>
        <ul>{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
      </div>
    </AppWindow>
  );
}
