# John Designs portfolio

Front end: static, deploy this folder to GitHub Pages (backend/ may be left out).
Why Workers + D1: no server to run, a free tier, and the database sits next to the code.

## API deploy (from backend/)
1. `npx wrangler d1 create john-designs`, then put the id in wrangler.toml
2. `npx wrangler d1 execute john-designs --remote --file=schema.sql`
3. `npx wrangler secret put IP_SALT` (and WEBHOOK_URL if used)
4. `npx wrangler deploy`, then set window.API_BASE in src/config.js
Set ALLOWED_ORIGINS to your site's origin. Errors are `{ "error": { "code" } }`.
Briefs hold personal data: decide how long to keep them and tell visitors.

## Checklist
- [ ] EN / AR (RTL) / FR
- [ ] Night and Light contrast
- [ ] PDF export
- [ ] Tab, Esc and focus return in every popup
- [ ] `curl -i "$API/api/portfolio?lang=ar"`, repeat with If-None-Match: expect 304
- [ ] POST /api/briefs with an allowed Origin: 201; sixth in an hour: 429

## You must supply
assets/og-image.jpg (1200x630), your real site URL in index.html, real photography.

## Data sync rule
Edit only src/data/portfolio.js, src/data/assets.js and src/i18n.js. `node tools/build-data.mjs`
writes backend/generated/ (wrangler runs it on dev and deploy); add `--check` in CI.
Redeploy the Worker after content changes. Keep the AR, FR and CAT lines each on one line.

## Deploy checklist
1. Replace `YOUR-USERNAME` / `YOUR-REPO` in `index.html`, and `YOUR-USERNAME` in `backend/wrangler.toml` (origin only, no path).
2. Add `assets/og-image.jpg` (1200x630).
3. `wrangler d1 create john-designs`, put the id in place of `REPLACE_AFTER_d1_create`, then `wrangler d1 execute john-designs --remote --file=schema.sql`.
4. `wrangler secret put IP_SALT` (long random string; POST fails with 500 without it). `WEBHOOK_URL` is an optional secret.
5. Set `API_BASE` in `src/config.js` (no trailing slash) and add that origin to `connect-src` in `index.html`. The two localhost entries are for local dev and can be removed for production. If you set `PORTFOLIO_AI_ENDPOINT`, add its origin too.
6. `node tools/build-data.mjs && node tools/build-data.mjs --check`

## Smoke test (run in `backend/`)
Create `.dev.vars` (do not commit) with `IP_SALT=dev` and `ALLOWED_ORIGINS=http://localhost:8000`, then:

    wrangler d1 execute john-designs --local --file=schema.sql
    wrangler dev

In a second terminal:

    B=http://127.0.0.1:8787
    post() { curl -s -o /dev/null -w "%{http_code}\n" -X POST $B/api/briefs -H "Origin: $1" -H 'Content-Type: application/json' -d '{"name":"T","email":"t@example.com","summary":"test"}'; }
    for i in 1 2 3 4 5 6; do post http://localhost:8000; done   # 201 x5, then 429
    post https://evil.example                                   # 403
    E=$(curl -sD - -o /dev/null $B/api/portfolio | grep -i '^etag' | cut -d' ' -f2 | tr -d '\r')
    curl -s -o /dev/null -w "%{http_code}\n" -H "If-None-Match: $E" $B/api/portfolio   # 304
