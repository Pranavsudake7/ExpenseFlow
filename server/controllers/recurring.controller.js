const catchAsync = require('../utils/catchAsync');
const { successResponse } = require('../utils/response');
const recurringService = require('../services/recurring.service');

const create = catchAsync(async (req, res) => {
  const recurring = await recurringService.create(req.user.id, req.body);
  res.status(201).json(successResponse(recurring, 'Recurring transaction created successfully'));
});

const getAll = catchAsync(async (req, res) => {
  const recurrings = await recurringService.getAll(req.user.id);
  res.status(200).json(successResponse(recurrings, 'Recurring transactions retrieved successfully'));
});

const getById = catchAsync(async (req, res) => {
  const recurring = await recurringService.getById(req.user.id, req.params.id);
  res.status(200).json(successResponse(recurring, 'Recurring transaction retrieved successfully'));
});

const update = catchAsync(async (req, res) => {
  const recurring = await recurringService.update(req.user.id, req.params.id, req.body);
  res.status(200).json(successResponse(recurring, 'Recurring transaction updated successfully'));
});

const remove = catchAsync(async (req, res) => {
  await recurringService.delete(req.user.id, req.params.id);
  res.status(200).json(successResponse(null, 'Recurring transaction deleted successfully'));
});

module.exports = {
  create,
  getAll,
  getById,
  update,
  delete: remove,
};
