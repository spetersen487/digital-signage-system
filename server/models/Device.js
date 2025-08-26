const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  deviceId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['online', 'offline', 'maintenance'],
    default: 'offline'
  },
  lastSeen: {
    type: Date,
    default: Date.now
  },
  currentContent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Content'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Device', deviceSchema);
