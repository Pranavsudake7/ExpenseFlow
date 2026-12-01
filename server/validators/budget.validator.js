const { z } = require('zod');

const createBudgetSchema = z.object({
  category: z.string().optional().default('overall'),
  amount: z.number({ required_error: 'Amount is required' }).positive('Amount must be positive'),
  month: z.number().int().min(1, 'Month must be between 1 and 12').max(12, 'Month must be between 1 and 12'),
  year: z.number().int().min(2020, 'Year must be at least 2020').max(2100, 'Year must be at most 2100'),
});

const updateBudgetSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
});

module.exports = { createBudgetSchema, updateBudgetSchema };
