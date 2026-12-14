const { createProxyMiddleware } = require("http-proxy-middleware");

// Проксируем на API только /api, чтобы не перехватывать SPA-маршруты и HMR-сокет /ws.
module.exports = function (app) {
  app.use(
    "/api",
    createProxyMiddleware({
      target: "http://localhost:3000",
      changeOrigin: false
    })
  );
};
