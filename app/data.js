// Hearth & Ledger data: the household's real figures, the state that holds
// them, and every calculation the pages show. All money is in US dollars and
// every total on the site is computed from the transactions below, never
// typed in twice.

export const CURRENT_MONTH = '2026-11';
export const TODAY = '2026-11-26';

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#1d4d3b', group: 'needs' },
  { id: 'groceries', name: 'Groceries', color: '#2e7d5b', group: 'needs' },
  { id: 'utilities', name: 'Utilities', color: '#4a90a4', group: 'needs' },
  { id: 'transport', name: 'Transport', color: '#7a6a53', group: 'needs' },
  { id: 'healthcare', name: 'Healthcare', color: '#8a5a83', group: 'needs' },
  { id: 'dining', name: 'Dining Out', color: '#c2703d', group: 'wants' },
  { id: 'entertainment', name: 'Entertainment', color: '#d9a441', group: 'wants' },
  { id: 'shopping', name: 'Shopping', color: '#a4553f', group: 'wants' },
  { id: 'personal', name: 'Personal', color: '#6b7f59', group: 'wants' },
  { id: 'education', name: 'Education', color: '#44546a', group: 'savings' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', name: 'Salary' },
  { id: 'freelance', name: 'Freelance' },
  { id: 'other-income', name: 'Other income' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id)
    ?? INCOME_CATEGORIES.find((c) => c.id === id)
    ?? { id, name: id, color: '#888888', group: 'wants' };
}

// November 2026 so far: the Rivera household, two adults and two children.
// Income lands on the 3rd and the 12th; the refund is a returned overcharge.
function seedTransactions() {
  const t = (id, date, description, category, amount, type) => ({ id, date, description, category, amount, type });
  return [
    t(1, '2026-11-01', 'Monthly rent — Maple Court 4B', 'housing', 1450.00, 'expense'),
    t(2, '2026-11-02', 'GreenMart weekly shop', 'groceries', 142.30, 'expense'),
    t(3, '2026-11-03', 'Salary — Rivera household', 'salary', 4850.00, 'income'),
    t(4, '2026-11-03', 'Fuel — Shell on Route 9', 'transport', 52.00, 'expense'),
    t(5, '2026-11-04', 'Pharmacy — prescriptions', 'healthcare', 42.80, 'expense'),
    t(6, '2026-11-05', 'Pizza night with the kids', 'dining', 34.50, 'expense'),
    t(7, '2026-11-06', 'GreenMart weekly shop', 'groceries', 96.45, 'expense'),
    t(8, '2026-11-07', 'Cinema — family Saturday', 'entertainment', 32.00, 'expense'),
    t(9, '2026-11-08', 'Kids’ winter coats', 'shopping', 89.00, 'expense'),
    t(10, '2026-11-09', 'Bus passes — November', 'transport', 120.00, 'expense'),
    t(11, '2026-11-10', 'Internet — November', 'utilities', 69.00, 'expense'),
    t(12, '2026-11-11', 'School supplies', 'education', 46.20, 'expense'),
    t(13, '2026-11-12', 'Freelance — logo design', 'freelance', 620.00, 'income'),
    t(14, '2026-11-12', 'GreenMart weekly shop', 'groceries', 118.20, 'expense'),
    t(15, '2026-11-13', 'Haircut — both kids', 'personal', 35.00, 'expense'),
    t(16, '2026-11-14', 'Dentist check-up', 'healthcare', 95.00, 'expense'),
    t(17, '2026-11-15', 'Electric bill — October use', 'utilities', 118.40, 'expense'),
    t(18, '2026-11-15', 'Sunday lunch out', 'dining', 48.20, 'expense'),
    t(19, '2026-11-16', 'Fuel — Shell on Route 9', 'transport', 48.50, 'expense'),
    t(20, '2026-11-17', 'GreenMart weekly shop', 'groceries', 87.60, 'expense'),
    t(21, '2026-11-18', 'Refund — double-charged delivery', 'other-income', 45.00, 'income'),
    t(22, '2026-11-18', 'Water bill', 'utilities', 48.30, 'expense'),
    t(23, '2026-11-19', 'Takeaway Thursday', 'dining', 22.75, 'expense'),
    t(24, '2026-11-20', 'Phone bill — two lines', 'utilities', 85.00, 'expense'),
    t(25, '2026-11-20', 'Online course — Maya', 'education', 79.00, 'expense'),
    t(26, '2026-11-21', 'Household — cleaning & bulbs', 'shopping', 54.30, 'expense'),
    t(27, '2026-11-21', 'GreenMart weekly shop', 'groceries', 64.10, 'expense'),
    t(28, '2026-11-22', 'Streaming — November', 'entertainment', 15.99, 'expense'),
    t(29, '2026-11-22', 'Birthday dinner — Grandma', 'dining', 56.40, 'expense'),
    t(30, '2026-11-23', 'Fuel — Shell on Route 9', 'transport', 45.75, 'expense'),
    t(31, '2026-11-23', 'New school shoes', 'shopping', 68.00, 'expense'),
    t(32, '2026-11-24', 'GreenMart top-up shop', 'groceries', 58.40, 'expense'),
    t(33, '2026-11-24', 'Toiletries', 'personal', 28.40, 'expense'),
    t(34, '2026-11-25', 'Board game — family night', 'entertainment', 28.50, 'expense'),
    t(35, '2026-11-25', 'Parking — hospital visit', 'transport', 18.00, 'expense'),
    t(36, '2026-11-26', 'GreenMart top-up shop', 'groceries', 41.25, 'expense'),
    t(37, '2026-11-26', 'Coffee & pastries', 'dining', 18.90, 'expense'),
  ];
}

