const taskModel = require("../models/taskModel");
const { parsePagination, parseSorting, parseSearch, parseId } = require("../utils/query");
const { Validator, todayIso } = require("../utils/validation");
const ApiError = require("../utils/ApiError");

function validateTask(body) {
  const source = body && typeof body === "object" ? body : {};
  return new Validator()
    .string("name", "Название", source.name, { max: 100 })
    .string("description", "Описание", source.description, { max: 600 })
    .date("submission_date", "Дата сдачи", source.submission_date)
    .integer("project_id", "Проект", source.project_id, { min: 1, max: Number.MAX_SAFE_INTEGER })
    .done();
}

function parseProjectFilter(query) {
  const raw = query.projectId !== undefined ? query.projectId : query.project_id;
  if (raw === undefined || raw === "" || raw === null || raw === "null") return null;
  return parseId(raw, "projectId");
}

async function list(req, res) {
  const pagination = parsePagination(req.query, { defaultLimit: 50 });
  const sorting = parseSorting(req.query, taskModel.SORT_COLUMNS, "create_date");
  const search = parseSearch(req.query);
  const projectId = parseProjectFilter(req.query);

  const { rows, total } = await taskModel.findPage({
    ...pagination,
    sortColumn: sorting.column,
    sortDir: sorting.dir,
    search,
    projectId
  });

  res.json({
    data: rows,
    total,
    limit: pagination.limit,
    offset: pagination.offset
  });
}

async function getById(req, res) {
  const id = parseId(req.params.id);
  const task = await taskModel.findById(id);
  if (!task) throw new ApiError(404, "Задача не найдена");

  res.json({ data: task });
}

async function create(req, res) {
  const payload = validateTask(req.body);

  if (payload.submission_date < todayIso()) {
    throw new ApiError(400, "Проверьте заполнение полей", {
      submission_date: "Дата сдачи не может быть раньше сегодняшней"
    });
  }

  const task = await taskModel.create(payload);
  res.status(201).location(`/api/tasks/${task.id}`).json({ data: task });
}

async function update(req, res) {
  const id = parseId(req.params.id);
  const payload = validateTask(req.body);
  const task = await taskModel.update(id, payload);
  if (!task) throw new ApiError(404, "Задача не найдена");

  res.json({ data: task });
}

async function remove(req, res) {
  const id = parseId(req.params.id);
  const deleted = await taskModel.remove(id);
  if (!deleted) throw new ApiError(404, "Задача не найдена");

  res.status(204).end();
}

module.exports = { list, getById, create, update, remove };
