/**
 * Device Model
 *
 * This model represents a digital signage display device (typically a Raspberry Pi)
 * in the system. Each device can display content and report its status back to
 * the central server.
 *
 * The model tracks device identification, location, current status, and the
 * content currently being displayed.
 *
 * @module models/Device
 */

const mongoose = require('mongoose');

/**
 * Device Schema Definition
 *
 * Defines the structure and validation rules for device documents in MongoDB.
 * Each device represents a physical display unit in the digital signage network.
 */
const deviceSchema = new mongoose.Schema({
  /**
   * Unique identifier for the device
   * This should be a human-readable ID like 'lobby-display-01' or 'pi-001'
   * Used by the physical device to identify itself when connecting to the server
   *
   * @type {String}
   * @required
   * @unique
   * @example 'lobby-display-01', 'conference-room-a', 'pi-001'
   */
  deviceId: {
    type: String,
    required: [true, 'Device ID is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Device ID cannot exceed 50 characters'],
    match: [/^[a-zA-Z0-9-_]+$/, 'Device ID can only contain letters, numbers, hyphens, and underscores']
  },

  /**
   * Human-readable name for the device
   * Displayed in the admin dashboard for easy identification
   *
   * @type {String}
   * @required
   * @example 'Main Lobby Display', 'Conference Room A Screen'
   */
  name: {
    type: String,
    required: [true, 'Device name is required'],
    trim: true,
    maxlength: [100, 'Device name cannot exceed 100 characters']
  },

  /**
   * Physical location description of the device
   * Helps administrators identify where the device is physically located
   *
   * @type {String}
   * @required
   * @example 'Main Building Lobby', 'Conference Room A', 'Floor 2 Hallway'
   */
  location: {
    type: String,
    required: [true, 'Device location is required'],
    trim: true,
    maxlength: [200, 'Location description cannot exceed 200 characters']
  },

  /**
   * Current operational status of the device
   * - 'online': Device is connected and functioning normally
   * - 'offline': Device is not responding or disconnected
   * - 'maintenance': Device is temporarily out of service for maintenance
   *
   * @type {String}
   * @enum ['online', 'offline', 'maintenance']
   * @default 'offline'
   */
  status: {
    type: String,
    enum: {
      values: ['online', 'offline', 'maintenance'],
      message: 'Status must be either online, offline, or maintenance'
    },
    default: 'offline'
  },

  /**
   * Timestamp of the last communication from the device
   * Used to determine if a device is still active and responsive
   * Automatically updated when device sends heartbeat or status updates
   *
   * @type {Date}
   * @default Date.now
   */
  lastSeen: {
    type: Date,
    default: Date.now
  },

  /**
   * Reference to the content currently being displayed on this device
   * Links to a Content document in the database
   * Can be null if no content is assigned
   *
   * @type {mongoose.Schema.Types.ObjectId}
   * @ref 'Content'
   * @optional
   */
  currentContent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Content'
  }
}, {
  /**
   * Automatic timestamp management
   * Adds createdAt and updatedAt fields automatically
   * createdAt: Set when document is first created
   * updatedAt: Updated whenever document is modified
   */
  timestamps: true
});

/**
 * Schema Indexes
 * Improve query performance for commonly searched fields
 */
deviceSchema.index({ deviceId: 1 }); // Unique index already created by unique: true
deviceSchema.index({ status: 1 }); // For filtering devices by status
deviceSchema.index({ lastSeen: -1 }); // For sorting by last seen (most recent first)

/**
 * Instance Methods
 */

/**
 * Check if device is considered online based on last seen timestamp
 * A device is considered offline if it hasn't been seen for more than 5 minutes
 *
 * @returns {Boolean} True if device is considered online
 */
deviceSchema.methods.isOnline = function() {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  return this.lastSeen > fiveMinutesAgo && this.status === 'online';
};

/**
 * Update the last seen timestamp to current time
 * Called when device sends heartbeat or status update
 */
deviceSchema.methods.updateLastSeen = function() {
  this.lastSeen = new Date();
  return this.save();
};

/**
 * Static Methods
 */

/**
 * Find all online devices
 *
 * @returns {Promise<Array>} Array of online devices
 */
deviceSchema.statics.findOnline = function() {
  return this.find({ status: 'online' });
};

/**
 * Find devices that haven't been seen recently (potentially offline)
 *
 * @param {Number} minutes - Number of minutes to consider as "recent" (default: 5)
 * @returns {Promise<Array>} Array of potentially offline devices
 */
deviceSchema.statics.findStale = function(minutes = 5) {
  const cutoff = new Date(Date.now() - minutes * 60 * 1000);
  return this.find({ lastSeen: { $lt: cutoff } });
};

// Export the Device model
module.exports = mongoose.model('Device', deviceSchema);
