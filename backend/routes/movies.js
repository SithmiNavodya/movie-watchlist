const express = require('express');
const movieService = require('../services/movieService');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { search, genre, year, status, rating, minRating, isFavorite } = req.query;
    const movies = await movieService.listMovies({
      search,
      genre,
      year,
      status,
      rating,
      minRating,
      isFavorite,
    });
    res.json(movies);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const movie = await movieService.getMovieById(req.params.id);
    res.json(movie);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const created = await movieService.createMovie(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const updated = await movieService.updateMovie(req.params.id, req.body);
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await movieService.deleteMovie(req.params.id);
    res.json({
      message: 'Movie deleted successfully.',
      movie: deleted,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
