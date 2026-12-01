const catchAsync = require('../utils/catchAsync');
const { successResponse } = require('../utils/response');
const accountService = require('../services/account.service');

const create = catchAsync(async (req, res) => {
  const account = await accountService.create(req.user.id, req.body);
  res.status(201).json(successResponse(account, 'Account created successfully'));
});

const getAll = catchAsync(async (req, res) => {
  const accounts = await accountService.getAll(req.user.id);
  res.status(200).json(successResponse(accounts, 'Accounts retrieved successfully'));
});

const getById = catchAsync(async (req, res) => {
  const account = await accountService.getById(req.user.id, req.params.id);
  res.status(200).json(successResponse(account, 'Account retrieved successfully'));
});

const update = catchAsync(async (req, res) => {
  const account = await accountService.update(req.user.id, req.params.id, req.body);
  res.status(200).json(successResponse(account, 'Account updated successfully'));
});

const remove = catchAsync(async (req, res) => {
  await accountService.delete(req.user.id, req.params.id);
  res.status(200).json(successResponse(null, 'Account deleted successfully'));
});

module.exports = {
  create,
  getAll,
  getById,
  update,
  delete: remove,
};
