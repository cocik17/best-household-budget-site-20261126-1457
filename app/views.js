// RumahKita views: one render function per page. Each returns an HTML
// string for #view. All figures come from data.js, so the pages always
// agree with each other.

import { MONTH, HOUSEHOLD, INCOME, EXPENSES, SPLIT, GROUP_ORDER, rupiah, shortRupiah, totals, groupTotals } from './data.js';

function pageHead(title, sub) {
  return `<div class="page-head"><h1>${title}</h1><p>${sub}</p></div>`;
}

function statCard(label, value, note) {
  return `<div class="stat"><span class="stat-label">${label}</span><span class="stat-value">${value}</span><span class="stat-note">${note}</span></div>`;
}

export function renderOverview(state) {
  const t = totals(state.income, state.expenses);
  const groups = groupTotals(state.expenses);
  const max = Math.max(...groups.map((g) => g.planned));
  const spentPct = Math.round((t.spent / t.planned) * 100);
  const bars = groups.map((g) => {
    const share = Math.round((g.planned / t.income) * 100);
    const width = Math.round((g.planned / max) * 100);
    return `<div class="bar-row"><span class="bar-name">${g.group}</span><span class="bar-track"><span class="bar-fill" style="width:${width}%"></span></span><span class="bar-amount">${shortRupiah(g.planned)}</span><span class="bar-share">${share}%</span></div>`;
  }).join('');
  const splitTotal = t.income;
  const splitParts = [
    ...SPLIT.map((s) => ({ key: s.key, pct: (s.amount / splitTotal) * 100 })),
    { key: 'Left over', pct: (t.left / splitTotal) * 100 },
  ];
  const splitBar = splitParts.map((p, i) => `<span class="split-seg seg-${i}" style="width:${p.pct.toFixed(1)}%" title="${p.key} ${Math.round(p.pct)}%"></span>`).join('');
  const splitLegend = [
    ...SPLIT.map((s, i) => `<span class="legend-item"><i class="dot dot-${i}"></i>${s.key} · ${Math.round((s.amount / splitTotal) * 100)}%</span>`),
    `<span class="legend-item"><i class="dot dot-4"></i>Left over · ${Math.round((t.left / splitTotal) * 100)}%</span>`,
  ].join('');
  return `
  ${pageHead(`${MONTH} budget`, `${HOUSEHOLD} — sample plan. All amounts in Indonesian rupiah (IDR).`)}
  <div class="stats">
    ${statCard('Monthly income', rupiah(t.income), '3 sources')}
    ${statCard('Planned spending', rupiah(t.planned), '14 budget lines')}
    ${statCard('Left over', rupiah(t.left), 'Unassigned cash')}
    ${statCard('Savings rate', t.savingsRate + '%', rupiah(t.saved) + ' saved / month')}
  </div>
  <div class="cols">
    <section class="card chart-card">
      <h2>Where the money goes</h2>
      <p class="card-sub">Planned spending by category, as a share of income.</p>
      ${bars}
    </section>
    <section class="card">
      <h2>Needs, wants &amp; savings</h2>
      <p class="card-sub">How the income is split. Shares are rounded.</p>
      <div class="split-bar">${splitBar}</div>
      <div class="legend">${splitLegend}</div>
      <dl class="split-list">
        ${SPLIT.map((s) => `<div><dt>${s.key}</dt><dd>${rupiah(s.amount)}</dd></div><p class="split-note">${s.note}</p>`).join('')}
      </dl>
      <div class="spent-strip">
        <span>Spent so far (27 Nov)</span>
        <strong>${rupiah(t.spent)} of ${rupiah(t.planned)} planned · ${spentPct}%</strong>
        <span class="spent-track"><span style="width:${spentPct}%"></span></span>
        <span class="muted">${rupiah(t.remaining)} still to spend this month.</span>
      </div>
    </section>
  </div>`;
}

