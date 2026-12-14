const ApiError = require("../utils/ApiError");

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let status = 500;
  let message = "Внутренняя ошибка сервера";
  let details = null;

  if (error instanceof ApiError) {
    status = error.status;
    message = error.message;
    details = error.details;
  } else if (error.type === "entity.parse.failed") {
    status = 400;
    message = "Некорректный JSON в теле запроса";
  } else if (error.code === "23505") {
    // unique violation
    status = 409;
    if (error.constraint === "projects_name_key") {
      message = "Проект с таким названием уже существует";
      details = { name: message };
    } else {
      message = "Запись с такими данными уже существует";
    }
  } else if (error.code === "23503") {
    // foreign key
    status = 400;
    message = "Связанная запись не найдена (проверьте проект задачи)";
    details = { project_id: message };
  } else if (error.code === "23514") {
    status = 400;
    if (error.constraint === "tasks_dates_check") {
      message = "Дата сдачи задачи не может быть раньше даты её создания";
      details = { submission_date: message };
    } else {
      message = "Данные нарушают ограничения базы данных";
    }
  } else if (error.code === "22P02") {
    status = 400;
    message = "Некорректный формат переданных данных";
  } else if (error.code === "22003") {
    status = 400;
    message = "Число вне допустимого диапазона";
  }

  if (status >= 500) console.error("[server]", error);

  res.status(status).json({
    error: {
      message,
      ...(details ? { details } : {})
    }
  });
}

module.exports = errorHandler;
