const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  crop: { type: String, required: true, trim: true },
  confidence: { type: Number, default: null },
  alternatives: [{
    crop: String,
    confidence: Number,
    _id: false,
  }],
  inputs: {
    nitrogen: Number,
    phosphorus: Number,
    potassium: Number,
    ph: Number,
    temperature: Number,
    humidity: Number,
    rainfall: Number,
  },
  place: { type: String, default: '', trim: true },
}, { timestamps: true });

module.exports = mongoose.model('Recommendation', recommendationSchema);
