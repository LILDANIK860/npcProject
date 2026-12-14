const ApiError = require("../utils/ApiError");

module.exports = function notFound(req, res, next) {
  next(new ApiError(404, `Маршрут ${req.method} ${req.originalUrl} не найден`));
};
