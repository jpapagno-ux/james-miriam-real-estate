# Papagno Team property database and MLS loader

Postgres schema, loader and tests for PapagnoTeam.com's property database (Neon). This folder has its own
`package.json` and is deployed on its own as the Vercel project `papagno-idx-sync`. The website build never includes it,
and the website does not read from it yet.

No person and no AI agent signs in to the MLS. The loader reads the Miami feed through Bridge with a key that the owner
enters in Vercel. The key is never in this repository, in a log or in a chat.

| Path | What it is |
|---|---|
| `migrations/` | The schema, applied in order. `0012_papagno_local.sql` holds this site's rule. Never edit an applied file; add a new one |
| `lib/bridge.mjs`, `lib/miami.mjs` | Reads the Miami feed (GET only), counts it, and loads the approved batch |
| `lib/normalize.mjs`, `lib/load.mjs` | One RESO listing to Neon's shape from an allow-list of fields; loads a batch and removes listings that left the feed |
| `mapping/reso-to-neon.json` | Which feed fields are stored, and which are never stored |
| `api/`, `vercel.json` | The two scheduled jobs. They have no public address |
| `setup/neon-setup.sql` | Everything above in one paste for Neon. Made by `npm run setup:sql`; never edit it by hand |
| `test/` | 38 tests on a throwaway Postgres with invented listings |

## The load rule

Active and Coming Soon, IDX-cleared listings in zip code 33176, Kendall (33173, 33183, 33186), Pinecrest and
Palmetto Bay: homes and condos for sale, rentals, 2-4 family and land. Commercial property and closed listings are
not loaded. Each listing is marked For Sale or For Rent; for a rental the price is the monthly rent. A home that is
both for sale and for rent is one property with two listings.

The limit starts at 750 and is raised with `ops.set_miami_limit`. When more match, every 33176 listing is kept
first, then the newest elsewhere. Everything loads hidden: a listing appears on the website only after display is
switched on.

## Owner commands (Neon SQL Editor)

```sql
select * from ops.check_setup();                                   -- pass or fail summary, counts only
select * from ops.create_logins('<the Neon host>');                -- the four limited logins, shown once
select ops.start_miami_load('<Bridge agreement name and date>', '<who approves>');
select ops.set_miami_limit(750);                                   -- up to 5000
select ops.stop_miami_load();
select ops.enable_miami_display('<MLS disclaimer wording>');       -- nothing shows before this
select ops.disable_miami_display();
```

## Vercel settings for papagno-idx-sync

`BRIDGE_SERVER_TOKEN`, `BRIDGE_DATA_SET`, `DATABASE_URL_INGEST`. All Production, all Sensitive.

## Jobs

`miami-count` (Mondays 6:00) reports how many homes match and what the limit would keep. `miami-sync` (every 3 hours)
loads the approved batch, and does nothing while loading is off. Both log counts and pass or fail only: never a
listing, a key or a password.

Automatic photo labelling (`lib/photos.mjs`) is included but has no job here. It needs the MLS's permission for this
site and the owner's approval before it is scheduled.

```
npm install
TEST_DATABASE_URL=postgres://postgres@localhost:5432/postgres npm test
```
