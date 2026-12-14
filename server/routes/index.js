const express = require("express");
const projectRoutes = require("./projectRoutes");
const taskRoutes = require("./taskRoutes");
const statsRoutes = require("./statsRoutes");

const router = express.Router();

router.use("/projects", projectRoutes);
router.use("/tasks", taskRoutes);
router.use("/stats", statsRoutes);

module.exports = router;
