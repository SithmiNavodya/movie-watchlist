const express = require('express');
const cors = require('cors');
const moviesRouter = require('./routes/movies');
const statisticsRouter = require('./routes/statistics');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'movie-watchlist-backend' });
});

app.use('/api/movies', moviesRouter);
app.use('/api/statistics', statisticsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
