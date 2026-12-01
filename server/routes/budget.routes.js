const express = require('express');
const router = express.Router();
const budgetController = require('../controllers/budget.controller');
const { protect } = require('../middleware/auth');
const validate = require('../validators/validate');
const {
  createBudgetSchema,
  updateBudgetSchema,
} = require('../validators/budget.validator');

router.use(protect);

router.get('/', budgetController.getAll);
router.get('/progress', budgetController.getProgress);
router.get('/:id', budgetController.getById);
router.post('/', validate(createBudgetSchema), budgetController.create);
router.put('/:id', validate(updateBudgetSchema), budgetController.update);
router.delete('/:id', budgetController.delete);

module.exports = router;
