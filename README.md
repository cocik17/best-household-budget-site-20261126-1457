# RumahKita — Family Budget Planner

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/cocik17/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/cocik17/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site a real family can actually use: monthly income, a spending plan that adds up, expenses tracked against the plan, and savings goals with a funding story. Built for the Prasetyo family of Jakarta, November 2026 — a sample plan, with every figure consistent across the four pages.

## What it does

- **Overview** — income, planned spending, left over, and savings rate at a glance; where the money goes (bar chart by category); the needs / wants / savings split; spent-so-far against the plan.
- **Budget plan** — every income and expense line is editable; totals, left over, and savings rate update live as you type; an over-budget warning appears when the plan passes income; one click resets to the November plan.
- **Expenses** — all 14 lines with planned, spent so far, and left to spend, filterable by needs / wants / savings; the footer totals reconcile with income.
- **Goals** — three savings goals (emergency fund, Bali holiday, new motorbike) with progress bars, months to go, and a working "Add Rp 500.000" button; the funding note shows the goals fit inside the plan's savings.

## The figures (November 2026, IDR)

- Income Rp 20.500.000 (Andi 12.500.000 + Maya 6.800.000 + freelance 1.200.000)
- Planned Rp 19.500.000, spent so far Rp 18.450.000, left over Rp 1.000.000
- Savings Rp 4.500.000 / month — a 22% savings rate
- Goals: Rp 20.300.000 saved of Rp 41.000.000 (about half)

## Running it

Serve `app/` with any static server and open `index.html` — no build step, no network requests, no framework. `main.ts` (Node 22) copies `app/` and `screenshots/` to `/output` and writes `dossier.json`.

Entry for the [best-household-budget-site-20261126-1457 bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457) on make.fun. Referral: `ydyxtegc` — https://make.fun/r/ydyxtegc
