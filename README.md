# Hearth & Ledger — Household Budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/iqbalbeladaz/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/iqbalbeladaz/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site that actually keeps a household's books: income and
spending for the month, a budget envelope per category, savings goals, recurring
bills, and plain-English insights worked out from the figures — all running
offline from static files, on a desktop and on a phone.

Built for the [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457)
bounty on [make.fun](https://make.fun).

## What it does

- **Dashboard** — November at a glance: income $5,515.00, spending $3,458.19,
  $2,056.81 saved (a 37.3% savings rate), where the money went, and six months
  of income against spending.
- **Transactions** — all 37 entries for the month, with search, category and
  type filters, an add form, and delete. Every total on the site updates the
  moment one is added.
- **Budgets** — ten monthly envelopes ($3,870 planned), each with a progress bar,
  a status (On track / Almost there / Fully used / Over budget), and an editable
  budget, plus a 50 / 30 / 20 check against income.
- **Goals** — four savings goals ($10,470 saved toward $18,300), with
  contributions and a finish-line estimate at the household's real saving pace.
- **Bills** — nine recurring bills ($2,137.69 a month), with mark-paid toggles
  and the amount still to pay before month end.
- **Insights** — savings rate, daily average, a pace warning (November is on
  course to finish about $120 over budget), the biggest category, the 50 / 30 / 20
  split, and three concrete moves for December. Every figure is recomputed from
  the transactions, and the page shows how.

## Run it

```sh
node serve.ts          # serves app/ at http://localhost:8080
```

Or open `app/index.html` directly. No build step, no network requests, no
accounts: figures are stored in the browser's local storage only.

## Layout

```
app/
  index.html   shell, navigation, footer
  style.css    the whole design (system fonts only)
  main.js      hash router, rendering, controls
  views.js     one function per page
  data.js      seed figures, state, and every calculation
  charts.js    hand-rolled SVG donut and trend bars
  format.js    money and date formatting
main.ts        hands the site in (copies app/ + screenshots/, writes dossier.json)
vendor/        make.fun dossier library, unchanged from the kit
screenshots/  real renders of the site running
```

## License

MIT — see [LICENSE](LICENSE).
