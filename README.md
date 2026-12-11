# Michael Katongole — FinTech Portfolio

Personal portfolio with an interactive financial-data globe, projects, experience (including incoming Fidelity Investments), and market watchlists for stocks, Nasdaq indices and commodities.

## Contents

- `index.html` — complete standalone homepage, CSS, client JavaScript, and TradingView market widgets
- `Michael_Katongole_Resume.pdf` — resume file linked from the site
- `netlify/functions/markets.js` — server-side Yahoo Finance quote proxy with in-memory caching and graceful fallback
- `netlify.toml` — functions configuration and `/api/markets` rewrite

## Deploy on Netlify with GitHub

1. Create a **new GitHub repository** (e.g. `fintech-portfolio`) and upload everything in this folder, preserving directory structure. Alternatively, from this folder: `git init && git add . && git commit -m "Initial FinTech portfolio"`, create the remote on GitHub, then `git branch -M main && git remote add origin <YOUR_GITHUB_REPO_URL> && git push -u origin main`.
2. On [Netlify](https://app.netlify.com/), select **Add new project → Import an existing project → GitHub** and authorize Netlify to access that repository.
3. Choose the repository. Site settings: **Base directory:** blank, **Build command:** blank, **Publish directory:** `.` (as configured by `netlify.toml`); **Functions directory:** `netlify/functions`.
4. Deploy. Netlify provides a `*.netlify.app` URL. Visit `/api/markets` on that URL to check the quote function; if Yahoo Finance blocks the function, the TradingView widget on the page remains the fallback.
5. After the first deploy, new pushes to the default branch will trigger redeploys automatically.

## Local development

- Open `index.html` locally to view the site. Embedded TradingView widgets require internet; Yahoo prices require a deployed API.
- For serverless functions locally: `npx netlify-cli dev` (requires Node.js). Visit the local URL Netlify prints.

## Portfolio API

Send a GET request to the portfolio host or the URL printed by `npx netlify-cli dev`.
Responses are JSON and the routes require no API key.

| Route | Example | Response |
| --- | --- | --- |
| Markets | `/api/markets` | Available quotes, source and timestamp maps, and an update timestamp. Individual symbols may be missing. |
| Merchandise trade | `/api/financial?dataset=trade&reporter=842&year=2024` | Annual UN Comtrade flows in USD. Each flow includes origin, destination, direction (`X` for export or `M` for import), and year. Check `limited` for the upstream preview limit. |
| GDP | `/api/financial?dataset=gdp&country=USA&year=2024` | World Bank GDP in current USD. The response gives the actual observation year and returns null for both year and value when no observation is available. |

For trade, provide a numeric UN reporter code from 1 to 999. The default year is 2023.
For GDP, provide a three-letter ISO country code. The default year is 2024.
Both routes accept request years from 2015 through 2025. GDP uses the most recent
available observation in the four-year window ending in the requested year.

Invalid requests return 400 with a usable example. Unsupported methods return
405 with an `Allow: GET` header. If the upstream data is unavailable, the API
returns 503. Error responses are served with `Cache-Control: no-store`.

## Navigation smoke test


Use Node.js 22. Run `npm ci`, then `npx playwright install chromium` and
`npm run test:navigation`. The test serves the site locally and checks all
eight routes, browser history, scroll resets, layout shift, and listener growth.
Set `NAV_RESIZE=1` to include both directions across the mobile breakpoint.
Set `NAV_SCREENSHOTS` to a directory to save route screenshots.

## Market data disclaimer

The Yahoo Finance chart URL is **unofficial** and may fail due to access restrictions or terms. Verify data licensing before public redistribution. Quotes may be delayed and are **not intended for trading decisions**. TradingView embeds are included as a backup, subject to their service availability.

## Before publishing

- Replace the headshot placeholder with an approved image.
- Add verified GitHub, LinkedIn, project-demo and walkthrough URLs.
- Verify education and job timeline text and review the included resume for accuracy and privacy.
- Check the deployed site on mobile and verify live market status after deployment.

## Vercel release workflow

- Production deploys come from the `production` branch only.
- Run `python3 scripts/stamp-assets.py` after changing versioned CSS or JavaScript, then open a PR into `production`.
- Preview the merged commit and compare it with [the fingerprint](docs/LIVE-FINGERPRINT.md) on desktop and at 375px before promotion.
- To roll back, use Vercel Deployments to restore the previous verified deployment and check the live URL again.
- Never promote a deployment from a non-production branch.

## CSS cascade audit

Write new CSS without `!important`. Keep Home globe geometry together in
the Home globe section at the end of `globe.css`.

Run the audit with the existing Playwright Chromium installation:

```powershell
node scripts/capture-css-audit.mjs "$env:TEMP/fintech-before"
node scripts/capture-css-audit.mjs "$env:TEMP/fintech-after"
node scripts/compare-css-audit.mjs "$env:TEMP/fintech-before" "$env:TEMP/fintech-after"
```

Pass `states` as the second capture argument for the role tabs, transcript,
mobile menu and Networking photo carousel. Set `CSS_AUDIT_WIDTHS` to a
comma-separated width list for a focused comparison.

`node scripts/audit-important.mjs FILE BASELINE [STYLE_ID]` tries removals in
batches, bisects failures, and keeps only removals that pass the comparison.
Use the full page and article matrix as the baseline. Set
`CSS_AUDIT_STATES_BASELINE` to the interaction capture directory to check
those states during bisection.

`npm run test:important-budget` checks the per-file limit. After a verified
reduction, run `node scripts/check-important-budget.mjs --update` and review
the budget diff before committing it.

## Light and dark appearance

The MK emblem switches appearance. Light is the first-visit default.
The saved choice applies to every channel and standalone writing.
Keep dark palette rules in `theme-dark.css`.

Run `npm run test:theme` with Playwright Chromium installed. The smoke test
checks both themes, stored choice, second-tab synchronization, article
navigation and control clearance at desktop and phone widths.
