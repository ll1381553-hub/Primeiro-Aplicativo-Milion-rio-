const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");
const config = require("./config/apiKeys");
const { createStrategy, getCard } = require("./controllers/simulatorController");

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => res.json({ success: true, status: "ok" }));
app.post("/api/strategy", createStrategy);
app.get("/api/card/:cardId", getCard);

app.use((err, _req, res, _next) => {
  console.error(err.message);
  res.status(err.status || 500).json({
    success: false,
    error: err.status ? err.message : "Erro interno ao processar a simulação."
  });
});

app.listen(config.port, () => {
  console.log("Simulador disponível em " + config.baseUrl);
});

module.exports = app;
