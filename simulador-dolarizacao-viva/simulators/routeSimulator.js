const ROUTES = [
  { id: "brasileiros", label: "Brasileiros", currency: "BRL", cpc: 2.5, conversion: 0.025, ticketMultiplier: 1, friction: 0.15 },
  { id: "gringos", label: "Mercado internacional (EUA)", currency: "USD", cpc: 8, conversion: 0.012, ticketMultiplier: 2.8, friction: 0.35 },
  { id: "europeus", label: "Europeus", currency: "EUR", cpc: 7, conversion: 0.011, ticketMultiplier: 2.5, friction: 0.4 },
  { id: "canadenses", label: "Canadenses", currency: "CAD", cpc: 6.5, conversion: 0.013, ticketMultiplier: 2.3, friction: 0.38 }
];
const round = (n, d = 2) => Number(n.toFixed(d));

function simulateRoutes(input = {}) {
  const budget = Math.max(0, Number(input.budget_mensal) || 0);
  const risk = Math.max(0, Number(input.risco_maximo) || budget);
  const spend = Math.min(budget, risk || budget);
  const baseTicket = Math.max(0, Number(input.preco_atual) || 1000);
  const fx = Math.max(0.01, Number(input.exchangeRate) || 5.5);
  return ROUTES.map(route => {
    const leads = spend > 0 ? spend / route.cpc : 0;
    const expectedConversions = leads * route.conversion * (1 - route.friction);
    const ticketBrl = baseTicket * route.ticketMultiplier;
    const expectedRevenue = expectedConversions * ticketBrl;
    const roi = spend > 0 ? (expectedRevenue - spend) / spend : 0;
    const validationCost = Math.min(spend, Math.max(route.cpc * 10, spend * 0.25));
    const probability = Math.max(5, Math.min(75,
      100 * route.conversion * 100 * (1 - route.friction) + (route.id === "brasileiros" ? 12 : 0)
    ));
    return {
      id: route.id, label: route.label, currency: route.currency,
      estimatedLeads: round(leads, 1),
      expectedConversions: round(expectedConversions, 2),
      expectedRevenueBrl: round(expectedRevenue),
      estimatedRoiPercent: round(roi * 100),
      validationCostBrl: round(validationCost),
      probabilityPercent: round(probability),
      maxLossBrl: round(validationCost),
      riskLevel: validationCost <= risk * 0.25 ? "baixo" : validationCost <= risk * 0.6 ? "moderado" : "alto",
      assumptions: { cpcBrl: route.cpc, conversionRate: route.conversion, friction: route.friction, ticketBrl }
    };
  });
}

module.exports = { simulateRoutes, ROUTES };
