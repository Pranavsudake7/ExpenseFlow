const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { protect } = require('../middleware/auth');
const validate = require('../validators/validate');
const {
  createCategorySchema,
  updateCategorySchema,
} = require('../validators/category.validator');

router.use(protect);

router.get('/', categoryController.getAll);
router.get('/:id', categoryController.getById);
router.post('/', validate(createCategorySchema), categoryController.create);
router.put('/:id', validate(updateCategorySchema), categoryController.update);
router.delete('/:id', categoryController.delete);

module.exports = router;
