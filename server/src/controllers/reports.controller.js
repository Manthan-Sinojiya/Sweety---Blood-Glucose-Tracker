// src/controllers/reports.controller.js
const reportsService = require('../services/reports.service');
const { todayString } = require('../validators/reading.validator');

async function getReports(req, res, next) {
  try {
    const date = req.query.date || todayString();
    const reports = await reportsService.buildReports(req.user.id, date);
    res.json(reports);
  } catch (err) {
    next(err);
  }
}

module.exports = { getReports };
