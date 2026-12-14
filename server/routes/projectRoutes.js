const express = require("express");
const controller = require("../controllers/projectController");
const asyncHandler = require("../middlewares/asyncHandler");

const router = express.Router();

router.get("/", asyncHandler(controller.list));
router.get("/options", asyncHandler(controller.options));

router.post("/", asyncHandler(controller.create));
router.get("/:id", asyncHandler(controller.getById));
router.put("/:id", asyncHandler(controller.update));
router.delete("/:id", asyncHandler(controller.remove));

module.exports = router;
