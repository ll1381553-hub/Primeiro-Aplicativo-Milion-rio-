# AGENTS.md — Simulador de Dolarização Autônoma
## Versão Codex/ChatGPT para Desenvolvimento Colaborativo

---

## 1. RESUMO EXECUTIVO DO PROJETO

Você vai construir uma **plataforma de laboratório virtual de simulação** para **prestadores de serviço online brasileiros** (web designers, gestores de tráfego, editores, social media, arquitetos, consultores). 

O prestador **responde 10 perguntas** (incluindo seu RISCO PESSOAL — quanto de dinheiro aguenta perder validando) e a plataforma gera **6 cards executivos com simuladores interativos** onde ele testa TUDO antes de gastar um real em anúncio — diagnóstico com **slider de preço**, mapeamento com **calculadora de risco-retorno**, criativos com **score de conversão**, precificação com **simulador de impacto**, calendário com **recomendação de orçamento conservador**.

**Diferencial:** Não é educação (aulas sobre método). É **laboratório virtual** (testa sem risco antes de apostar real).

---

## 2. FLUXO VISUAL (O QUE O USUÁRIO VÊ)

### Tela 1: Formulário de 10 Perguntas + Risco Pessoal
\`\`\`
╔════════════════════════════════════════════╗
║ Simulador de Dolarização Autônoma          ║
║ Teste sua estratégia em laboratório ANTES  ║
║ de gastar um real em anúncio               ║
╠════════════════════════════════════════════╣
║ 1. Qual é seu serviço? [Dropdown]          ║
║ 2. Quanto você cobra? (R$) [Input]         ║
║ 3. Quantos clientes/mês? [Input]           ║
║ 4. Budget p/ testar essa mês? [Input]      ║
║ 5. Público-alvo no Brasil? [Drop]          ║
║ 6. Experiência com anúncios? [Sim/Não]     ║
║ 7. Prefere brasileiros ou gringos? [Drop]  ║
║ 8. Maior obstáculo agora? [Dropdown]       ║
║ 9. Maior MEDO em dolarizar? [Dropdown]     ║
║ 10. Quanto aguenta perder? [Drop]          ║
║    ⚠️ ISTO DEFINE TODA ESTRATÉGIA          ║
╠════════════════════════════════════════════╣
║    [SIMULAR ESTRATÉGIA AGORA]              ║
╚════════════════════════════════════════════╝
\`\`\`

### Tela 2: Painel com 6 Cards + Simuladores Interativos
\`\`\`
╔════════════════════════════════════════════════════╗
║      Simulação Personalizada                      ║
║   Teste Antes de Apostar Real                     ║
╠════════════════════════════════════════════════════╣
║ ┌──────────────┐ ┌──────────────┐ ┌────────────┐  ║
║ │ Diagnóstico  │ │ Mapeamento   │ │ 5 Criativos│  ║
║ │c/Simulador   │ │c/Risco-Retorn│ │c/Lab.Teste │  ║
║ │      🎚️      │ │      📊      │ │      📈      │  ║
║ └──────────────┘ └──────────────┘ └────────────┘  ║
║ ┌──────────────┐ ┌──────────────┐ ┌────────────┐  ║
║ │   Funil      │ │Precificação  │ │ Calendário │  ║
║ │c/Conversão   │ │c/Simulador   │ │c/Rota Test │  ║
║ │      📧      │ │      🎚️      │ │      📅      │  ║
║ └──────────────┘ └──────────────┘ └────────────┘  ║
╚════════════════════════════════════════════════════╝
\`\`\`

### Tela 3: Card Expandido com Simulador Interativo
\`\`\`
╔════════════════════════════════════════════╗
║ Diagnóstico de Laboratório Virtual     [X] ║
╠════════════════════════════════════════════╣
║ 🎚️ Simule seu preço em dólar:              ║
║                                            ║
║ [———————●———————————] (U$ 600 até U$ 1.400)║
║                                            ║
║ Preço: U$ 850 (R$ 4.675)                   ║
║ Clientes/mês: ~3                           ║
║ Faturamento: R$ 14.025/mês                 ║
║ Margem: 65%                                ║
║ Dias breakeven: ~7 (com R$ 300 budget)    ║
║ Pior cenário: -R$ 300 (você aguenta)      ║
║                                            ║
║ Sua recomendação:                          ║
║ Comece com U$ 850 (Balanço).               ║
║ 92% de confiança em 7 dias.                ║
║                                            ║
║ [COPIAR CONTEÚDO] [FECHAR]                 ║
╚════════════════════════════════════════════╝
\`\`\`

---

## 3. ENDPOINTS DA API (IMPLEMENTAR)

### POST /api/strategy
**Request:**
\`\`\`json
{
  "respostas": {
    "servico": "web-design",
    "preco_atual": 2000,
    "clientes_mensais": 8,
    "budget_mensal": 300,
    "publico_target": "pmes",
    "tem_experiencia": true,
    "preferencia_publico": "brasileiros",
    "maior_obstaculo": "preco",
    "maior_medo": "perder-budget",
    "risco_aguenta": "moderado",
    "risco_maximo": 400
  }
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "simulation": {
    "estrategiaId": "sim_a1b2c3d4",
    "cards": [...],
    "respostas": {...},
    "simulacoes": {
      "priceTable": [...],
      "routes": [...]
    }
  }
}
\`\`\`

### GET /api/card/:cardId
**Request:**
\`\`\`
GET /api/card/diagnostico?contexto={JSON com 10 respostas + risco}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "expanded": {
    "cardId": "diagnostico",
    "titulo": "Diagnóstico de Laboratório Virtual com 5 Cenários",
    "conteudo": "[Texto completo pronto copiar/colar]",
    "editavel": true,
    "temSimulador": true
  }
}
\`\`\`

---

## 4. CONFIGURAÇÃO .env

\`\`\`bash
# OpenAI API
OPENAI_API_KEY=sk-[sua-chave]
OPENAI_MODEL=gpt-4-turbo

# Servidor
PORT=3000
NODE_ENV=development
BASE_URL=http://localhost:3000

# Câmbio e Imposto
TAX_RATE_BR=0.15
EXCHANGE_RATE_USD=5.5
EXCHANGE_RATE_EUR=6.0
\`\`\`

---

## 5. ESTRUTURA DE ARQUIVOS

\`\`\`
simulador-dolarizacao-viva/
├── CLAUDE.md
├── AGENTS.md
├── package.json
├── .env (não commitar)
├── server.js
│
├── config/
│   ├── apiKeys.js
│   └── systemPrompt.js         # ⭐ CRÍTICO: prompt da IA com contexto simulador
│
├── controllers/
│   └── simulatorController.js  # ⭐ Integra IA + simuladores
│
├── simulators/                 # ⭐ CORAÇÃO: motores de cálculo
│   ├── priceSimulator.js       # Calcula margem, imposto, breakeven, etc.
│   └── routeSimulator.js       # Simula cada rota com risco-retorno
│
├── public/
│   ├── index.html              # Formulário + painel
│   ├── styles.css              # Design + suporte para sliders
│   └── app.js                  # Interatividade + simuladores
│
└── data/ (opcional)
    └── exemplos.json
\`\`\`

---

## 6. PROMPT DA IA (systemPrompt.js)

Este arquivo contém as instruções que definem como a IA gera recomendações com contexto de LABORATÓRIO VIRTUAL.

**Princípios-chave:**
1. Personaliza total baseado em risco pessoal (Q10).
2. Justifica cada recomendação com números (% chance, R$ risco, dias validação).
3. Sempre inclui "pior cenário" quantificado.
4. Sempre oferece caminho de pivô ("se rota 1 não funcionar, rota 2 está pronta").
5. Retorna texto puro (pronto copiar/colar).
6. Nunca esconde limitações ("chat-only", "menor volume", etc.).

---

## 7. CHECKLIST DE IMPLEMENTAÇÃO

1. ✅ Criar \`.env\` com chave da OpenAI API.
2. ✅ Implementar \`config/apiKeys.js\`.
3. ✅ Implementar \`config/systemPrompt.js\` (com contexto simulador).
4. ✅ Implementar \`simulators/priceSimulator.js\` (cálculos críticos).
5. ✅ Implementar \`simulators/routeSimulator.js\` (rotas + risco-retorno).
6. ✅ Implementar \`server.js\` (Express + endpoints).
7. ✅ Implementar \`controllers/simulatorController.js\` (IA + simuladores).
8. ✅ Implementar \`public/index.html\` (formulário + painel).
9. ✅ Implementar \`public/styles.css\` (design + sliders).
10. ✅ Implementar \`public/app.js\` (interatividade + simuladores).
11. ✅ Testar localmente: \`npm start\`.
12. ✅ Deploy: Vercel.

---

## 8. INSTRUÇÕES DE TESTE LOCAL

\`\`\`bash
# 1. Setup
cd simulador-dolarizacao-viva
echo "OPENAI_API_KEY=sk-..." > .env

# 2. Instalar dependências
npm install

# 3. Rodar servidor
npm start

# 4. Abrir http://localhost:3000

# 5. Testar 3 cenários:
# - Web Designer conservador
# - Editor de Vídeo agressivo
# - Gestor de Tráfego moderado

# 6. Validar:
# ✓ Painel renderiza em < 10s
# ✓ Simuladores funcionam (slider se mexe em tempo real)
# ✓ Recomendações são DIFERENTES por cenário
# ✓ Copiar/colar funciona
\`\`\`

---

## 9. VALIDAÇÕES CRÍTICAS

✓ **Simuladores são VIVOS?**
  - Slider de preço se mexe → números mudam em tempo real
  - Calculadora de risco → você insere budget → vê projeção
  - Não é tabela estática!

✓ **Risco pessoal define estratégia?**
  - Prestador disse R$ 100 de risco → recomendações conservadoras
  - Prestador disse R$ 800 de risco → recomendações agressivas
  - Sempre quantificado ("você aguenta, usa 50% do seu buffer")

✓ **Recomendações são DIFERENTES por perfil?**
  - Teste com 3 cenários diferentes
  - Se todas as recomendações forem iguais = prompt ruim

✓ **Calendário é ACIONÁVEL?**
  - Semana 1 termina com "primeira campanha rodando"
  - Não é "aprenda em 2 semanas"

---

## 10. DEPLOY

\`\`\`bash
npm install -g vercel
vercel login
vercel --prod
\`\`\`

URL pública: https://simulador-dolarizacao-viva.vercel.app

---

**FIM DE AGENTS.MD**

Proximi: config → simulators → server → frontend. Boa sorte!