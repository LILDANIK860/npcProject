const pgPromise = require('pg-promise');
const config = require('./index');

const pgp = pgPromise({
  error(err, e) {
    if (e && e.query) {
      console.error("[db]", e.query.replace(/\s+/g, " ").trim().slice(0, 300));
    }
    console.error("[db]", err.message);
  }
});

// DATE отдаём строкой, иначе дата уезжает на день из-за часового пояса
pgp.pg.types.setTypeParser(1082, (v) => v);
// NUMERIC по умолчанию приходит строкой
pgp.pg.types.setTypeParser(1700, (v) => (v === null ? null : Number(v)));

const db = pgp(config.databaseUrl || config.database);

module.exports = { db, pgp };
