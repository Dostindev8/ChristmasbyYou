/** Sustituye `{clave}` por su valor. Si falta la variable, deja el marcador visible (se nota en pruebas). */
export function format(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));
}
