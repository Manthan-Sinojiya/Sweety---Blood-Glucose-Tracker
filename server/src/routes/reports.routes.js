// src/routes/reports.routes.js
const { Router } = require('express');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const ctrl = require('../controllers/reports.controller');
const { reportQuerySchema } = require('../validators/reading.validator');

const router = Router();

router.use(auth);
router.get('/', validate({ query: reportQuerySchema }), ctrl.getReports);

module.exports = router;
