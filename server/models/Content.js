const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['image', 'video', 'webpage', 'text'],
    required: true
  },
  filePath: String,
  url: String,
  duration: {
    type: Number,
    default: 30 // seconds
  },
  schedule: {
    startTime: String,
    endTime: String,
    days: [String]
  },
  assignedDevices: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device'
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Content', contentSchema);
