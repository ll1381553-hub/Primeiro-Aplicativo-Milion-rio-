const config = require("../config/apiKeys");

const clamp = (n, min, max) => Math.min(max, Math.max(min, Number(n) || 0));
const round = (n, digits = 2) => Number(n.toFixed(digits));

function simulatePrice(input = {}) {
  const currentPrice = Math.max(0, Number(input.preco_atual) || 0);
  const clients = Math.max(0, Number(input.clientes_mensais) || 0);
  const budget = Math.max(0, Number(input.budget_mensal) || 0);
  const riskMax = Math.max(0, Number(input.risco_maximo) || budget);
  const taxRate = clamp(input.taxRate ?? config.taxRateBr, 0, 0.6);
  const fx = Math.max(0.01, Number(input.exchangeRate ?? config.exchangeRateUsd));
  const deliveryCostRate = clamp(input.deliveryCostRate ?? 0.2, 0, 0.9);
  const priceUsd = clamp(input.priceUsd ?? (currentPrice / fx), 100, 10000);
  const grossBrl = priceUsd * fx;
  const tax = grossBrl * taxRate;
  const deliveryCost = grossBrl * deliveryCostRate;
  const netRevenue = grossBrl - tax - deliveryCost;
  const margin = grossBrl > 0 ? netRevenue / grossBrl : 0;
  const contribution = netRevenue;
  const targetClients = clients > 0 ? clients : 1;
  const monthlyRevenue = contribution * targetClients;
  const safeBudget = Math.min(budget, riskMax || budget);
  const dailyBudget = safeBudget / 30;
  const dailyContribution = (monthlyRevenue * (1 - churnRate)) / 30;
  const breakEvenDays = dailyContribution > 0
    ? Math.ceil(safeBudget / dailyContribution)
    : null;
  const churnRate = clamp(input.churnRate ?? 0.05, 0, 0.5);
  const retainedClients = targetClients * (1 - churnRate);
  const worstCase = -safeBudget;
  const suggestedPriceUsd = clamp(priceUsd, 600, 1400);

  return {
    priceUsd: round(priceUsd), grossBrl: round(grossBrl), taxBrl: round(tax),
    deliveryCostBrl: round(deliveryCost), contributionBrl: round(contribution),
    marginPercent: round(margin * 100), clientsPerMonth: round(retainedClients, 1),
    monthlyContributionBrl: round(monthlyRevenue * (1 - churnRate)),
    breakEvenDays, churnPercent: round(churnRate * 100),
    budgetBrl: round(budget), safeBudgetBrl: round(safeBudget),
    worstCaseBrl: round(worstCase), dailyBudgetBrl: round(dailyBudget),
    suggestedPriceUsd: round(suggestedPriceUsd),
    assumptions: { taxRate, exchangeRate: fx, deliveryCostRate, churnRate }
  };
}

module.exports = { simulatePrice };
