const statsModel = require("../models/statsModel");

async function summary(req, res) {
  const stats = await statsModel.getSummary();
  res.json({ data: stats });
}

module.exports = { summary };
