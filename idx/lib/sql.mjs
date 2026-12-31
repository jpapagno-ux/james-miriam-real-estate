/** One value written safely into SQL text. Only for files we generate; live queries use parameters. */
export function literal(v) {
  if (v === null || v === undefined) return "null";
  if (typeof v === "boolean" || typeof v === "number") return String(v);
  if (Array.isArray(v)) return v.length ? `array[${v.map(literal).join(",")}]` : "'{}'";
  return `'${String(v).replaceAll("'", "''")}'`;
}
