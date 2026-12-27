import { base44 } from "@/api/base44Client";

export const defaultTaxSettings = { expenses: 0, federal_rate: 22, state_rate: 4.95 };

// Social Security taxable maximum by year: https://www.ssa.gov/oact/cola/cbb.html
const wageBases = {
  2020: 137700,
  2021: 142800,
  2022: 147000,
  2023: 160200,
  2024: 168600,
  2025: 176100,
  2026: 184500,
  2027: 192300,
};
const latestWageBase = wageBases[2027];

const cents = (value) => Math.round(value * 100) / 100;

// Assumes an LLC taxed as a sole proprietorship, with no other wages.
export function estimateTaxes({ year, income, expenses, federal_rate, state_rate }) {
  const profit = Math.max(0, income - expenses);
  const netEarnings = profit * 0.9235;
  const selfEmployment =
    netEarnings < 400
      ? 0
      : cents(
          Math.min(netEarnings, wageBases[year] ?? latestWageBase) * 0.124 + netEarnings * 0.029,
        );
  // Half of self-employment tax is deductible before income tax.
  const taxable = profit - selfEmployment / 2;
  const federal = cents((taxable * federal_rate) / 100);
  const state = cents((taxable * state_rate) / 100);
  return { profit, selfEmployment, federal, state, total: selfEmployment + federal + state };
}

export async function getTaxSettings(year) {
  const page = await base44.entities.TaxSettings.filter({ year }, { limit: 1 });
  return page.items[0] ?? { year, ...defaultTaxSettings };
}

export const saveTaxSettings = ({ id, year }, values) =>
  id
    ? base44.entities.TaxSettings.update(id, values)
    : base44.entities.TaxSettings.create({ year, ...values });