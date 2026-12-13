"use client";

import { useMemo, useState } from "react";
import {
  exampleValues,
  toolBySlug,
  type Field,
  type Format,
  type Unit,
} from "@/lib/calculators/definitions";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const currencyCents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function formatValue(value: number | null, format: Format): string {
  if (value === null || !Number.isFinite(value)) return "Not available";
  switch (format) {
    case "currency":
      return Math.abs(value) < 1000 ? currencyCents.format(value) : currency.format(value);
    case "percent":
      return `${value.toFixed(2)}%`;
    case "ratio":
      return `${value.toFixed(2)} to 1`;
    case "multiple":
      return `${value.toFixed(1)}×`;
  }
}

const affix: Record<Unit, { before?: string; after?: string }> = {
  currency: { before: "$" },
  percent: { after: "%" },
  years: { after: "years" },
  perHundred: { before: "$", after: "per $100" },
};

function parse(text: string): number {
  const n = Number(text.replace(/[^0-9.\-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export function Calculator({ slug }: { slug: string }) {
  const tool = toolBySlug(slug);
  const initial = useMemo(
    () => (tool ? Object.fromEntries(Object.entries(exampleValues(tool)).map(([k, n]) => [k, String(n)])) : {}),
    [tool],
  );
  const [text, setText] = useState<Record<string, string>>(initial);

  if (!tool) return null;

  const values = Object.fromEntries(Object.entries(text).map(([k, s]) => [k, parse(s)]));
  const result = tool.compute(values);

  const groups: { name: string; fields: Field[] }[] = [];
  for (const f of tool.fields) {
    const g = groups.find((x) => x.name === f.group);
    if (g) g.fields.push(f);
    else groups.push({ name: f.group, fields: [f] });
  }

  return (
    <div className="calc">
      <form onSubmit={(e) => e.preventDefault()} aria-label={`${tool.title} inputs`}>
        {groups.map((g) => (
          <fieldset key={g.name}>
            <legend>{g.name}</legend>
            {g.fields.map((f) => {
              const id = `${slug}-${f.key}`;
              const a = affix[f.unit];
              return (
                <div className="field" key={f.key}>
                  <label htmlFor={id}>{f.label}</label>
                  <div className="control">
                    {a.before ? (
                      <span className="affix" aria-hidden="true">
                        {a.before}
                      </span>
                    ) : null}
                    <input
                      id={id}
                      name={f.key}
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={text[f.key] ?? ""}
                      aria-describedby={f.help ? `${id}-help` : undefined}
                      onChange={(e) => setText((t) => ({ ...t, [f.key]: e.target.value }))}
                    />
                    {a.after ? (
                      <span className="affix" aria-hidden="true">
                        {a.after}
                      </span>
                    ) : null}
                  </div>
                  {f.help ? (
                    <p className="help" id={`${id}-help`}>
                      {f.help}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </fieldset>
        ))}
      </form>

      <section className="result on-dark" aria-live="polite" aria-label="Result">
        <h2>{result.headline.label}</h2>
        <p className="headline">{formatValue(result.headline.value, result.headline.format)}</p>
        <table>
          <tbody>
            {result.rows.map((r) => (
              <tr key={r.label} className={r.strong ? "strong" : undefined}>
                <th scope="row">{r.label}</th>
                <td>{formatValue(r.value, r.format)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <button type="button" className="button reset" onClick={() => setText(initial)}>
          Reset to example figures
        </button>
      </section>
    </div>
  );
}
