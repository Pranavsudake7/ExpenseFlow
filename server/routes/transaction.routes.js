const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transaction.controller');
const { protect } = require('../middleware/auth');
const validate = require('../validators/validate');
const {
  createTransactionSchema,
  updateTransactionSchema,
  queryTransactionSchema,
} = require('../validators/transaction.validator');

router.use(protect);

router.get('/', validate(queryTransactionSchema, 'query'), transactionController.getAll);
router.get('/export', transactionController.exportCsv);
router.get('/:id', transactionController.getById);
router.post('/', validate(createTransactionSchema), transactionController.create);
router.put('/:id', validate(updateTransactionSchema), transactionController.update);
router.delete('/:id', transactionController.delete);

module.exports = router;
