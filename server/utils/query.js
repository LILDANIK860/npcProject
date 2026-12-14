const ApiError = require("./ApiError");

const MAX_LIMIT = 100;

function parsePagination(query = {}, { defaultLimit = 20 } = {}) {
  const limit = query.limit === undefined ? defaultLimit : Number(query.limit);
  const offset = query.offset === undefined ? 0 : Number(query.offset);

  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    throw new ApiError(400, `Параметр limit должен быть целым числом от 1 до ${MAX_LIMIT}`);
  }
  if (!Number.isInteger(offset) || offset < 0) {
    throw new ApiError(400, "Параметр offset должен быть неотрицательным целым числом");
  }

  return { limit, offset };
}

function parseSorting(query = {}, allowedColumns, defaultColumn) {
  const requested = query.sort;
  const column = Object.prototype.hasOwnProperty.call(allowedColumns, requested)
    ? allowedColumns[requested]
    : allowedColumns[defaultColumn];

  const dir = String(query.dir || "asc").toLowerCase() === "desc" ? "DESC" : "ASC";
  return { column, dir };
}

function parseSearch(query = {}) {
  if (query.search === undefined || query.search === null) return null;
  if (typeof query.search !== "string") {
    throw new ApiError(400, "Параметр search должен быть строкой");
  }

  const search = query.search.trim();
  if (!search) return null;
  if (search.length > 100) {
    throw new ApiError(400, "Поисковая строка не должна превышать 100 символов");
  }

  
  return `%${search.replace(/[%_\\]/g, "\\$&")}%`;
}

function parseId(value, label = "id") {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, `Некорректный идентификатор: ${label}`);
  }
  return id;
}

module.exports = { parsePagination, parseSorting, parseSearch, parseId };
