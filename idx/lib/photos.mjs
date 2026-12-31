/**
 * IH-IDX-01E: sorts MLS photographs by what they show, and picks the strongest cover photo.
 *
 * Approved by James Papagno on 28 Dec 2026 on the strength of Miami REALTORS' written OK for
 * automated room-type labelling. Each photo is looked at once through Vercel AI Gateway, from the
 * MLS's own link; nothing is copied or kept but the label. Only the label and the cover choice are
 * stored (core.listing_media.category / is_hero). Logs carry counts only.
 */
export const CATEGORIES = ["Exterior", "Aerial", "Interior", "Kitchen", "Primary suite", "Bath", "Waterfront", "Pool", "Lifestyle", "Floorplans"];
const MODEL = "anthropic/claude-haiku-5.5";
const GATEWAY = "https://ai-gateway.vercel.sh/v1/chat/completions";
const PER_HOME = 30; // photos looked at per home; any beyond keep the general "Photos" label
const PROMPT = `You label real estate listing photographs for a luxury website gallery.
For each numbered photo, choose exactly one category from: ${CATEGORIES.join(", ")}.
Use "Aerial" for drone or overhead shots, "Waterfront" for docks, boats, sea walls or water views,
"Lifestyle" for community amenities, beaches, clubs or neighbourhood scenes, "Floorplans" for plans or surveys.
Then choose the single best cover photo: a striking exterior, aerial or waterfront view of the home itself
(never a floor plan, a bathroom or a close-up detail).
Finally rate the set as a whole for a luxury website, 1 (poor) to 5 (magazine quality), and list any issues
from: watermark, low-resolution, dark, few-photos, no-exterior, cluttered, text-overlay.
Answer with JSON only: {"photos":[{"i":0,"c":"Exterior"},...],"cover":0,"quality":4,"issues":["watermark"]}`;
const ISSUES = ["watermark", "low-resolution", "dark", "few-photos", "no-exterior", "cluttered", "text-overlay"];

/** Reads the model's answer. Anything unexpected becomes "Photos"; a bad cover is ignored. */
export function parseAnswer(text, count) {
  const json = JSON.parse(String(text).replace(/^[^{]*/, "").replace(/[^}]*$/, ""));
  const labels = Array.from({ length: count }, () => "Photos");
  for (const p of json.photos ?? []) {
    const i = Number(p.i);
    if (Number.isInteger(i) && i >= 0 && i < count && CATEGORIES.includes(p.c)) labels[i] = p.c;
  }
  const cover = Number(json.cover);
  const q = Number(json.quality);
  return {
    labels,
    cover: Number.isInteger(cover) && cover >= 0 && cover < count && labels[cover] !== "Floorplans" ? cover : null,
    quality: Number.isInteger(q) && q >= 1 && q <= 5 ? q : null,
    issues: [...new Set([json.issues ?? []].flat().map(String).filter((x) => ISSUES.includes(x)))],
  };
}

async function ask(urls, { fetchImpl, token, model }) {
  const res = await fetchImpl(GATEWAY, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({
      model,
      max_tokens: 1200,
      temperature: 0,
      messages: [{
        role: "user",
        content: [
          { type: "text", text: PROMPT },
          ...urls.flatMap((u, i) => [{ type: "text", text: `Photo ${i}:` }, { type: "image_url", image_url: { url: u, detail: "low" } }]),
        ],
      }],
    }),
  });
  if (!res.ok) throw new Error(`AI Gateway answered ${res.status}`);
  const body = await res.json();
  return body.choices?.[0]?.message?.content ?? "";
}

/** Labels the photos of up to `limit` homes that still have unlabelled photos, highest price first. */
export async function sortPhotos(db, { fetchImpl = fetch, token, model = MODEL, limit = 60, concurrency = 6, source = "MIAMI" } = {}) {
  if (!token) throw new Error("no AI Gateway credential (VERCEL_OIDC_TOKEN or AI_GATEWAY_API_KEY)");
  const homes = (await db.query(
    `select l.listing_pk from core.listing l
     where l.source_code = $1 and l.removed_at is null
       and (l.photo_score is null or exists (select 1 from core.listing_media m where m.listing_pk = l.listing_pk and m.category is null and m.url is not null))
       and exists (select 1 from core.listing_media m where m.listing_pk = l.listing_pk and m.url is not null)
     order by l.list_price desc nulls last limit $2`, [source, limit])).rows.map((r) => r.listing_pk);
  const stats = { homes: 0, photos: 0, covers: 0, scored: 0, failed: 0 };
  const queue = [...homes];
  async function worker() {
    while (queue.length) {
      const pk = queue.shift();
      const media = (await db.query(
        "select media_pk, url from core.listing_media where listing_pk = $1 and url is not null order by sort_order, media_pk", [pk])).rows;
      const look = media.slice(0, PER_HOME);
      try {
        const { labels, cover, quality, issues } = parseAnswer(await ask(look.map((m) => m.url), { fetchImpl, token, model }), look.length);
        const all = media.map((m, i) => ({ pk: m.media_pk, c: labels[i] ?? "Photos" }));
        await db.query(
          `update core.listing_media m set category = v.c
           from unnest($1::bigint[], $2::text[]) as v(pk, c) where m.media_pk = v.pk`,
          [all.map((x) => x.pk), all.map((x) => x.c)]);
        if (cover !== null) {
          await db.query("update core.listing_media set is_hero = (media_pk = $2) where listing_pk = $1", [pk, look[cover].media_pk]);
          stats.covers += 1;
        }
        if (quality !== null) {
          await db.query("update core.listing set photo_score = $2, photo_issues = $3 where listing_pk = $1", [pk, quality, issues]);
          stats.scored += 1;
        }
        stats.homes += 1;
        stats.photos += all.length;
      } catch {
        stats.failed += 1; // left unlabelled, so the next run tries again
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, homes.length) }, worker));
  const remaining = Number((await db.query(
    `select count(distinct l.listing_pk) n from core.listing l join core.listing_media m using (listing_pk)
     where l.source_code = $1 and l.removed_at is null and m.url is not null and (m.category is null or l.photo_score is null)`, [source])).rows[0].n);
  return { kind: "photos", passed: stats.failed === 0, ...stats, remaining };
}
