const OpenAI = require("openai");
const { v4: uuidv4 } = require("uuid");
const config = require("../config/apiKeys");
const SYSTEM_PROMPT = require("../config/systemPrompt");
const { simulatePrice } = require("../simulators/priceSimulator");
const { simulateRoutes } = require("../simulators/routeSimulator");

const CARD_DEFS = [
  { id: "diagnostico", titulo: "Diagnóstico", descricao: "Posicionamento, preço e limites de risco.", simulator: "price" },
  { id: "mapeamento", titulo: "Mapeamento de mercado", descricao: "Compare quatro rotas de entrada.", simulator: "routes" },
  { id: "criativos", titulo: "5 criativos de teste", descricao: "Ângulos de mensagem para validar sua oferta.", simulator: "score" },
  { id: "funil", titulo: "Funil de conversão", descricao: "Da primeira conversa ao fechamento.", simulator: "funnel" },
  { id: "precificacao", titulo: "Precificação", descricao: "Teste preço, margem e impacto no resultado.", simulator: "price" },
  { id: "calendario", titulo: "Calendário de 30 dias", descricao: "Plano acionável com orçamento protegido.", simulator: "calendar" }
];

function normalizeAnswers(raw = {}) {
  const a = { ...raw };
  const required = ["servico", "preco_atual", "clientes_mensais", "budget_mensal", "publico_target", "tem_experiencia", "preferencia_publico", "maior_obstaculo", "maior_medo", "risco_aguenta", "risco_maximo"];
  const missing = required.filter(k => a[k] === undefined || a[k] === null || a[k] === "");
  if (missing.length) {
    const error = new Error("Responda todos os campos obrigatórios: " + missing.join(", "));
    error.status = 400;
    throw error;
  }
  for (const k of ["preco_atual", "clientes_mensais", "budget_mensal", "risco_maximo"]) {
    a[k] = Number(a[k]);
    if (!Number.isFinite(a[k]) || a[k] < 0) {
      const error = new Error("Valor inválido em " + k);
      error.status = 400;
      throw error;
    }
  }
  if (a.risco_maximo > a.budget_mensal && a.budget_mensal > 0) {
    a.risco_maximo = Math.min(a.risco_maximo, a.budget_mensal);
  }
  return a;
}

async function generateWithAI(answers, price, routes) {
  if (!config.openaiApiKey) {
    return "Modo demonstração: configure OPENAI_API_KEY no arquivo .env para gerar uma análise com IA.\n\n" +
      "Seu perfil de risco é " + answers.risco_aguenta + " e seu limite declarado é R$ " + answers.risco_maximo.toFixed(2) +
      ". Comece com um teste limitado a R$ " + Math.min(answers.risco_maximo * 0.25, answers.budget_mensal).toFixed(2) +
      ". Priorize validar oferta, portfólio e abordagem antes de ampliar anúncios.\n\n" +
      "Pior cenário financeiro do teste inicial: perda de até R$ " + Math.min(answers.risco_maximo * 0.25, answers.budget_mensal).toFixed(2) +
      ". Se não houver conversas qualificadas após o volume planejado, pause e ajuste público ou mensagem antes de investir novamente.";
  }
  const client = new OpenAI({ apiKey: config.openaiApiKey });
  const completion = await client.chat.completions.create({
    model: config.openaiModel,
    temperature: 0.55,
    max_tokens: 1500,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: JSON.stringify({ respostas: answers, simulacaoPreco: price, rotas: routes }) }
    ]
  });
  return completion.choices?.[0]?.message?.content || "Não foi possível gerar a recomendação.";
}

async function createStrategy(req, res, next) {
  try {
    const answers = normalizeAnswers(req.body?.respostas || {});
    const priceTable = [600, 850, 1100, 1400].map(priceUsd =>
      simulatePrice({ ...answers, priceUsd })
    );
    const selectedPrice = simulatePrice({ ...answers, priceUsd: 850 });
    const routes = simulateRoutes(answers);
    const recommendation = await generateWithAI(answers, selectedPrice, routes);
    const cards = CARD_DEFS.map(card => ({ ...card }));
    const simulation = {
      estrategiaId: "sim_" + uuidv4().slice(0, 8),
      cards, respostas: answers,
      simulacoes: { priceTable, routes, selectedPrice },
      recommendation
    };
    res.json({ success: true, simulation });
  } catch (error) { next(error); }
}

function getCard(req, res, next) {
  try {
    const card = CARD_DEFS.find(c => c.id === req.params.cardId);
    if (!card) return res.status(404).json({ success: false, error: "Card não encontrado." });
    let contexto = {};
    if (req.query.contexto) {
      try { contexto = JSON.parse(req.query.contexto); }
      catch { return res.status(400).json({ success: false, error: "Parâmetro contexto deve ser JSON válido." }); }
    }
    const expanded = {
      cardId: card.id, titulo: card.titulo, conteudo: card.descricao,
      editavel: true, temSimulador: true, tipoSimulador: card.simulator,
      contexto
    };
    res.json({ success: true, expanded });
  } catch (error) { next(error); }
}

module.exports = { createStrategy, getCard, normalizeAnswers, CARD_DEFS };
