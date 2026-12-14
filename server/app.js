const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const config = require("./config");
const apiRoutes = require("./routes");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");

const app = express();
const isProd = process.env.NODE_ENV === "production";

app.use(helmet());
app.use(
  cors({
    origin: config.clientOrigins.includes("*") ? true : config.clientOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
  })
);
app.use(express.json({ limit: "200kb" }));
app.use(morgan(isProd ? "combined" : "dev"));
console.log(`server running in ${isProd ? "PROD" : "DEV"} version`);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api", apiRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
