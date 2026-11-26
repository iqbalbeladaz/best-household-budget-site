// Charts for Hearth & Ledger: hand-rolled SVG, no library. A donut shows
// where this month's spending went; bars show six months of income against
// spending. Both are drawn from the numbers passed in, so they can never
// disagree with the tables beside them.

import { money0 } from './format.js';

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(cx, cy, rOuter, rInner, start, end) {
  const [x1, y1] = polar(cx, cy, rOuter, start);
  const [x2, y2] = polar(cx, cy, rOuter, end);
  const [x3, y3] = polar(cx, cy, rInner, end);
  const [x4, y4] = polar(cx, cy, rInner, start);
  const large = end - start > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${x3.toFixed(2)} ${y3.toFixed(2)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`;
}

export function donutChart(slices, total, size = 220) {
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size / 2 - 6;
  const rInner = rOuter - 34;
  let angle = 0;
  const paths = slices.map((s) => {
    const frac = total ? s.value / total : 0;
    const start = angle;
    angle += frac * 360;
    const end = Math.min(angle, start + 359.9);
    if (frac <= 0) return '';
    if (frac >= 0.999) {
      return `<circle cx="${cx}" cy="${cy}" r="${(rOuter + rInner) / 2}" fill="none" stroke="${s.color}" stroke-width="${rOuter - rInner}"><title>${s.label}: ${money0(s.value)}</title></circle>`;
    }
    return `<path d="${arcPath(cx, cy, rOuter, rInner, start, end)}" fill="${s.color}"><title>${s.label}: ${money0(s.value)}</title></path>`;
  }).join('');
  return `<svg class="donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category, total ${money0(total)}">
    ${paths}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${money0(total)}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">spent in November</text>
  </svg>`;
}

export function trendChart(rows, width = 560, height = 220) {
  const padL = 8;
  const padB = 26;
  const padT = 14;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent)), 1);
  const slot = (width - padL * 2) / rows.length;
  const barW = Math.min(26, slot / 3.2);
  const plotH = height - padB - padT;
  let bars = '';
  let labels = '';
  rows.forEach((r, i) => {
    const x = padL + i * slot + slot / 2;
    const incomeH = (r.income / max) * plotH;
    const spentH = (r.spent / max) * plotH;
    const yBase = padT + plotH;
    bars += `<rect x="${(x - barW - 3).toFixed(1)}" y="${(yBase - incomeH).toFixed(1)}" width="${barW}" height="${incomeH.toFixed(1)}" rx="3" fill="#2e7d5b"><title>${r.label} income ${money0(r.income)}</title></rect>`;
    bars += `<rect x="${(x + 3).toFixed(1)}" y="${(yBase - spentH).toFixed(1)}" width="${barW}" height="${spentH.toFixed(1)}" rx="3" fill="#c2703d"><title>${r.label} spending ${money0(r.spent)}</title></rect>`;
    labels += `<text x="${x.toFixed(1)}" y="${height - 8}" text-anchor="middle" class="chart-label">${r.label}</text>`;
  });
  return `<svg class="trend" viewBox="0 0 ${width} ${height}" role="img" aria-label="Income and spending for the last six months">
    <line x1="${padL}" y1="${padT + plotH}" x2="${width - padL}" y2="${padT + plotH}" class="chart-axis" />
    ${bars}${labels}
  </svg>`;
}
