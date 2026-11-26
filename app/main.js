// Hearth & Ledger boot: hash routing, rendering, and every control doing
// what it says. State lives in local storage (data.js); this file only moves
// between pages and applies the user's edits.

import { CATEGORIES, INCOME_CATEGORIES, loadState, saveState, resetState, nextId } from './data.js';
import { dashboardView, transactionsView, budgetsView, goalsView, billsView, insightsView } from './views.js';

let state = loadState();
let filter = { q: '', category: 'all', type: 'all' };

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('.site-nav a')];

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [page] = hash.split('?');
  return page || '';
}

function render() {
  const page = route();
  navLinks.forEach((a) => a.classList.toggle('active', a.dataset.route === page));
  switch (page) {
    case 'transactions': app.innerHTML = transactionsView(state, filter); break;
    case 'budgets': app.innerHTML = budgetsView(state); break;
    case 'goals': app.innerHTML = goalsView(state); break;
    case 'bills': app.innerHTML = billsView(state); break;
    case 'insights': app.innerHTML = insightsView(state); break;
    default: app.innerHTML = dashboardView(state);
  }
  wire(page);
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  render();
}

function categoryOptions(list, selected) {
  return list.map((c) => `<option value="${c.id}" ${c.id === selected ? 'selected' : ''}>${c.name}</option>`).join('');
}

function wire(page) {
  if (page === 'transactions') {
    const typeSelect = document.getElementById('add-type');
    const catSelect = document.getElementById('add-category');
    typeSelect?.addEventListener('change', () => {
      const list = typeSelect.value === 'income' ? INCOME_CATEGORIES : CATEGORIES;
      catSelect.innerHTML = categoryOptions(list, list[0].id);
    });

    document.getElementById('add-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const form = new FormData(e.target);
      const amount = Number(form.get('amount'));
      if (!Number.isFinite(amount) || amount <= 0) return;
      state.transactions.push({
        id: nextId(state),
        date: String(form.get('date')),
        description: String(form.get('description')).trim(),
        category: String(form.get('category')),
        amount: Math.round(amount * 100) / 100,
        type: String(form.get('type')),
      });
      rerender();
      document.getElementById('add-note').textContent = 'Added — the totals above already include it.';
    });

    document.getElementById('filter-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const form = new FormData(e.target);
      filter = { q: String(form.get('q') ?? ''), category: String(form.get('category')), type: String(form.get('type')) };
      render();
    });

    app.querySelectorAll('[data-delete]').forEach((btn) => btn.addEventListener('click', () => {
      const id = Number(btn.dataset.delete);
      state.transactions = state.transactions.filter((t) => t.id !== id);
      rerender();
    }));
  }

  if (page === 'budgets') {
    app.querySelectorAll('[data-budget-for]').forEach((input) => input.addEventListener('change', () => {
      const value = Number(input.value);
      if (Number.isFinite(value) && value >= 0) {
        state.budgets[input.dataset.budgetFor] = Math.round(value);
        rerender();
      }
    }));
  }

  if (page === 'goals') {
    app.querySelectorAll('.goal-form').forEach((form) => form.addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = Number(new FormData(form).get('amount'));
      if (!Number.isFinite(amount) || amount <= 0) return;
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      if (goal) goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      rerender();
    }));
  }

  if (page === 'bills') {
    app.querySelectorAll('[data-bill]').forEach((btn) => btn.addEventListener('click', () => {
      const bill = state.bills.find((b) => b.id === btn.dataset.bill);
      if (bill) bill.paid = !bill.paid;
      rerender();
    }));
  }
}

document.getElementById('reset-demo')?.addEventListener('click', () => {
  state = resetState();
  filter = { q: '', category: 'all', type: 'all' };
  rerender();
});

window.addEventListener('hashchange', render);
render();
