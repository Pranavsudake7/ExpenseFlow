const { z } = require('zod');

const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(50, 'Category name must be at most 50 characters').trim(),
  type: z.enum(['income', 'expense'], {
    required_error: 'Category type is required',
    invalid_type_error: 'Type must be either income or expense',
  }),
  icon: z.string().optional(),
});

const updateCategorySchema = createCategorySchema.partial();

module.exports = { createCategorySchema, updateCategorySchema };
