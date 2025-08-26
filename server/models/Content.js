/**
 * Content Model
 *
 * This model represents content that can be displayed on digital signage devices.
 * Content can be images, videos, web pages, or text, and can be scheduled to
 * display at specific times and assigned to specific devices.
 *
 * The model supports various content types and includes scheduling capabilities
 * for automated content management.
 *
 * @module models/Content
 */

const mongoose = require('mongoose');

/**
 * Content Schema Definition
 *
 * Defines the structure and validation rules for content documents in MongoDB.
 * Each content item represents media or information that can be displayed
 * on one or more digital signage devices.
 */
const contentSchema = new mongoose.Schema({
  /**
   * Human-readable title for the content
   * Displayed in the admin dashboard for content identification
   *
   * @type {String}
   * @required
   * @example 'Welcome Message', 'Daily Specials', 'Company Announcements'
   */
  title: {
    type: String,
    required: [true, 'Content title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },

  /**
   * Type of content being stored
   * Determines how the content should be processed and displayed
   *
   * - 'image': Static images (JPG, PNG, GIF, etc.)
   * - 'video': Video files (MP4, AVI, MOV, etc.)
   * - 'webpage': Web URLs to be displayed in iframe or browser
   * - 'text': Plain text or HTML content
   *
   * @type {String}
   * @enum ['image', 'video', 'webpage', 'text']
   * @required
   */
  type: {
    type: String,
    enum: {
      values: ['image', 'video', 'webpage', 'text'],
      message: 'Content type must be image, video, webpage, or text'
    },
    required: [true, 'Content type is required']
  },

  /**
   * File system path to uploaded content files
   * Used for image and video content types
   * Relative path from the server's uploads directory
   *
   * @type {String}
   * @optional
   * @example 'uploads/images/welcome-banner.jpg', 'uploads/videos/promo.mp4'
   */
  filePath: {
    type: String,
    trim: true,
    validate: {
      validator: function(value) {
        // Only required for image and video types
        if (['image', 'video'].includes(this.type)) {
          return value && value.length > 0;
        }
        return true;
      },
      message: 'File path is required for image and video content'
    }
  },

  /**
   * URL for web-based content
   * Used for webpage content types or external media URLs
   *
   * @type {String}
   * @optional
   * @example 'https://company.com/announcements', 'https://weather.com/widget'
   */
  url: {
    type: String,
    trim: true,
    validate: {
      validator: function(value) {
        // Only required for webpage type
        if (this.type === 'webpage') {
          return value && value.length > 0;
        }
        return true;
      },
      message: 'URL is required for webpage content'
    },
    match: [
      /^https?:\/\/.+/,
      'URL must be a valid HTTP or HTTPS URL'
    ]
  },

  /**
   * Display duration in seconds
   * How long the content should be displayed before moving to next item
   * Default is 30 seconds for most content types
   *
   * @type {Number}
   * @default 30
   * @min 1
   * @max 3600 (1 hour)
   */
  duration: {
    type: Number,
    default: 30,
    min: [1, 'Duration must be at least 1 second'],
    max: [3600, 'Duration cannot exceed 1 hour (3600 seconds)']
  },

  /**
   * Content scheduling configuration
   * Defines when the content should be displayed
   *
   * @type {Object}
   * @optional
   */
  schedule: {
    /**
     * Start time for content display (24-hour format)
     * @type {String}
     * @example '09:00', '14:30'
     */
    startTime: {
      type: String,
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Start time must be in HH:MM format']
    },

    /**
     * End time for content display (24-hour format)
     * @type {String}
     * @example '17:00', '23:59'
     */
    endTime: {
      type: String,
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'End time must be in HH:MM format']
    },

    /**
     * Days of the week when content should be displayed
     * Array of day names or abbreviations
     * @type {Array<String>}
     * @example ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
     * @example ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
     */
    days: [{
      type: String,
      enum: {
        values: [
          'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
          'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'
        ],
        message: 'Invalid day name'
      }
    }]
  },

  /**
   * Array of device IDs that this content is assigned to
   * References Device documents in the database
   * Content will only be displayed on assigned devices
   *
   * @type {Array<mongoose.Schema.Types.ObjectId>}
   * @ref 'Device'
   */
  assignedDevices: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device'
  }],

  /**
   * Text content for text-type content
   * Can contain plain text or HTML markup
   *
   * @type {String}
   * @optional
   */
  textContent: {
    type: String,
    validate: {
      validator: function(value) {
        // Only required for text type
        if (this.type === 'text') {
          return value && value.length > 0;
        }
        return true;
      },
      message: 'Text content is required for text content type'
    }
  },

  /**
   * Content priority for display ordering
   * Higher numbers have higher priority
   *
   * @type {Number}
   * @default 0
   */
  priority: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },

  /**
   * Whether the content is currently active
   * Inactive content will not be displayed
   *
   * @type {Boolean}
   * @default true
   */
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  /**
   * Automatic timestamp management
   * Adds createdAt and updatedAt fields automatically
   */
  timestamps: true
});

/**
 * Schema Indexes
 * Improve query performance for commonly searched fields
 */
contentSchema.index({ type: 1 }); // For filtering by content type
contentSchema.index({ isActive: 1 }); // For filtering active content
contentSchema.index({ priority: -1 }); // For sorting by priority (highest first)
contentSchema.index({ assignedDevices: 1 }); // For finding content by device

/**
 * Instance Methods
 */

/**
 * Check if content is currently scheduled to be displayed
 * Based on current time and day
 *
 * @returns {Boolean} True if content should be displayed now
 */
contentSchema.methods.isScheduledNow = function() {
  if (!this.schedule || !this.schedule.startTime || !this.schedule.endTime) {
    return true; // No schedule means always active
  }

  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 5); // HH:MM format
  const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' });
  const currentDayShort = now.toLocaleDateString('en-US', { weekday: 'short' });

  // Check if current day is in the scheduled days
  const isScheduledDay = !this.schedule.days ||
    this.schedule.days.length === 0 ||
    this.schedule.days.includes(currentDay) ||
    this.schedule.days.includes(currentDayShort);

  // Check if current time is within scheduled time range
  const isScheduledTime = currentTime >= this.schedule.startTime &&
    currentTime <= this.schedule.endTime;

  return isScheduledDay && isScheduledTime;
};

/**
 * Get content for a specific device
 * Returns content data formatted for device consumption
 *
 * @param {String} deviceId - The device ID requesting content
 * @returns {Object} Formatted content data
 */
contentSchema.methods.getForDevice = function(deviceId) {
  return {
    id: this._id,
    title: this.title,
    type: this.type,
    filePath: this.filePath,
    url: this.url,
    textContent: this.textContent,
    duration: this.duration,
    priority: this.priority
  };
};

/**
 * Static Methods
 */

/**
 * Find active content for a specific device
 *
 * @param {String} deviceId - Device ObjectId
 * @returns {Promise<Array>} Array of active content for the device
 */
contentSchema.statics.findForDevice = function(deviceId) {
  return this.find({
    assignedDevices: deviceId,
    isActive: true
  }).sort({ priority: -1, createdAt: -1 });
};

/**
 * Find content by type
 *
 * @param {String} type - Content type
 * @returns {Promise<Array>} Array of content matching the type
 */
contentSchema.statics.findByType = function(type) {
  return this.find({ type, isActive: true });
};

// Export the Content model
module.exports = mongoose.model('Content', contentSchema);
