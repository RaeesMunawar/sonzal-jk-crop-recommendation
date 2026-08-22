const Recommendation = require('../models/recommendation.model');
const { asyncHandler } = require('../middleware/error.middleware');

const num = (v) => (v === undefined || v === null || v === '' || isNaN(Number(v)) ? null : Number(v));

// Save a recommendation for the logged-in user
const saveRecommendation = asyncHandler(async (req, res) => {
  const { crop, confidence, alternatives, inputs, place } = req.body;
  if (!crop) {
    return res.status(400).json({ success: false, message: 'crop is required' });
  }
  const rec = await Recommendation.create({
    user: req.user._id,
    crop: String(crop).slice(0, 60),
    confidence: num(confidence),
    alternatives: Array.isArray(alternatives)
      ? alternatives.slice(0, 5).map(a => ({ crop: a.crop, confidence: num(a.confidence) }))
      : [],
    inputs: {
      nitrogen: num(inputs?.nitrogen),
      phosphorus: num(inputs?.phosphorus),
      potassium: num(inputs?.potassium),
      ph: num(inputs?.ph),
      temperature: num(inputs?.temperature),
      humidity: num(inputs?.humidity),
      rainfall: num(inputs?.rainfall),
    },
    place: (place || '').toString().slice(0, 120),
  });
  res.status(201).json({ success: true, message: 'Recommendation saved', data: { recommendation: rec } });
});

// List the user's saved recommendations (newest first)
const getRecommendations = asyncHandler(async (req, res) => {
  const recommendations = await Recommendation.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(100);
  res.status(200).json({ success: true, data: { recommendations } });
});

// Delete one of the user's recommendations
const deleteRecommendation = asyncHandler(async (req, res) => {
  const rec = await Recommendation.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!rec) {
    return res.status(404).json({ success: false, message: 'Recommendation not found' });
  }
  res.status(200).json({ success: true, message: 'Recommendation deleted' });
});

module.exports = { saveRecommendation, getRecommendations, deleteRecommendation };
