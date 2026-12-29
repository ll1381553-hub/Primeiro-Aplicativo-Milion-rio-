# Simulador de Dolarização Autônoma

Laboratório virtual para prestadores de serviço brasileiros simularem preço, risco, rotas de mercado, criativos, funil e um plano de validação de 30 dias antes de investir em anúncios.

## Requisitos

- Node.js 18 ou superior
- npm

## Instalação local

Entre nesta pasta e instale as dependências:

```bash
npm install
```

Copie o arquivo de exemplo para criar sua configuração local:

```bash
cp .env.example .env
```

No Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Edite o arquivo `.env`. **Não compartilhe nem envie sua chave privada para o GitHub.** O arquivo já está protegido pelo `.gitignore`.

## Executar sem chave de API

A aplicação funciona em **modo demonstração** sem chave OpenAI. Basta manter `OPENAI_API_KEY=` vazio no arquivo `.env` e iniciar:

```bash
npm start
```

Acesse http://localhost:3000.

Nesse modo, os cálculos locais de preço e rotas funcionam, e a recomendação textual é simplificada. A geração de análises completas por IA fica indisponível até configurar uma chave OpenAI válida.

## Ativar geração com IA (opcional)

Crie uma chave na plataforma oficial da OpenAI e informe-a somente no arquivo local `.env`:

```env
OPENAI_API_KEY=sua_chave_real
OPENAI_MODEL=gpt-4-turbo
```

A API pode ter custos de uso separados da assinatura do ChatGPT. Consulte os preços e limites atuais antes de ativá-la.

## Verificações

```bash
npm test
```

Com o servidor iniciado, verifique a saúde da API:

```bash
curl http://localhost:3000/api/health
```

Resposta esperada:

```json
{"success":true,"status":"ok"}
```

## Endpoints

- `GET /api/health` — estado do servidor.
- `POST /api/strategy` — recebe as respostas do questionário e retorna simulações e cards.
- `GET /api/card/:cardId` — retorna os metadados de um card.

## Importante sobre as projeções

CPC, conversão, atrito, churn, impostos e câmbio são premissas configuráveis/heurísticas para simulação, não garantias nem cotações ou benchmarks de mercado. Valide os números com dados reais antes de comprometer dinheiro. O limite de risco informado deve ser tratado como teto, não como meta de gasto.

## Estrutura

- `config/` — configuração e prompt do sistema.
- `controllers/` — endpoints e orquestração.
- `simulators/` — cálculos locais de preço e rotas.
- `public/` — interface web.
- `tests/` — testes automatizados.
