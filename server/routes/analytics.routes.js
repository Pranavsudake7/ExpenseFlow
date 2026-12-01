const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/summary', analyticsController.summary);
router.get('/trends', analyticsController.trends);
router.get('/categories', analyticsController.categories);
router.get('/accounts', analyticsController.accounts);

module.exports = router;
