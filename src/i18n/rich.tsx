import { Fragment, type ReactNode } from "react";

/** Como `format()`, pero los marcadores se reemplazan por nodos React (negritas, enlaces, iconos). */
export function rich(template: string, parts: Record<string, ReactNode>): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\{(\w+)\}/g;
  let last = 0;
  let n = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(template)) !== null) {
    if (m.index > last) out.push(template.slice(last, m.index));
    const key = m[1] ?? "";
    out.push(<Fragment key={n++}>{key in parts ? parts[key] : m[0]}</Fragment>);
    last = m.index + m[0].length;
  }
  if (last < template.length) out.push(template.slice(last));
  return out;
}
