const catchAsync = require('../utils/catchAsync');
const { successResponse, paginatedResponse } = require('../utils/response');
const transactionService = require('../services/transaction.service');

const create = catchAsync(async (req, res) => {
  const transaction = await transactionService.create(req.user.id, req.body);
  res.status(201).json(successResponse(transaction, 'Transaction created successfully'));
});

const getAll = catchAsync(async (req, res) => {
  const result = await transactionService.getAll(req.user.id, req.query);
  res.status(200).json(paginatedResponse(result.transactions || result.data, result.pagination, 'Transactions retrieved successfully'));
});

const getById = catchAsync(async (req, res) => {
  const transaction = await transactionService.getById(req.user.id, req.params.id);
  res.status(200).json(successResponse(transaction, 'Transaction retrieved successfully'));
});

const update = catchAsync(async (req, res) => {
  const transaction = await transactionService.update(req.user.id, req.params.id, req.body);
  res.status(200).json(successResponse(transaction, 'Transaction updated successfully'));
});

const remove = catchAsync(async (req, res) => {
  await transactionService.delete(req.user.id, req.params.id);
  res.status(200).json(successResponse(null, 'Transaction deleted successfully'));
});

const exportCsv = catchAsync(async (req, res) => {
  const csv = await transactionService.exportCsv(req.user.id, req.query);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');
  res.status(200).send(csv);
});

module.exports = {
  create,
  getAll,
  getById,
  update,
  delete: remove,
  exportCsv,
};
