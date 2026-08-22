const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const {
  saveRecommendation,
  getRecommendations,
  deleteRecommendation,
} = require('../controllers/recommendation.controller');

// All recommendation routes require a logged-in user
router.use(protect);

router.post('/', saveRecommendation);
router.get('/', getRecommendations);
router.delete('/:id', deleteRecommendation);

module.exports = router;
