const mongoose = require('mongoose');

const storySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  url: {
    type: String,
    required: true,
  },
  points: {
    type: Number,
    default: 0,
  },
  author: {
    type: String,
    required: true,
  },
  postedAt: {
    type: String,
    default: '',
  },
  hackerNewsId: {
    type: Number,
    required: true,
  },
}, { timestamps: true });

storySchema.index({ hackerNewsId: 1 }, { unique: true });

module.exports = mongoose.model('Story', storySchema);
