// src/routes/reports.routes.js
const { Router } = require('express');
const auth = require('../middleware/auth');
const ctrl = require('../controllers/reports.controller');

const router = Router();

router.use(auth);
router.get('/', ctrl.getReports);

module.exports = router;
