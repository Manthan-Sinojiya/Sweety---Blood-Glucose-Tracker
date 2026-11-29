// src/controllers/readings.controller.js
const asyncHandler = require('../utils/asyncHandler');
const readingsService = require('../services/readings.service');

const list = asyncHandler(async (req, res) => {
  const { date, page, limit } = req.validated.query;
  const result = await readingsService.listReadings(req.user.id, { date, page, limit });
  res.json(result);
});

const create = asyncHandler(async (req, res) => {
  const reading = await readingsService.createReading(req.user.id, req.validated.body);
  res.status(201).json({ reading });
});

const update = asyncHandler(async (req, res) => {
  const reading = await readingsService.updateReading(
    req.user.id,
    req.validated.params.id,
    req.validated.body,
  );
  res.json({ reading });
});

const remove = asyncHandler(async (req, res) => {
  await readingsService.deleteReading(req.user.id, req.validated.params.id);
  res.status(204).end();
});

const chart = asyncHandler(async (req, res) => {
  const { month } = req.validated.query;
  const data = await readingsService.getMonthlyChartData(req.user.id, month);
  res.json({ month, data });
});

module.exports = { list, create, update, remove, chart };