export function renderPlan(state) {
  const t = totals(state.income, state.expenses);
  const incomeRows = state.income.map((row) => `
    <div class="edit-row">
      <label for="in-${row.id}">${row.label}</label>
      <span class="edit-input"><span>Rp</span><input id="in-${row.id}" type="number" min="0" step="50000" value="${row.amount}" data-kind="income" data-id="${row.id}"></span>
    </div>`).join('');
  const expenseSections = GROUP_ORDER.map((g) => {
    const rows = state.expenses.filter((e) => e.group === g);
    if (!rows.length) return '';
    return `<h3>${g}</h3>` + rows.map((row) => `
    <div class="edit-row">
      <label for="ex-${row.id}">${row.label}</label>
      <span class="edit-input"><span>Rp</span><input id="ex-${row.id}" type="number" min="0" step="50000" value="${row.planned}" data-kind="expense" data-id="${row.id}"></span>
    </div>`).join('');
  }).join('');
  return `
  ${pageHead('Budget plan', 'Type any number — the totals below update as you type. This is the plan, not a bill: change it until it fits your month.')}
  <div class="stats plan-summary">
    ${statCard('Monthly income', `<span id="sum-income">${rupiah(t.income)}</span>`, '3 sources')}
    ${statCard('Planned spending', `<span id="sum-planned">${rupiah(t.planned)}</span>`, '14 budget lines')}
    ${statCard('Left over', `<span id="sum-left">${rupiah(t.left)}</span>`, 'Unassigned cash')}
    ${statCard('Savings rate', `<span id="sum-rate">${t.savingsRate}%</span>`, `<span id="sum-saved">${rupiah(t.saved)}</span> saved / month`)}
  </div>
  <p id="over-warning" class="warning" hidden>Planned spending is above income. Lower a line or raise an income to bring the plan back under.</p>
  <div class="cols">
    <section class="card">
      <h2>Income</h2>
      ${incomeRows}
    </section>
    <section class="card">
      <h2>Expenses</h2>
      ${expenseSections}
      <button id="reset-plan" type="button">Reset to the November plan</button>
    </section>
  </div>`;
}

export function renderExpenses(state) {
  const t = totals(state.income, state.expenses);
  const filters = [['all', 'All lines'], ['need', 'Needs'], ['want', 'Wants'], ['save', 'Savings & giving']];
  const buttons = filters.map(([key, label]) => `<button type="button" data-filter="${key}" class="${key === 'all' ? 'active' : ''}">${label}</button>`).join('');
  const rows = state.expenses.map((e) => {
    const remaining = e.planned - e.spent;
    return `<tr data-need="${e.need === 'give' ? 'save' : e.need}">
      <td>${e.label}<span class="row-left">Left: ${rupiah(remaining)}</span></td><td>${e.group}</td>
      <td class="num">${rupiah(e.planned)}</td><td class="num">${rupiah(e.spent)}</td>
      <td class="num">${rupiah(remaining)}</td></tr>`;
  }).join('');
  return `
  ${pageHead('Expenses', 'Every planned line, what has been spent so far (recorded 27 November 2026), and what is left to spend.')}
  <div class="filters">${buttons}</div>
  <section class="card">
    <table>
      <thead><tr><th>Line</th><th>Category</th><th>Planned</th><th>Spent so far</th><th>Left to spend</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><td>Total</td><td>14 lines</td>
        <td class="num">${rupiah(t.planned)}</td><td class="num">${rupiah(t.spent)}</td>
        <td class="num">${rupiah(t.remaining)}</td></tr></tfoot>
    </table>
    <p class="muted">Income ${rupiah(t.income)} minus spent so far ${rupiah(t.spent)} leaves ${rupiah(t.income - t.spent)} in cash — the ${rupiah(t.left)} left over plus the ${rupiah(t.remaining)} not yet spent.</p>
  </section>`;
}

export function renderGoals(state) {
  const goals = state.goals;
  const totalTarget = goals.reduce((t, g) => t + g.target, 0);
  const totalSaved = goals.reduce((t, g) => t + g.saved, 0);
  const overall = Math.round((totalSaved / totalTarget) * 100);
  const cards = goals.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    const months = Math.ceil((g.target - g.saved) / g.monthly);
    return `<section class="card goal-card" data-goal="${g.id}">
      <h2>${g.name}</h2>
      <p class="card-sub">${g.note}</p>
      <div class="goal-numbers"><strong>${rupiah(g.saved)}</strong><span>of ${rupiah(g.target)} · ${pct}%</span></div>
      <div class="goal-track"><span style="width:${pct}%"></span></div>
      <p class="goal-meta">Adds ${rupiah(g.monthly)} / month · <span class="goal-months">${months} month${months === 1 ? '' : 's'} to go</span></p>
      <button type="button" class="goal-add" data-goal="${g.id}" data-step="500000">Add Rp 500.000</button>
    </section>`;
  }).join('');
  return `
  ${pageHead('Savings goals', `Saved ${rupiah(totalSaved)} of ${rupiah(totalTarget)} across 3 goals — ${overall}% of the way there.`)}
  <div class="cols goals-grid">${cards}</div>
  <section class="card">
    <h2>How the goals are funded</h2>
    <p>Each month the plan sets aside ${rupiah(4500000)} for savings, and ${rupiah(800000)} of the ${rupiah(1000000)} left over goes to the holiday fund. That is ${rupiah(5300000)} a month across the three goals — inside the ${rupiah(5500000)} the plan leaves for them.</p>
  </section>`;
}
