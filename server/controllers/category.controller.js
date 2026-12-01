const catchAsync = require('../utils/catchAsync');
const { successResponse } = require('../utils/response');
const categoryService = require('../services/category.service');

const create = catchAsync(async (req, res) => {
  const category = await categoryService.create(req.user.id, req.body);
  res.status(201).json(successResponse(category, 'Category created successfully'));
});

const getAll = catchAsync(async (req, res) => {
  const { type } = req.query;
  const categories = await categoryService.getAll(req.user.id, type);
  res.status(200).json(successResponse(categories, 'Categories retrieved successfully'));
});

const getById = catchAsync(async (req, res) => {
  const category = await categoryService.getById(req.user.id, req.params.id);
  res.status(200).json(successResponse(category, 'Category retrieved successfully'));
});

const update = catchAsync(async (req, res) => {
  const category = await categoryService.update(req.user.id, req.params.id, req.body);
  res.status(200).json(successResponse(category, 'Category updated successfully'));
});

const remove = catchAsync(async (req, res) => {
  await categoryService.delete(req.user.id, req.params.id);
  res.status(200).json(successResponse(null, 'Category deleted successfully'));
});

module.exports = {
  create,
  getAll,
  getById,
  update,
  delete: remove,
};
