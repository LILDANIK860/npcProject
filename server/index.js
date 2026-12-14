const app = require("./app");
const config = require("./config");
const { db, pgp } = require("./config/db");

let server;
let closing = false;

async function start() {
  
  const conn = await db.connect();
  conn.done();
  console.log("[server] бд работает");

  server = app.listen(config.port, () => {
    console.log(`[server] API запущен: http://localhost:${config.port}/api`);
  });

  server.on("error", (err) => {
    console.error("[server] Не удалось запустить HTTP-сервер:", err.message);
    process.exitCode = 1;
    shutdown("server-error");
  });
}

function shutdown(signal) {
  if (closing) return;
  closing = true;
  console.log(`[server] Получен сигнал ${signal}, завершаю работу...`);

  const finish = () => {
    pgp.end();
    process.exit(process.exitCode || 0);
  };

  if (!server) return finish();

  server.close(finish);
  
  setTimeout(finish, 10000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("unhandledRejection", (reason) => {
  console.error("[server] Необработанная ошибка Promise:", reason);
});

start().catch((err) => {
  console.error("[server] Не удалось подключиться к PostgreSQL:", err.message);
  pgp.end();
  process.exit(1);
});
