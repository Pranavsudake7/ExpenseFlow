const { z } = require('zod');

const createAccountSchema = z.object({
  name: z.string().min(1, 'Account name is required').max(50, 'Account name must be at most 50 characters'),
  type: z.enum(['cash', 'bank_account', 'credit_card', 'wallet', 'savings'], {
    required_error: 'Account type is required',
    invalid_type_error: 'Invalid account type',
  }),
  balance: z.number({ invalid_type_error: 'Balance must be a number' }).optional().default(0),
  description: z.string().max(200, 'Description must be at most 200 characters').optional(),
});

const updateAccountSchema = createAccountSchema.partial();

module.exports = { createAccountSchema, updateAccountSchema };
