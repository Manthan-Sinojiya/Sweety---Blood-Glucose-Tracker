// src/controllers/reports.controller.js
const asyncHandler = require('../utils/asyncHandler');
const reportsService = require('../services/reports.service');
const { todayString } = require('../utils/date');

const getReports = asyncHandler(async (req, res) => {
  const date = req.validated.query.date || todayString();
  const reports = await reportsService.buildReports(req.user.id, date);
  res.json(reports);
});

module.exports = { getReports };
