// src/controllers/readings.controller.js
const readingsService = require('../services/readings.service');
const { validateReading } = require('../validators/reading.validator');

async function list(req, res, next) {
  try {
    const { date, page, limit } = req.query;
    const result = await readingsService.listReadings(req.user.id, {
      date,
      page:  page  ? parseInt(page, 10)  : 1,
      limit: limit ? parseInt(limit, 10) : 20,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const data = validateReading(req.body);
    const reading = await readingsService.createReading(req.user.id, data);
    res.status(201).json({ reading });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const data = validateReading(req.body);
    const reading = await readingsService.updateReading(
      req.user.id,
      parseInt(req.params.id, 10),
      data,
    );
    res.json({ reading });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await readingsService.deleteReading(req.user.id, parseInt(req.params.id, 10));
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, update, remove };
