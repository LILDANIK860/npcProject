const { db } = require("../config/db");

const SELECT_WITH_PROJECT = `
  SELECT t.id,
         t.name,
         t.description,
         t.submission_date,
         t.create_date,
         t.project_id,
         p.name AS project_name
    FROM tasks t
    JOIN projects p ON p.id = t.project_id
`;

const SORT_COLUMNS = {
  id: "t.id",
  name: "t.name",
  description: "t.description",
  submission_date: "t.submission_date",
  create_date: "t.create_date",
  project_id: "t.project_id",
  project_name: "p.name"
};

function buildFilters({ search, projectId }) {
  const conditions = [];
  const params = {};

  if (projectId) {
    conditions.push("t.project_id = $/projectId/");
    params.projectId = projectId;
  }

  if (search) {
    conditions.push(
      "(t.name ILIKE $/search/ OR t.description ILIKE $/search/ OR p.name ILIKE $/search/)"
    );
    params.search = search;
  }

  return {
    where: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "",
    params
  };
}

async function findPage({ limit, offset, sortColumn, sortDir, search, projectId }) {
  const { where, params } = buildFilters({ search, projectId });
  const pageParams = { ...params, limit, offset };

  return db.task(async (tx) => {
    const [rows, totalRow] = await Promise.all([
      tx.any(
        `${SELECT_WITH_PROJECT}
          ${where}
         ORDER BY ${sortColumn} ${sortDir}, t.id ASC
         LIMIT $/limit/ OFFSET $/offset/`,
        pageParams
      ),
      tx.one(
        `SELECT COUNT(*)::int AS total
           FROM tasks t
           JOIN projects p ON p.id = t.project_id
           ${where}`,
        params
      )
    ]);

    return { rows, total: totalRow.total };
  });
}

async function findById(id) {
  return db.oneOrNone(`${SELECT_WITH_PROJECT} WHERE t.id = $1`, [id]);
}

async function create(data) {
  const { id } = await db.one(
    `INSERT INTO tasks (name, description, submission_date, project_id)
     VALUES ($/name/, $/description/, $/submission_date/, $/project_id/)
     RETURNING id`,
    data
  );
  return findById(id);
}

async function update(id, data) {
  const row = await db.oneOrNone(
    `UPDATE tasks
        SET name = $/name/,
            description = $/description/,
            submission_date = $/submission_date/,
            project_id = $/project_id/
      WHERE id = $/id/
      RETURNING id`,
    { ...data, id }
  );
  // null -> контроллер вернёт 404
  return row ? findById(row.id) : null;
}

async function remove(id) {
  const result = await db.result("DELETE FROM tasks WHERE id = $1", [id]);
  return result.rowCount > 0;
}

module.exports = {
  SORT_COLUMNS,
  findPage,
  findById,
  create,
  update,
  remove
};
