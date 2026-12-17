const express = require('express');
const statisticsService = require('../services/statisticsService');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const stats = await statisticsService.getStatistics();
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
