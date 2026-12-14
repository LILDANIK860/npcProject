require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT, 10) || 5000,

  database: {
    host: process.env.PGHOST || "localhost",
    port: parseInt(process.env.PGPORT, 10) || 5432,
    database: process.env.PGDATABASE || "project_dashboard",
    user: process.env.PGUSER || "postgres",
    password: process.env.PGPASSWORD || "",
    max: parseInt(process.env.PGPOOL_MAX, 10) || 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000
  },

  // если задан DATABASE_URL, он важнее отдельных PG* переменных
  databaseUrl: process.env.DATABASE_URL || null,

  clientOrigins: (process.env.CLIENT_ORIGIN || "http://localhost:3000,http://127.0.0.1:3000")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean)
};

module.exports = config;
