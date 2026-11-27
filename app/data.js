// RumahKita data: the Prasetyo family's November 2026 budget plan.
// A sample household in Jakarta. Every figure below is part of one plan:
// income 20,500,000 - planned 19,500,000 = 1,000,000 left over.
// Amounts are Indonesian rupiah (IDR). "Spent so far" is the family's
// recorded spending up to 27 November 2026.

export const MONTH = 'November 2026';
export const HOUSEHOLD = 'The Prasetyo family · Jakarta · 2 adults, 2 children';

export const INCOME = [
  { id: 'andi', label: 'Andi — software engineer', amount: 12500000 },
  { id: 'maya', label: 'Maya — primary school teacher', amount: 6800000 },
  { id: 'side', label: 'Freelance design (side income)', amount: 1200000 },
];

export const EXPENSES = [
  { id: 'rent', group: 'Housing', label: 'Rent — 2BR apartment, South Jakarta', planned: 4500000, spent: 4500000, need: 'need' },
  { id: 'groceries', group: 'Food', label: 'Groceries & market', planned: 3200000, spent: 2900000, need: 'need' },
  { id: 'eating', group: 'Food', label: 'Eating out & coffee', planned: 900000, spent: 750000, need: 'want' },
  { id: 'transport', group: 'Transport', label: 'Fuel, TransJakarta & Gojek', planned: 1400000, spent: 1250000, need: 'need' },
  { id: 'electricity', group: 'Utilities', label: 'Electricity (PLN)', planned: 650000, spent: 620000, need: 'need' },
  { id: 'water', group: 'Utilities', label: 'Water (PAM Jaya)', planned: 180000, spent: 160000, need: 'need' },
  { id: 'internet', group: 'Utilities', label: 'Internet & phones', planned: 550000, spent: 430000, need: 'need' },
  { id: 'health', group: 'Health', label: 'BPJS & clinic visits', planned: 420000, spent: 380000, need: 'need' },
  { id: 'school', group: 'Education', label: 'School fees (2 children)', planned: 1800000, spent: 1800000, need: 'need' },
  { id: 'fun', group: 'Fun', label: 'Entertainment & streaming', planned: 450000, spent: 390000, need: 'want' },
  { id: 'clothing', group: 'Clothing', label: 'Clothing & household items', planned: 600000, spent: 420000, need: 'want' },
  { id: 'emergency', group: 'Savings', label: 'Emergency fund', planned: 3000000, spent: 3000000, need: 'save' },
  { id: 'motorbike', group: 'Savings', label: 'Motorbike fund', planned: 1500000, spent: 1500000, need: 'save' },
  { id: 'giving', group: 'Giving', label: 'Giving & gifts', planned: 350000, spent: 350000, need: 'give' },
];

export const GOALS = [
  { id: 'g-emergency', name: 'Emergency fund', note: 'Six months of essentials, kept in a separate account.', target: 18000000, saved: 12600000, monthly: 3000000 },
  { id: 'g-holiday', name: 'Family holiday — Bali', note: 'Five days in Ubud next school holiday.', target: 8000000, saved: 3200000, monthly: 800000 },
  { id: 'g-bike', name: 'New motorbike', note: 'Replace the 2016 bike before it needs another repair.', target: 15000000, saved: 4500000, monthly: 1500000 },
];

// Group order for the chart, and the Needs / Wants / Savings split.
export const GROUP_ORDER = ['Housing', 'Food', 'Transport', 'Utilities', 'Health', 'Education', 'Fun', 'Clothing', 'Savings', 'Giving'];

export const SPLIT = [
  { key: 'Needs', amount: 12700000, note: 'Rent, food at home, transport, utilities, health, school' },
  { key: 'Wants', amount: 1950000, note: 'Eating out, entertainment, clothing' },
  { key: 'Savings', amount: 4500000, note: 'Emergency fund + motorbike fund' },
  { key: 'Giving', amount: 350000, note: 'Giving & gifts' },
];

export function rupiah(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function shortRupiah(n) {
  if (n >= 1000000) {
    const v = n / 1000000;
    return 'Rp ' + (Number.isInteger(v) ? v : v.toFixed(1).replace('.', ',')) + ' jt';
  }
  return 'Rp ' + Math.round(n / 1000) + ' rb';
}

export function sum(list, key) {
  return list.reduce((t, row) => t + (row[key] || 0), 0);
}

export function totals(income, expenses) {
  const inc = sum(income, 'amount');
  const planned = sum(expenses, 'planned');
  const spent = sum(expenses, 'spent');
  const saved = expenses.filter((e) => e.need === 'save').reduce((t, e) => t + e.planned, 0);
  return {
    income: inc,
    planned,
    spent,
    left: inc - planned,
    saved,
    savingsRate: inc > 0 ? Math.round((saved / inc) * 100) : 0,
    remaining: planned - spent,
  };
}

export function groupTotals(expenses) {
  return GROUP_ORDER.map((g) => ({
    group: g,
    planned: expenses.filter((e) => e.group === g).reduce((t, e) => t + e.planned, 0),
  })).filter((g) => g.planned > 0);
}