function seedState() {
  return {
    month: CURRENT_MONTH,
    transactions: seedTransactions(),
    budgets: {
      housing: 1450, groceries: 700, utilities: 340, transport: 320,
      healthcare: 150, dining: 220, entertainment: 140, shopping: 250,
      personal: 120, education: 180,
    },
    goals: [
      { id: 'emergency', name: 'Emergency fund', note: 'Six months of essentials, for the month nobody plans.', target: 10000, saved: 6400 },
      { id: 'holiday', name: 'Family holiday — Bali', note: 'Flights and a week by the sea next July.', target: 2400, saved: 1150 },
      { id: 'washer', name: 'New washing machine', note: 'The old one leaks; replace before it floods the kitchen.', target: 900, saved: 620 },
      { id: 'school', name: 'Kids’ education fund', note: 'School fees and books for the new year.', target: 5000, saved: 2300 },
    ],
    bills: [
      { id: 'rent', name: 'Rent — Maple Court 4B', amount: 1450.00, due: '2026-11-01', paid: true },
      { id: 'internet', name: 'Internet', amount: 69.00, due: '2026-11-10', paid: true },
      { id: 'electric', name: 'Electric', amount: 118.40, due: '2026-11-15', paid: true },
      { id: 'water', name: 'Water', amount: 48.30, due: '2026-11-18', paid: true },
      { id: 'phone', name: 'Phone — two lines', amount: 85.00, due: '2026-11-20', paid: true },
      { id: 'insurance', name: 'Health insurance', amount: 210.00, due: '2026-11-22', paid: true },
      { id: 'gym', name: 'Gym membership', amount: 45.00, due: '2026-11-25', paid: true },
      { id: 'streaming', name: 'Streaming', amount: 15.99, due: '2026-11-28', paid: false },
      { id: 'car-insurance', name: 'Car insurance', amount: 96.00, due: '2026-11-30', paid: false },
    ],
    // Closed months, for the six-month trend. November is computed live.
    history: [
      { month: '2026-06', income: 5480, spent: 3610 },
      { month: '2026-07', income: 5515, spent: 3720 },
      { month: '2026-08', income: 5630, spent: 3890 },
      { month: '2026-09', income: 5490, spent: 3420 },
      { month: '2026-10', income: 5515, spent: 3540 },
    ],
  };
}

const STORAGE_KEY = 'hearth-ledger-v1';

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets) return parsed;
    }
  } catch { /* corrupted storage: fall through to the seed */ }
  return seedState();
}

export function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* storage full or blocked: the page still works for this visit */ }
}

export function resetState() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
  return seedState();
}

export function nextId(state) {
  return state.transactions.reduce((max, t) => Math.max(max, t.id), 0) + 1;
}

// ---- Calculations: every figure the site shows comes from these. ----

export function monthTransactions(state, month = state.month) {
  return state.transactions.filter((t) => t.date.startsWith(month));
}

export function totals(state, month = state.month) {
  const rows = monthTransactions(state, month);
  let income = 0;
  let spent = 0;
  for (const t of rows) {
    if (t.type === 'income') income += t.amount;
    else spent += t.amount;
  }
  return { income, spent, saved: income - spent };
}

export function spentByCategory(state, month = state.month) {
  const out = {};
  for (const t of monthTransactions(state, month)) {
    if (t.type !== 'expense') continue;
    out[t.category] = (out[t.category] ?? 0) + t.amount;
  }
  return out;
}

export function budgetStatus(state) {
  const spent = spentByCategory(state);
  return CATEGORIES.map((c) => {
    const budget = state.budgets[c.id] ?? 0;
    const used = spent[c.id] ?? 0;
    return { ...c, budget, used, remaining: budget - used, usedPct: budget ? used / budget : 0 };
  });
}

export function totalBudget(state) {
  return Object.values(state.budgets).reduce((a, b) => a + b, 0);
}

export function daysElapsed(month = CURRENT_MONTH) {
  // The demo month is in progress through the 26th.
  return month === CURRENT_MONTH ? 26 : 30;
}

export function daysInMonth(month = CURRENT_MONTH) {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function trend(state) {
  const now = totals(state);
  return [...state.history, { month: state.month, income: now.income, spent: now.spent }];
}

export function groupTotals(state, month = state.month) {
  const spent = spentByCategory(state, month);
  const groups = { needs: 0, wants: 0, savings: 0 };
  for (const c of CATEGORIES) groups[c.group] += spent[c.id] ?? 0;
  return groups;
}

export function upcomingBills(state) {
  return [...state.bills]
    .filter((b) => !b.paid)
    .sort((a, b) => a.due.localeCompare(b.due));
}
