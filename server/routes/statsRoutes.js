const express = require('express');
const controller = require('../controllers/statsController');
const asyncHandler = require('../middlewares/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(controller.summary));

module.exports = router;
