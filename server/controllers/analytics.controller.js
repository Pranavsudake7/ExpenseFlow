const catchAsync = require('../utils/catchAsync');
const { successResponse } = require('../utils/response');
const analyticsService = require('../services/analytics.service');

const summary = catchAsync(async (req, res) => {
  const { startDate, endDate } = req.query;
  const data = await analyticsService.getSummary(req.user.id, startDate, endDate);
  res.status(200).json(successResponse(data, 'Summary retrieved successfully'));
});

const trends = catchAsync(async (req, res) => {
  const { startDate, endDate, groupBy, month, year } = req.query;
  const data = await analyticsService.getTrends(req.user.id, startDate, endDate, groupBy, month, year);
  res.status(200).json(successResponse(data, 'Trends retrieved successfully'));
});

const categories = catchAsync(async (req, res) => {
  const { startDate, endDate, type } = req.query;
  const data = await analyticsService.getCategoryBreakdown(req.user.id, startDate, endDate, type);
  res.status(200).json(successResponse(data, 'Category breakdown retrieved successfully'));
});

const accounts = catchAsync(async (req, res) => {
  const data = await analyticsService.getAccountSummary(req.user.id);
  res.status(200).json(successResponse(data, 'Account summary retrieved successfully'));
});

module.exports = {
  summary,
  trends,
  categories,
  accounts,
};
