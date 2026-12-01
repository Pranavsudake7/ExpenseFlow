const catchAsync = require('../utils/catchAsync');
const { successResponse } = require('../utils/response');
const budgetService = require('../services/budget.service');

const create = catchAsync(async (req, res) => {
  const budget = await budgetService.create(req.user.id, req.body);
  res.status(201).json(successResponse(budget, 'Budget created successfully'));
});

const getAll = catchAsync(async (req, res) => {
  const { month, year } = req.query;
  const budgets = await budgetService.getAll(req.user.id, month, year);
  res.status(200).json(successResponse(budgets, 'Budgets retrieved successfully'));
});

const getById = catchAsync(async (req, res) => {
  const budget = await budgetService.getById(req.user.id, req.params.id);
  res.status(200).json(successResponse(budget, 'Budget retrieved successfully'));
});

const update = catchAsync(async (req, res) => {
  const budget = await budgetService.update(req.user.id, req.params.id, req.body);
  res.status(200).json(successResponse(budget, 'Budget updated successfully'));
});

const remove = catchAsync(async (req, res) => {
  await budgetService.delete(req.user.id, req.params.id);
  res.status(200).json(successResponse(null, 'Budget deleted successfully'));
});

const getProgress = catchAsync(async (req, res) => {
  const { month, year } = req.query;
  const progress = await budgetService.getProgress(req.user.id, month, year);
  res.status(200).json(successResponse(progress, 'Budget progress retrieved successfully'));
});

module.exports = {
  create,
  getAll,
  getById,
  update,
  delete: remove,
  getProgress,
};
