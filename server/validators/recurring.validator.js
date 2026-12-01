const { z } = require('zod');

const createRecurringSchema = z.object({
  type: z.enum(['income', 'expense'], {
    required_error: 'Type is required',
    invalid_type_error: 'Type must be either income or expense',
  }),
  amount: z.preprocess(
    (val) => (val === '' || val === undefined ? undefined : Number(val)),
    z.number({ required_error: 'Amount is required' }).positive('Amount must be positive')
  ),
  category: z.string().min(1, 'Category is required'),
  account: z.string().optional().or(z.literal('')),
  note: z.string().max(500, 'Note must be at most 500 characters').optional().default(''),
  frequency: z.enum(['daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly'], {
    required_error: 'Frequency is required',
    invalid_type_error: 'Frequency must be daily, weekly, biweekly, monthly, quarterly, or yearly',
  }),
  startDate: z.coerce.date({ required_error: 'Start date is required', invalid_type_error: 'Invalid start date' }),
  endDate: z.preprocess(
    (val) => (val === '' || val === undefined || val === null ? undefined : val),
    z.coerce.date({ invalid_type_error: 'Invalid end date' }).optional()
  ),
});

const updateRecurringSchema = createRecurringSchema.partial().extend({
  isActive: z.boolean().optional(),
});

module.exports = { createRecurringSchema, updateRecurringSchema };
