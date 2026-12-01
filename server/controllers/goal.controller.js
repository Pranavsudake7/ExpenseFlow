const catchAsync = require('../utils/catchAsync');
const { successResponse } = require('../utils/response');
const goalService = require('../services/goal.service');

const create = catchAsync(async (req, res) => {
  const goal = await goalService.create(req.user.id, req.body);
  res.status(201).json(successResponse(goal, 'Goal created successfully'));
});

const getAll = catchAsync(async (req, res) => {
  const goals = await goalService.getAll(req.user.id);
  res.status(200).json(successResponse(goals, 'Goals retrieved successfully'));
});

const getById = catchAsync(async (req, res) => {
  const goal = await goalService.getById(req.user.id, req.params.id);
  res.status(200).json(successResponse(goal, 'Goal retrieved successfully'));
});

const update = catchAsync(async (req, res) => {
  const goal = await goalService.update(req.user.id, req.params.id, req.body);
  res.status(200).json(successResponse(goal, 'Goal updated successfully'));
});

const remove = catchAsync(async (req, res) => {
  await goalService.delete(req.user.id, req.params.id);
  res.status(200).json(successResponse(null, 'Goal deleted successfully'));
});

const addFunds = catchAsync(async (req, res) => {
  const goal = await goalService.addFunds(req.user.id, req.params.id, req.body.amount);
  res.status(200).json(successResponse(goal, 'Funds added to goal successfully'));
});

module.exports = {
  create,
  getAll,
  getById,
  update,
  delete: remove,
  addFunds,
};
