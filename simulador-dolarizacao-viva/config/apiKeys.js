const dotenv = require("dotenv");
dotenv.config();

const config = {
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  openaiModel: process.env.OPENAI_MODEL || "gpt-4-turbo",
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || "development",
  baseUrl: process.env.BASE_URL || "http://localhost:3000",
  taxRateBr: Number(process.env.TAX_RATE_BR ?? 0.15),
  exchangeRateUsd: Number(process.env.EXCHANGE_RATE_USD || 5.5),
  exchangeRateEur: Number(process.env.EXCHANGE_RATE_EUR || 6.0)
};

module.exports = config;
