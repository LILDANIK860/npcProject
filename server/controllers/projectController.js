const projectModel = require("../models/projectModel");
const { parsePagination, parseSorting, parseSearch, parseId } = require("../utils/query");
const { Validator } = require("../utils/validation");
const ApiError = require("../utils/ApiError");

function validateProject(body) {
  const source = body && typeof body === "object" ? body : {};
  return new Validator()
    .string("name", "Название", source.name, { max: 100 })
    .string("description", "Описание", source.description, { max: 600 })
    .integer("members_count", "Количество участников", source.members_count, { min: 1, max: 10_000 })
    .done();
}

async function list(req, res) {
  const pagination = parsePagination(req.query);
  const sorting = parseSorting(req.query, projectModel.SORT_COLUMNS, "create_date");
  const search = parseSearch(req.query);

  const { rows, total } = await projectModel.findPage({
    ...pagination,
    sortColumn: sorting.column,
    sortDir: sorting.dir,
    search
  });

  res.json({
    data: rows,
    total,
    limit: pagination.limit,
    offset: pagination.offset
  });
}

async function options(req, res) {
  const projects = await projectModel.findOptions();
  res.json({ data: projects });
}

async function getById(req, res) {
  const id = parseId(req.params.id);
  const project = await projectModel.findById(id);
  if (!project) throw new ApiError(404, "Проект не найден");

  res.json({ data: project });
}

async function create(req, res) {
  const payload = validateProject(req.body);
  const project = await projectModel.create(payload);

  res.status(201).location(`/api/projects/${project.id}`).json({ data: project });
}

async function update(req, res) {
  const id = parseId(req.params.id);
  const payload = validateProject(req.body);
  const project = await projectModel.update(id, payload);
  if (!project) throw new ApiError(404, "Проект не найден");

  res.json({ data: project });
}

async function remove(req, res) {
  const id = parseId(req.params.id);
  const deleted = await projectModel.remove(id);
  if (!deleted) throw new ApiError(404, "Проект не найден");

  res.status(204).end();
}

module.exports = { list, options, getById, create, update, remove };
