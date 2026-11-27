// RumahKita router: hash routes, live plan editing, expense filters,
// and goal contributions. State starts as a copy of the November plan
// so Reset can always bring it back.

import { INCOME, EXPENSES, GOALS, rupiah, totals } from './data.js';
import { renderOverview, renderPlan, renderExpenses, renderGoals } from './views.js';

const view = document.getElementById('view');
const navLinks = [...document.querySelectorAll('.nav a')];

function freshState() {
  return {
    income: INCOME.map((r) => ({ ...r })),
    expenses: EXPENSES.map((r) => ({ ...r })),
    goals: GOALS.map((r) => ({ ...r })),
  };
}

let state = freshState();

const ROUTES = {
  '': renderOverview,
  '/': renderOverview,
  '/plan': renderPlan,
  '/expenses': renderExpenses,
  '/goals': renderGoals,
};

function route() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  const render = ROUTES[hash] || renderOverview;
  view.innerHTML = render(state);
  navLinks.forEach((a) => {
    const href = a.getAttribute('href').replace(/^#/, '') || '/';
    a.classList.toggle('active', href === hash || (href === '/' && !ROUTES[hash]));
  });
  window.scrollTo(0, 0);
}

function refreshPlanSummary() {
  const t = totals(state.income, state.expenses);
  const set = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  set('sum-income', rupiah(t.income));
  set('sum-planned', rupiah(t.planned));
  set('sum-left', rupiah(t.left));
  set('sum-rate', t.savingsRate + '%');
  set('sum-saved', rupiah(t.saved));
  const warn = document.getElementById('over-warning');
  if (warn) warn.hidden = t.left >= 0;
  const leftEl = document.getElementById('sum-left');
  if (leftEl) leftEl.classList.toggle('negative', t.left < 0);
}

// Typing in a plan amount updates the state and the summary strip only,
// so the input keeps focus while the totals move.
view.addEventListener('input', (event) => {
  const input = event.target.closest('input[data-kind]');
  if (!input) return;
  const value = Math.max(0, Math.round(Number(input.value) || 0));
  if (input.dataset.kind === 'income') {
    const row = state.income.find((r) => r.id === input.dataset.id);
    if (row) row.amount = value;
  } else {
    const row = state.expenses.find((r) => r.id === input.dataset.id);
    if (row) row.planned = value;
  }
  refreshPlanSummary();
});

view.addEventListener('click', (event) => {
  const reset = event.target.closest('#reset-plan');
  if (reset) {
    state = freshState();
    route();
    return;
  }
  const filter = event.target.closest('[data-filter]');
  if (filter) {
    document.querySelectorAll('[data-filter]').forEach((b) => b.classList.remove('active'));
    filter.classList.add('active');
    const key = filter.dataset.filter;
    document.querySelectorAll('tbody tr').forEach((tr) => {
      tr.style.display = key === 'all' || tr.dataset.need === key ? '' : 'none';
    });
    return;
  }
  const add = event.target.closest('.goal-add');
  if (add) {
    const goal = state.goals.find((g) => g.id === add.dataset.goal);
    if (!goal) return;
    goal.saved = Math.min(goal.target, goal.saved + Number(add.dataset.step));
    const card = add.closest('.goal-card');
    const pct = Math.round((goal.saved / goal.target) * 100);
    const months = Math.ceil((goal.target - goal.saved) / goal.monthly);
    card.querySelector('.goal-numbers strong').textContent = rupiah(goal.saved);
    card.querySelector('.goal-numbers span').textContent = `of ${rupiah(goal.target)} · ${pct}%`;
    card.querySelector('.goal-track span').style.width = pct + '%';
    card.querySelector('.goal-months').textContent = months <= 0
      ? 'funded — goal reached'
      : `${months} month${months === 1 ? '' : 's'} to go`;
    if (goal.saved >= goal.target) add.disabled = true;
  }
});

window.addEventListener('hashchange', route);
route();
