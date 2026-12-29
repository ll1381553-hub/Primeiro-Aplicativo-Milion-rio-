const test = require("node:test");
const assert = require("node:assert/strict");
const { simulatePrice } = require("../simulators/priceSimulator");

test("simula preço e mantém valores financeiros não negativos", () => {
  const result = simulatePrice({
    preco_atual: 1000,
    clientes_mensais: 5,
    budget_mensal: 300,
    risco_maximo: 100,
    priceUsd: 850,
    exchangeRate: 5.5,
    taxRate: 0.15
  });
  assert.equal(result.priceUsd, 850);
  assert.equal(result.grossBrl, 4675);
  assert.equal(result.safeBudgetBrl, 100);
  assert.equal(result.worstCaseBrl, -100);
  assert.ok(result.marginPercent >= 0 && result.marginPercent <= 100);
  assert.ok(result.breakEvenDays >= 0);
});

test("retorna break-even nulo quando não há contribuição", () => {
  const result = simulatePrice({
    clientes_mensais: 0,
    budget_mensal: 0,
    risco_maximo: 0,
    priceUsd: 100,
    deliveryCostRate: 0.9,
    taxRate: 0.2
  });
  assert.equal(result.breakEvenDays, null);
});
