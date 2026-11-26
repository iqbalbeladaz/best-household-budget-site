// Money and date formatting for Hearth & Ledger. One job: turn numbers and
// ISO dates into the exact strings the pages show.

export function money(amount) {
  const sign = amount < 0 ? '-' : '';
  return sign + '$' + Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function money0(amount) {
  const sign = amount < 0 ? '-' : '';
  return sign + '$' + Math.abs(Math.round(amount)).toLocaleString('en-US');
}

export function pct(part, whole) {
  if (!whole) return '0%';
  return Math.round((part / whole) * 100) + '%';
}

export function pct1(part, whole) {
  if (!whole) return '0.0%';
  return ((part / whole) * 100).toFixed(1) + '%';
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function monthName(isoMonth) {
  const [y, m] = isoMonth.split('-').map(Number);
  return MONTHS[m - 1] + ' ' + y;
}

export function shortMonth(isoMonth) {
  const [y, m] = isoMonth.split('-').map(Number);
  return MONTHS[m - 1].slice(0, 3) + ' ' + String(y).slice(2);
}

export function prettyDate(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getUTCDay()];
  return weekday + ', ' + MONTHS[m - 1].slice(0, 3) + ' ' + d;
}

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
