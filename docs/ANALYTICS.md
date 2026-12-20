# Public AI PT website analytics

Cloudflare Web Analytics is installed manually on the landing page and the ChatGPT and Claude HTML guides. It tracks the hostname simonedoro.github.io; only pages containing this project's beacon are instrumented. The public beacon token is designed for browser source and is not an administrative API credential.

The analytics dashboard is in the owner's Cloudflare account under Observability → Analytics → Web Analytics → simonedoro.github.io. Filter paths to /ai-pt-starter/ when other sites on the same hostname are later instrumented.

Use Visits for browsing visits (not an exact count of individual people) and Page views for pages loaded. Check the selected date range. Site, path, referrer, country and browser breakdowns may be available. Browser blocking and test visits affect totals. These measurements start when the beacon is installed; they do not backfill.

Do not add custom events containing setup-form answers, health details or private app progress. Private workout-app analytics is outside this change. The generic app starter does not include this project-specific beacon. See analytics-privacy.html for the public notice.
