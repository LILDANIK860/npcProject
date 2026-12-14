const { db } = require("../config/db");

async function getSummary() {
  return db.one(`
    SELECT
      (SELECT COUNT(*)::int FROM projects) AS projects_count,
      (SELECT COUNT(*)::int FROM tasks) AS tasks_count,
      (SELECT COALESCE(SUM(members_count), 0)::int FROM projects) AS members_total,
      (SELECT COUNT(*)::int
         FROM tasks
        WHERE submission_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days') AS tasks_soon,
      (SELECT MIN(submission_date)
         FROM tasks
        WHERE submission_date >= CURRENT_DATE) AS next_deadline
  `);
}

module.exports = { getSummary };
