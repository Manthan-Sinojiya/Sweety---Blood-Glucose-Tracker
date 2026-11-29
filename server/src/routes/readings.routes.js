// src/routes/readings.routes.js
const { Router } = require('express');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const ctrl = require('../controllers/readings.controller');
const {
  readingBodySchema,
  readingIdParamsSchema,
  listReadingsQuerySchema,
  chartQuerySchema,
} = require('../validators/reading.validator');

const router = Router();

router.use(auth);

router.get('/', validate({ query: listReadingsQuerySchema }), ctrl.list);
router.get('/chart', validate({ query: chartQuerySchema }), ctrl.chart);
router.post('/', validate({ body: readingBodySchema }), ctrl.create);
router.put('/:id', validate({ params: readingIdParamsSchema, body: readingBodySchema }), ctrl.update);
router.delete('/:id', validate({ params: readingIdParamsSchema }), ctrl.remove);

module.exports = router;
