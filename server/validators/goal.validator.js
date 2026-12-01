const { z } = require('zod');

const createGoalSchema = z.object({
  name: z.string().min(1, 'Goal name is required').max(100, 'Goal name must be at most 100 characters'),
  targetAmount: z.number({ required_error: 'Target amount is required' }).min(1, 'Target amount must be at least 1'),
  currentAmount: z.number().min(0, 'Current amount cannot be negative').optional().default(0),
  targetDate: z.coerce.date({ invalid_type_error: 'Invalid target date' }).optional(),
  description: z.string().max(500, 'Description must be at most 500 characters').optional(),
});

const updateGoalSchema = createGoalSchema.partial();

const addFundsSchema = z.object({
  amount: z.number({ required_error: 'Amount is required' }).positive('Amount must be positive'),
});

module.exports = { createGoalSchema, updateGoalSchema, addFundsSchema };
