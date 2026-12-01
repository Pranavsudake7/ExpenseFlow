const express = require('express');
const { protect } = require('../middleware/auth');
const aiController = require('../controllers/ai.controller');

const router = express.Router();

router.use(protect);

router.post('/chat', aiController.chat);
router.get('/suggestions', aiController.getSuggestions);

module.exports = router;
