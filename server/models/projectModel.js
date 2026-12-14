const { db } = require("../config/db");

const PROJECT_COLUMNS = "id, name, description, members_count, create_date";

const SORT_COLUMNS = {
  id: "id",
  name: "name",
  description: "description",
  members_count: "members_count",
  create_date: "create_date"
};

function buildFilters(search) {
  if (!search) return { where: "", params: {} };
  return {
    where: "WHERE (name ILIKE $/search/ OR description ILIKE $/search/)",
    params: { search }
  };
}

async function findPage({ limit, offset, sortColumn, sortDir, search }) {
  const { where, params } = buildFilters(search);
  const pageParams = { ...params, limit, offset };

  return db.task(async (t) => {
    const [rows, totalRow] = await Promise.all([
      t.any(
        `SELECT ${PROJECT_COLUMNS}
           FROM projects
           ${where}
          ORDER BY ${sortColumn} ${sortDir}, id ASC
          LIMIT $/limit/ OFFSET $/offset/`,
        pageParams
      ),
      t.one(`SELECT COUNT(*)::int AS total FROM projects ${where}`, params)
    ]);

    return { rows, total: totalRow.total };
  });
}

async function findOptions() {
  return db.any("SELECT id, name FROM projects ORDER BY name ASC");
}

async function findById(id) {
  return db.oneOrNone(`SELECT ${PROJECT_COLUMNS} FROM projects WHERE id = $1`, [id]);
}

async function create(data) {
  return db.one(
    `INSERT INTO projects (name, description, members_count)
     VALUES ($/name/, $/description/, $/members_count/)
     RETURNING ${PROJECT_COLUMNS}`,
    data
  );
}

async function update(id, data) {
  return db.oneOrNone(
    `UPDATE projects
        SET name = $/name/,
            description = $/description/,
            members_count = $/members_count/
      WHERE id = $/id/
      RETURNING ${PROJECT_COLUMNS}`,
    { ...data, id }
  );
}

async function remove(id) {
  const result = await db.result("DELETE FROM projects WHERE id = $1", [id]);
  return result.rowCount > 0;
}

module.exports = {
  SORT_COLUMNS,
  findPage,
  findOptions,
  findById,
  create,
  update,
  remove
};
