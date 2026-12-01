const express = require('express');
const router = express.Router();
const goalController = require('../controllers/goal.controller');
const { protect } = require('../middleware/auth');
const validate = require('../validators/validate');
const {
  createGoalSchema,
  updateGoalSchema,
  addFundsSchema,
} = require('../validators/goal.validator');

router.use(protect);

router.get('/', goalController.getAll);
router.get('/:id', goalController.getById);
router.post('/', validate(createGoalSchema), goalController.create);
router.put('/:id', validate(updateGoalSchema), goalController.update);
router.delete('/:id', goalController.delete);
router.post('/:id/fund', validate(addFundsSchema), goalController.addFunds);

module.exports = router;
