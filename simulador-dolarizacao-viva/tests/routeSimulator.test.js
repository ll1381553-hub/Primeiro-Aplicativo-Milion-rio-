const test = require("node:test");
const assert = require("node:assert/strict");
const { simulateRoutes, ROUTES } = require("../simulators/routeSimulator");

test("compara as quatro rotas e respeita o teto de risco", () => {
  const result = simulateRoutes({
    budget_mensal: 500,
    risco_maximo: 120,
    preco_atual: 1000
  });
  assert.equal(result.length, 4);
  assert.equal(result.length, ROUTES.length);
  for (const route of result) {
    assert.ok(route.validationCostBrl <= 120);
    assert.ok(route.estimatedLeads >= 0);
    assert.ok(route.maxLossBrl >= 0);
  }
});

test("orçamento zero não projeta leads nem custo", () => {
  const result = simulateRoutes({
    budget_mensal: 0,
    risco_maximo: 0
  });
  for (const route of result) {
    assert.equal(route.estimatedLeads, 0);
    assert.equal(route.validationCostBrl, 0);
  }
});
