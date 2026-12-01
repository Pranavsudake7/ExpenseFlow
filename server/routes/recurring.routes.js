const express = require('express');
const router = express.Router();
const recurringController = require('../controllers/recurring.controller');
const { protect } = require('../middleware/auth');
const validate = require('../validators/validate');
const {
  createRecurringSchema,
  updateRecurringSchema,
} = require('../validators/recurring.validator');

router.use(protect);

router.get('/', recurringController.getAll);
router.get('/:id', recurringController.getById);
router.post('/', validate(createRecurringSchema), recurringController.create);
router.put('/:id', validate(updateRecurringSchema), recurringController.update);
router.delete('/:id', recurringController.delete);

module.exports = router;
