const express = require('express');
const router = express.Router();
const accountController = require('../controllers/account.controller');
const { protect } = require('../middleware/auth');
const validate = require('../validators/validate');
const {
  createAccountSchema,
  updateAccountSchema,
} = require('../validators/account.validator');

router.use(protect);

router.get('/', accountController.getAll);
router.get('/:id', accountController.getById);
router.post('/', validate(createAccountSchema), accountController.create);
router.put('/:id', validate(updateAccountSchema), accountController.update);
router.delete('/:id', accountController.delete);

module.exports = router;
