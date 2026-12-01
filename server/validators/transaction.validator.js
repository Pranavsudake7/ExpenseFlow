const { z } = require('zod');

const createTransactionSchema = z.object({
  type: z.enum(['income', 'expense'], {
    required_error: 'Type is required',
    invalid_type_error: 'Type must be either income or expense',
  }),
  amount: z.coerce
    .number({ required_error: 'Amount is required', invalid_type_error: 'Amount must be a number' })
    .positive('Amount must be positive'),
  category: z
    .string({ required_error: 'Category is required' })
    .min(1, 'Category is required'),
  account: z.string().optional().or(z.literal('')),
  note: z.string().max(500, 'Note must be at most 500 characters').optional().default(''),
  date: z.preprocess(
    (val) => (!val ? new Date() : new Date(val)),
    z.date({ invalid_type_error: 'Invalid date' }).default(() => new Date())
  ),
  attachment: z.string().url('Attachment must be a valid URL').optional().or(z.literal('')),
  isRecurring: z.boolean().optional().default(false),
});

const updateTransactionSchema = z.object({
  type: z.enum(['income', 'expense'], {
    invalid_type_error: 'Type must be either income or expense',
  }).optional(),
  amount: z.coerce.number().positive('Amount must be positive').optional(),
  category: z.string().min(1, 'Category is required').optional(),
  account: z.string().optional().or(z.literal('')),
  note: z.string().max(500, 'Note must be at most 500 characters').optional(),
  date: z.preprocess(
    (val) => (!val ? undefined : new Date(val)),
    z.date({ invalid_type_error: 'Invalid date' }).optional()
  ),
  attachment: z.string().url('Attachment must be a valid URL').optional().or(z.literal('')),
  isRecurring: z.boolean().optional(),
});

const queryTransactionSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100, 'Limit must be at most 100').optional().default(10),
  type: z.enum(['income', 'expense']).optional(),
  category: z.string().optional(),
  account: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  minAmount: z.coerce.number().optional(),
  maxAmount: z.coerce.number().optional(),
  search: z.string().optional(),
  sort: z.string().optional().default('-date'),
});

module.exports = { createTransactionSchema, updateTransactionSchema, queryTransactionSchema };
