/**
 * Read-only client for Bridge's RESO Web API. Errors carry a status code only: never the address asked for,
 * the token, the dataset or anything Bridge sent back.
 */
const BASE = "https://api.bridgedataoutput.com/api/v2/OData";
const PAGE = 200; // Bridge's largest page

export class BridgeError extends Error {}

export const quote = (v) => `'${String(v).replaceAll("'", "''")}'`;
export const anyOf = (field, values) => `(${values.map((v) => `${field} eq ${quote(v)}`).join(" or ")})`;

/** What the licensed dataset really offers: { resource: { type, fields:Set, linked:Set } }. */
export function parseMetadata(xml) {
  const types = {};
  for (const [, attrs, body] of xml.matchAll(/<EntityType\b([^>]*)>([\s\S]*?)<\/EntityType>/g)) {
    const names = (tag) => new Set([...body.matchAll(new RegExp(`<${tag}\\b[^>]*?\\bName="([^"]+)"`, "g"))].map((m) => m[1]));
    types[/\bName="([^"]+)"/.exec(attrs)?.[1]] = { fields: names("Property"), linked: names("NavigationProperty") };
  }
  const sets = {};
  for (const [, attrs] of xml.matchAll(/<EntitySet\b([^>]*)>/g)) {
    const name = /\bName="([^"]+)"/.exec(attrs)?.[1];
    const type = /\bEntityType="([^"]+)"/.exec(attrs)?.[1]?.split(".").pop();
    if (name && types[type]) sets[name] = { type, ...types[type] };
  }
  return sets;
}

/**
 * One client for any RESO Web API that takes a bearer token: Bridge (Miami) by default, or another address
 * when `base` is given. `name` is used in error messages, which never quote the token or the data.
 */
export function createBridge({ token, dataset, base, page = PAGE, name = "Bridge", fetchImpl = fetch, wait = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  if (base ? !token : !token || !dataset) throw new BridgeError(base ? `${name}: the access token is not set` : "BRIDGE_SERVER_TOKEN and BRIDGE_DATA_SET must both be set");
  const home = base ?? BASE;
  const root = base ? base.replace(/\/$/, "") : `${BASE}/${encodeURIComponent(dataset.trim())}`;
  let calls = 0;

  async function get(url, accept) {
    for (let attempt = 1; ; attempt++) {
      let res;
      calls++;
      try {
        res = await fetchImpl(url, { method: "GET", redirect: "error", headers: { Authorization: `Bearer ${token.trim()}`, Accept: accept }, signal: AbortSignal.timeout(30_000) });
      } catch {
        res = { ok: false, status: 0 };
      }
      if (res.ok) return res;
      const retry = res.status === 0 || res.status === 429 || res.status >= 500;
      if (!retry || attempt === 4) throw new BridgeError(res.status ? `${name} answered ${res.status}` : `${name} did not answer`);
      await wait(1000 * 2 ** attempt);
    }
  }

  return {
    calls: () => calls,
    async metadata() {
      return parseMetadata(await (await get(`${root}/$metadata`, "application/xml")).text());
    },
    /** All rows for one question. Stops with an error rather than returning a silently shortened answer. */
    async all(resource, { filter, select, expand, orderby, limit = 10_000 }) {
      const params = new URLSearchParams({ $filter: filter, $select: select.join(","), $top: String(page) });
      if (expand?.length) params.set("$expand", expand.join(","));
      if (orderby) params.set("$orderby", orderby);
      const rows = [];
      let url = `${root}/${resource}?${params}`;
      while (url) {
        const body = await (await get(url, "application/json")).json();
        if (!Array.isArray(body.value)) throw new BridgeError(`${name} sent an answer without a list`);
        rows.push(...body.value);
        if (rows.length > limit) throw new BridgeError(`more than ${limit} rows matched; narrow the question`);
        const next = body["@odata.nextLink"];
        if (next) {
          // The token goes only to the feed's own address, whatever a reply says.
          if (!next.startsWith(`${home}/`)) throw new BridgeError(`${name} pointed to an unexpected address`);
          url = next;
        } else if (body.value.length === page) {
          params.set("$skip", String(rows.length));
          url = `${root}/${resource}?${params}`;
        } else url = null;
      }
      return rows;
    },
  };
}
