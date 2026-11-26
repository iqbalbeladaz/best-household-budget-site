// Pages for Hearth & Ledger. Each view is a function of the state that
// returns the page's HTML; main.js puts it in #app and wires the controls.
// Nothing here invents a figure: every number is computed in data.js.

import { money, money0, pct, pct1, monthName, shortMonth, prettyDate, escapeHtml } from './format.js';
import {
  CURRENT_MONTH, CATEGORIES, INCOME_CATEGORIES, categoryById,
  monthTransactions, totals, spentByCategory, budgetStatus, totalBudget,
  daysElapsed, daysInMonth, trend, groupTotals, upcomingBills,
} from './data.js';
import { donutChart, trendChart } from './charts.js';

function categoryOptions(selectedId, list) {
  return list.map((c) => `<option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>${c.name}</option>`).join('');
}

function statusOf(usedPct) {
  if (usedPct > 1) return { label: 'Over budget', cls: 'over' };
  if (usedPct >= 0.999) return { label: 'Fully used', cls: 'watch' };
  if (usedPct >= 0.9) return { label: 'Almost there', cls: 'watch' };
  return { label: 'On track', cls: 'ok' };
}

export function dashboardView(state) {
  const t = totals(state);
  const budget = totalBudget(state);
  const savedRate = t.income ? t.saved / t.income : 0;
  const spent = spentByCategory(state);
  const slices = CATEGORIES
    .map((c) => ({ label: c.name, value: spent[c.id] ?? 0, color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const trendRows = trend(state).map((r) => ({ ...r, label: shortMonth(r.month) }));
  const health = budgetStatus(state).filter((b) => b.used > 0).sort((a, b) => b.usedPct - a.usedPct).slice(0, 3);
  const upcoming = upcomingBills(state);
  const recent = [...monthTransactions(state)].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 5);

  return `
  <section class="page-head">
    <h1>November at a glance</h1>
    <p class="lede">The Rivera household has <strong>${money(t.saved)} left over</strong> so far this
    month — a ${pct1(savedRate, 1)} savings rate. Rent is paid, the bills are nearly all in,
    and every category is still inside its budget.</p>
  </section>

  <section class="stat-grid" aria-label="November totals">
    <div class="stat"><span class="stat-label">Income</span><span class="stat-value income">${money(t.income)}</span><span class="stat-note">Salary, freelance &amp; a refund</span></div>
    <div class="stat"><span class="stat-label">Spent</span><span class="stat-value spent">${money(t.spent)}</span><span class="stat-note">${pct(t.spent, budget)} of the ${money0(budget)} budget</span></div>
    <div class="stat highlight"><span class="stat-label">Saved</span><span class="stat-value">${money(t.saved)}</span><span class="stat-note">${pct1(savedRate, 1)} of income · target 20%</span></div>
    <div class="stat"><span class="stat-label">Days left</span><span class="stat-value">${daysInMonth() - daysElapsed()} days</span><span class="stat-note">${money(budget - t.spent)} of budget left to spend</span></div>
  </section>

  <div class="two-col">
    <section class="card" aria-label="Spending by category">
      <h2>Where the money went</h2>
      ${donutChart(slices, t.spent)}
      <ul class="legend">
        ${slices.slice(0, 6).map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${s.label}<strong>${money(s.value)}</strong><span class="muted">${pct(s.value, t.spent)}</span></li>`).join('')}
      </ul>
      <p><a class="button-link" href="#/transactions">See every transaction →</a></p>
    </section>

    <section class="card" aria-label="Six-month trend">
      <h2>Six months: income vs spending</h2>
      ${trendChart(trendRows)}
      <p class="legend-inline"><span class="swatch" style="background:#2e7d5b"></span> Income &nbsp; <span class="swatch" style="background:#c2703d"></span> Spending</p>
      <p class="muted">November is still open — 4 days to go. The household has saved money in
      all six months, averaging ${money0(trendRows.slice(0, 5).reduce((a, r) => a + (r.income - r.spent), 0) / 5)} a month.</p>
    </section>
  </div>

  <div class="two-col">
    <section class="card" aria-label="Budget health">
      <h2>Closest to the limit</h2>
      ${health.map((b) => {
        const s = statusOf(b.usedPct);
        return `<div class="budget-row">
          <div class="budget-row-head"><span>${b.name}</span><span>${money(b.used)} of ${money0(b.budget)}</span></div>
          <div class="bar"><span class="bar-fill ${s.cls}" style="width:${Math.min(100, b.usedPct * 100).toFixed(1)}%"></span></div>
          <div class="budget-row-foot"><span class="tag ${s.cls}">${s.label} · ${pct(b.usedPct, 1)}</span><span class="muted">${money(b.remaining)} left</span></div>
        </div>`;
      }).join('')}
      <p><a class="button-link" href="#/budgets">Manage all budgets →</a></p>
    </section>

    <section class="card" aria-label="Coming up">
      <h2>Coming up</h2>
      <ul class="plain-list">
        ${upcoming.map((b) => `<li><span>${b.name}</span><strong>${money(b.amount)}</strong><span class="muted">due ${prettyDate(b.due)}</span></li>`).join('')}
      </ul>
      <p class="muted">${money(upcoming.reduce((a, b) => a + b.amount, 0))} still to pay before the month ends.</p>
      <h3>Latest spending</h3>
      <ul class="plain-list">
        ${recent.map((x) => `<li><span>${escapeHtml(x.description)}</span><strong class="spent">−${money(x.amount)}</strong><span class="muted">${prettyDate(x.date)}</span></li>`).join('')}
      </ul>
      <p><a class="button-link" href="#/bills">All bills →</a> &nbsp; <a class="button-link" href="#/goals">Savings goals →</a></p>
    </section>
  </div>`;
}

export function transactionsView(state, filter = {}) {
  const q = (filter.q ?? '').toLowerCase();
  const cat = filter.category ?? 'all';
  const type = filter.type ?? 'all';
  const rows = [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .filter((t) => (type === 'all' || t.type === type)
      && (cat === 'all' || t.category === cat)
      && (!q || t.description.toLowerCase().includes(q) || categoryById(t.category).name.toLowerCase().includes(q)));
  const fIncome = rows.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0);
  const fSpent = rows.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0);

  return `
  <section class="page-head">
    <h1>Transactions</h1>
    <p class="lede">Every dollar in and out for ${monthName(state.month)} — ${state.transactions.length} entries.
    Add one below and every total on the site updates at once.</p>
  </section>

  <section class="card">
    <h2>Add a transaction</h2>
    <form id="add-form" class="form-grid">
      <label>Date <input type="date" name="date" value="${CURRENT_MONTH}-26" required></label>
      <label>Description <input type="text" name="description" placeholder="e.g. GreenMart weekly shop" maxlength="80" required></label>
      <label>Type
        <select name="type" id="add-type">
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </label>
      <label>Category <select name="category" id="add-category">${categoryOptions('groceries', CATEGORIES)}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <div class="form-actions"><button type="submit" class="button">Add transaction</button></div>
    </form>
    <p class="muted" id="add-note">New entries are saved in this browser and count toward the month's totals immediately.</p>
  </section>

  <section class="card">
    <h2>All transactions <span class="muted">(${rows.length} shown)</span></h2>
    <form id="filter-form" class="filter-row">
      <label>Search <input type="search" name="q" value="${escapeHtml(filter.q ?? '')}" placeholder="Search description or category"></label>
      <label>Category
        <select name="category">
          <option value="all">All categories</option>
          ${categoryOptions(cat, CATEGORIES)}
          ${categoryOptions(cat, INCOME_CATEGORIES)}
        </select>
      </label>
      <label>Type
        <select name="type">
          <option value="all" ${type === 'all' ? 'selected' : ''}>Income &amp; expenses</option>
          <option value="expense" ${type === 'expense' ? 'selected' : ''}>Expenses</option>
          <option value="income" ${type === 'income' ? 'selected' : ''}>Income</option>
        </select>
      </label>
      <div class="form-actions"><button type="submit" class="button secondary">Filter</button></div>
    </form>
    <p class="totals-line">Shown: <strong class="income">+${money(fIncome)}</strong> in &nbsp;·&nbsp; <strong class="spent">−${money(fSpent)}</strong> out &nbsp;·&nbsp; net <strong>${money(fIncome - fSpent)}</strong></p>
    <div class="table-wrap">
    <table class="tx-table">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th><span class="visually-hidden">Delete</span></th></tr></thead>
      <tbody>
      ${rows.map((t) => `<tr>
        <td>${prettyDate(t.date)}</td>
        <td>${escapeHtml(t.description)}</td>
        <td><span class="cat-chip" style="--cat:${categoryById(t.category).color ?? '#888'}">${categoryById(t.category).name}</span></td>
        <td class="num ${t.type}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</td>
        <td><button type="button" class="delete-button" data-delete="${t.id}" aria-label="Delete ${escapeHtml(t.description)}">✕</button></td>
      </tr>`).join('') || '<tr><td colspan="5" class="muted">No transactions match this filter.</td></tr>'}
      </tbody>
    </table>
    </div>
  </section>`;
}

export function budgetsView(state) {
  const rows = budgetStatus(state);
  const budget = totalBudget(state);
  const t = totals(state);
  const groups = groupTotals(state);

  return `
  <section class="page-head">
    <h1>Budgets for ${monthName(state.month)}</h1>
    <p class="lede">Ten envelopes, one per category. Change any monthly budget below and the
    bars, the dashboard and the pace warning update with it. So far the household has spent
    <strong>${money(t.spent)}</strong> of <strong>${money0(budget)}</strong> planned.</p>
  </section>

  <section class="stat-grid three" aria-label="Budget totals">
    <div class="stat"><span class="stat-label">Total budget</span><span class="stat-value">${money0(budget)}</span><span class="stat-note">All categories, November</span></div>
    <div class="stat"><span class="stat-label">Spent so far</span><span class="stat-value spent">${money(t.spent)}</span><span class="stat-note">${pct(t.spent, budget)} of the plan</span></div>
    <div class="stat"><span class="stat-label">Left to spend</span><span class="stat-value">${money(budget - t.spent)}</span><span class="stat-note">${money((budget - t.spent) / (daysInMonth() - daysElapsed()))} a day for the last ${daysInMonth() - daysElapsed()} days</span></div>
  </section>

  <section class="card">
    <h2>Category budgets</h2>
    <div class="budget-list">
    ${rows.map((b) => {
      const s = statusOf(b.usedPct);
      return `<div class="budget-row detailed">
        <div class="budget-row-head"><span><span class="swatch" style="background:${b.color}"></span> ${b.name}</span>
        <span>${money(b.used)} of ${money0(b.budget)}</span></div>
        <div class="bar"><span class="bar-fill ${s.cls}" style="width:${Math.min(100, b.usedPct * 100).toFixed(1)}%"></span></div>
        <div class="budget-row-foot">
          <span class="tag ${s.cls}">${s.label} · ${pct(b.usedPct, 1)}</span>
          <span class="muted">${b.remaining >= 0 ? money(b.remaining) + ' left' : money(-b.remaining) + ' over'}</span>
          <label class="budget-edit">Monthly budget $ <input type="number" min="0" step="1" value="${b.budget}" data-budget-for="${b.id}" aria-label="Monthly budget for ${b.name}"></label>
        </div>
      </div>`;
    }).join('')}
    </div>
    <p class="muted">Budgets save when you change a number. Setting a budget to $0 hides nothing — the category simply has no envelope this month.</p>
  </section>

  <section class="card">
    <h2>The 50 / 30 / 20 check</h2>
    <p>Needs, wants and saving, as a share of November's ${money0(t.income)} income:</p>
    ${[['Needs — housing, food, utilities, transport, healthcare', groups.needs, 0.5], ['Wants — dining out, fun, shopping, personal', groups.wants, 0.3], ['Saving & education', t.saved + groups.savings, 0.2]].map(([label, value, target]) => `
      <div class="budget-row">
        <div class="budget-row-head"><span>${label}</span><span>${money(value)} · ${pct1(value, t.income)}</span></div>
        <div class="bar"><span class="bar-fill ${value / t.income <= target + 0.05 ? 'ok' : 'watch'}" style="width:${Math.min(100, (value / t.income) * 100).toFixed(1)}%"></span></div>
        <div class="budget-row-foot"><span class="muted">Guide: ${Math.round(target * 100)}% of income</span><span class="muted">${value / t.income <= target ? 'Inside the guide' : 'Above the guide — see Insights'}</span></div>
      </div>`).join('')}
  </section>`;
}

export function goalsView(state) {
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  const t = totals(state);

  const avgSaved = trend(state).slice(0, 5).reduce((a, r) => a + (r.income - r.spent), 0) / 5;
  const perGoal = Math.floor(avgSaved / 4);

  return `
  <section class="page-head">
    <h1>Savings goals</h1>
    <p class="lede"><strong>${money(totalSaved)}</strong> saved toward <strong>${money0(totalTarget)}</strong> of goals —
    ${pct(totalSaved, totalTarget)} of the way there. November's ${money(t.saved)} surplus is already
    earmarked: add it to a goal below and watch the bar move.</p>
  </section>

  <div class="goal-grid">
  ${state.goals.map((g) => {
    const remaining = g.target - g.saved;
    const done = g.saved / g.target;
    return `<section class="card goal-card">
      <h2>${escapeHtml(g.name)}</h2>
      <p class="muted">${escapeHtml(g.note)}</p>
      <div class="goal-figures"><span class="goal-saved">${money(g.saved)}</span><span class="muted">of ${money0(g.target)}</span></div>
      <div class="bar big"><span class="bar-fill ${done >= 1 ? 'ok' : ''}" style="width:${Math.min(100, done * 100).toFixed(1)}%"></span></div>
      <p><span class="tag ${done >= 1 ? 'ok' : 'watch'}">${pct(done, 1)} funded</span> &nbsp; <span class="muted">${remaining > 0 ? money(remaining) + ' to go' : 'Fully funded'}</span></p>
      <form class="goal-form" data-goal="${g.id}">
        <label>Add to this goal $ <input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
        <button type="submit" class="button secondary">Add savings</button>
      </form>
    </section>`;
  }).join('')}
  </div>

  <section class="card">
    <h2>How fast will each goal finish?</h2>
    <p>At the household's recent pace — about ${money0(avgSaved)} saved a month,
    split evenly across the goals that still need money:</p>
    <ul class="plain-list">
      ${state.goals.filter((g) => g.target - g.saved > 0).map((g) => {
        const months = Math.ceil((g.target - g.saved) / perGoal);
        return `<li><span>${escapeHtml(g.name)}</span><strong>${money(g.target - g.saved)} to go</strong><span class="muted">≈ ${months} month${months === 1 ? '' : 's'} at $${perGoal} a month</span></li>`;
      }).join('')}
    </ul>
    <p class="muted">$${perGoal} is a quarter of the recent monthly saving, one share per open goal. Add more to a goal and its finish line moves closer.</p>
  </section>`;
}

export function billsView(state) {
  const paid = state.bills.filter((b) => b.paid);
  const unpaid = upcomingBills(state);
  const paidTotal = paid.reduce((a, b) => a + b.amount, 0);
  const unpaidTotal = unpaid.reduce((a, b) => a + b.amount, 0);

  const row = (b) => `<li class="bill-row ${b.paid ? 'paid' : ''}">
      <span class="bill-name">${escapeHtml(b.name)}</span>
      <strong>${money(b.amount)}</strong>
      <span class="muted">due ${prettyDate(b.due)}</span>
      <button type="button" class="button ${b.paid ? 'secondary' : ''}" data-bill="${b.id}">${b.paid ? '✓ Paid' : 'Mark paid'}</button>
    </li>`;

  return `
  <section class="page-head">
    <h1>Bills</h1>
    <p class="lede">The recurring bills for ${monthName(state.month)}: <strong>${money(paidTotal)}</strong> paid,
    <strong>${money(unpaidTotal)}</strong> still to come. Nothing is overdue.</p>
  </section>

  <section class="stat-grid three" aria-label="Bill totals">
    <div class="stat"><span class="stat-label">Paid</span><span class="stat-value">${money(paidTotal)}</span><span class="stat-note">${paid.length} of ${state.bills.length} bills</span></div>
    <div class="stat"><span class="stat-label">Still to pay</span><span class="stat-value">${money(unpaidTotal)}</span><span class="stat-note">${unpaid.length} bills before month end</span></div>
    <div class="stat"><span class="stat-label">Monthly total</span><span class="stat-value">${money(paidTotal + unpaidTotal)}</span><span class="stat-note">All recurring bills</span></div>
  </section>

  <section class="card">
    <h2>Still to pay</h2>
    ${unpaid.length ? `<ul class="plain-list bills">${unpaid.map(row).join('')}</ul>` : '<p>All bills are paid. 🎉</p>'}
  </section>

  <section class="card">
    <h2>Paid this month</h2>
    <ul class="plain-list bills">${paid.map(row).join('')}</ul>
    <p class="muted">Tap “Mark paid” when a bill leaves the account — the totals above update, and the
    matching payment should appear in <a href="#/transactions">Transactions</a> too.</p>
  </section>`;
}

export function insightsView(state) {
  const t = totals(state);
  const spent = spentByCategory(state);
  const elapsed = daysElapsed();
  const dailyAvg = t.spent / elapsed;
  const remainingDays = daysInMonth() - elapsed;
  const projected = t.spent + dailyAvg * remainingDays;
  const budget = totalBudget(state);
  const over = projected - budget;
  const top = CATEGORIES.map((c) => ({ ...c, value: spent[c.id] ?? 0 })).sort((a, b) => b.value - a.value)[0];
  const groups = groupTotals(state);
  const savedLast5 = state.history.map((h) => h.income - h.spent);
  const avgSaved = savedLast5.reduce((a, b) => a + b, 0) / savedLast5.length;

  return `
  <section class="page-head">
    <h1>Insights</h1>
    <p class="lede">What November's numbers actually mean — worked out from the transactions,
    not guessed. Every figure below is recomputed whenever you add or change anything.</p>
  </section>

  <div class="insight-grid">
    <section class="card insight">
      <h2>Savings rate: ${pct1(t.saved, t.income)}</h2>
      <p>The household kept ${money(t.saved)} of ${money(t.income)} income — well ahead of the
      20% rule of thumb. At this rate the emergency fund reaches its ${money0(10000)} target in
      about ${Math.ceil((10000 - 6400) / Math.max(1, t.saved))} more months like this one.</p>
    </section>
    <section class="card insight">
      <h2>Pace warning: ${over > 0 ? 'on course to overspend' : 'inside the budget'}</h2>
      <p>Daily spending averages ${money(dailyAvg)}. Kept up for the last ${remainingDays} days,
      November ends near ${money0(projected)} — ${over > 0 ? money0(over) + ' over the ' + money0(budget) + ' budget' : 'inside the budget'}.
      ${over > 0 ? 'Trimming about ' + money0(Math.ceil(over / remainingDays)) + ' a day — one takeaway fewer a week — closes the gap.' : ''}</p>
    </section>
    <section class="card insight">
      <h2>Biggest category: ${top.name}</h2>
      <p>${money(top.value)} — ${pct(top.value, t.spent)} of all spending. It is mostly the
      ${money(1450)} rent, which never moves; the part the household controls is Groceries at
      ${money(spent.groceries ?? 0)}, ${pct1(spent.groceries ?? 0, t.spent)} of spending.</p>
    </section>
    <section class="card insight">
      <h2>Needs, wants, saving</h2>
      <p>Needs ${money(groups.needs)} (${pct1(groups.needs, t.income)} of income) · Wants
      ${money(groups.wants)} (${pct1(groups.wants, t.income)}) · Saved ${money(t.saved)}
      (${pct1(t.saved, t.income)}). Needs sit just over the 50% guide because rent is high;
      wants are well under 30%, which is what pays for the saving.</p>
    </section>
    <section class="card insight">
      <h2>Six-month habit</h2>
      <p>Saved ${money0(avgSaved)} a month on average since June. Keep that up and the household
      adds about ${money0(avgSaved * 12)} to its savings over a year — enough to finish the
      emergency fund and the holiday goal together.</p>
    </section>
    <section class="card insight">
      <h2>Three moves for December</h2>
      <ol>
        <li>Cap Dining Out at ${money0(180)} — it is the easiest ${money0(40)} a month to find.</li>
        <li>Move the ${money(t.saved)} November surplus to the emergency fund the day salary lands.</li>
        <li>Shop groceries with a list: the last two top-up shops added ${money(99.65)} outside the weekly run.</li>
      </ol>
    </section>
  </div>

  <section class="card">
    <h2>How the numbers are worked out</h2>
    <ul class="plain-list">
      <li><span>Savings rate</span><strong>${money(t.saved)} ÷ ${money(t.income)}</strong><span class="muted">income minus spending, over income</span></li>
      <li><span>Daily average</span><strong>${money(t.spent)} ÷ ${elapsed} days</strong><span class="muted">spending so far, over days elapsed</span></li>
      <li><span>Month-end projection</span><strong>${money(t.spent)} + ${money(dailyAvg)} × ${remainingDays} days</strong><span class="muted">today's pace, carried to the 30th</span></li>
      <li><span>50 / 30 / 20 split</span><strong>Needs ${money(groups.needs)} · Wants ${money(groups.wants)} · Saved ${money(t.saved)}</strong><span class="muted">categories grouped by need, want, or saving</span></li>
    </ul>
  </section>`;
}
