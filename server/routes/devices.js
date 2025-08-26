/**
 * Device Routes
 *
 * This module defines all HTTP routes related to device management in the
 * digital signage system. It handles device registration, status updates,
 * and device information retrieval.
 *
 * Base URL: /api/devices
 *
 * Available endpoints:
 * - GET /api/devices - List all registered devices
 * - POST /api/devices/register - Register a new device
 * - GET /api/devices/:id - Get specific device information
 * - PUT /api/devices/:id/status - Update device status
 * - DELETE /api/devices/:id - Remove a device
 *
 * @module routes/devices
 */

const express = require('express');
const router = express.Router();
const Device = require('../models/Device');

// ============================================================================
// DEVICE LISTING AND INFORMATION
// ============================================================================

/**
 * Get all registered devices
 * GET /api/devices
 *
 * Returns a list of all devices registered in the system with their current
 * status, location, and last seen information. Used by the admin dashboard
 * to display the device management interface.
 *
 * Query Parameters:
 * - status: Filter devices by status (online, offline, maintenance)
 * - location: Filter devices by location (partial match)
 *
 * @route GET /api/devices
 * @returns {Array<Object>} Array of device objects
 * @returns {Object} 200 - Array of devices
 * @returns {Object} 500 - Server error
 *
 * @example
 * // Request
 * GET /api/devices
 *
 * // Response
 * [
 *   {
 *     "_id": "507f1f77bcf86cd799439011",
 *     "deviceId": "lobby-display-01",
 *     "name": "Main Lobby Display",
 *     "location": "Building A Lobby",
 *     "status": "online",
 *     "lastSeen": "2024-01-15T10:30:00.000Z",
 *     "currentContent": null,
 *     "createdAt": "2024-01-01T00:00:00.000Z",
 *     "updatedAt": "2024-01-15T10:30:00.000Z"
 *   }
 * ]
 */
router.get('/', async (req, res) => {
  try {
    // Build query object based on query parameters
    const query = {};

    // Filter by status if provided
    if (req.query.status) {
      query.status = req.query.status;
    }

    // Filter by location if provided (case-insensitive partial match)
    if (req.query.location) {
      query.location = { $regex: req.query.location, $options: 'i' };
    }

    // Retrieve devices from database with optional population of current content
    const devices = await Device.find(query)
      .populate('currentContent', 'title type duration') // Include basic content info
      .sort({ lastSeen: -1 }); // Sort by most recently seen first

    // Return the devices array
    res.json(devices);

  } catch (error) {
    console.error('Error fetching devices:', error);
    res.status(500).json({
      error: 'Failed to retrieve devices',
      message: error.message
    });
  }
});

// ============================================================================
// DEVICE REGISTRATION
// ============================================================================

/**
 * Register a new device
 * POST /api/devices/register
 *
 * Registers a new digital signage device in the system. This endpoint is
 * typically called when a new Raspberry Pi or display device comes online
 * for the first time.
 *
 * @route POST /api/devices/register
 * @param {Object} req.body - Device registration data
 * @param {String} req.body.deviceId - Unique identifier for the device
 * @param {String} req.body.name - Human-readable name for the device
 * @param {String} req.body.location - Physical location of the device
 * @returns {Object} 201 - Created device object
 * @returns {Object} 400 - Validation error or duplicate device
 * @returns {Object} 500 - Server error
 *
 * @example
 * // Request
 * POST /api/devices/register
 * Content-Type: application/json
 *
 * {
 *   "deviceId": "conference-room-a",
 *   "name": "Conference Room A Display",
 *   "location": "Building B, Floor 2, Conference Room A"
 * }
 *
 * // Success Response (201)
 * {
 *   "_id": "507f1f77bcf86cd799439012",
 *   "deviceId": "conference-room-a",
 *   "name": "Conference Room A Display",
 *   "location": "Building B, Floor 2, Conference Room A",
 *   "status": "online",
 *   "lastSeen": "2024-01-15T10:35:00.000Z",
 *   "createdAt": "2024-01-15T10:35:00.000Z",
 *   "updatedAt": "2024-01-15T10:35:00.000Z"
 * }
 *
 * // Error Response (400)
 * {
 *   "error": "Device already exists",
 *   "message": "A device with ID 'conference-room-a' is already registered"
 * }
 */
router.post('/register', async (req, res) => {
  try {
    // Extract device information from request body
    const { deviceId, name, location } = req.body;

    // Validate required fields
    if (!deviceId || !name || !location) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'deviceId, name, and location are required',
        required: ['deviceId', 'name', 'location']
      });
    }

    // Create new device instance
    const device = new Device({
      deviceId: deviceId.trim(),
      name: name.trim(),
      location: location.trim(),
      status: 'online', // New devices start as online
      lastSeen: new Date() // Set current timestamp
    });

    // Save device to database
    await device.save();

    // Log successful registration
    console.log(`✅ New device registered: ${deviceId} (${name})`);

    // Return created device with 201 status
    res.status(201).json(device);

  } catch (error) {
    console.error('Error registering device:', error);

    // Handle duplicate device ID error (MongoDB unique constraint violation)
    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        error: 'Device already exists',
        message: `A device with ${duplicateField} '${req.body[duplicateField]}' is already registered`,
        field: duplicateField
      });
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));

      return res.status(400).json({
        error: 'Validation failed',
        message: 'Please check the provided data',
        validationErrors
      });
    }

    // Handle other server errors
    res.status(500).json({
      error: 'Failed to register device',
      message: error.message
    });
  }
});

// ============================================================================
// DEVICE STATUS AND MANAGEMENT
// ============================================================================

/**
 * Get specific device information
 * GET /api/devices/:id
 *
 * Retrieves detailed information about a specific device including its
 * current content and recent activity.
 *
 * @route GET /api/devices/:id
 * @param {String} id - Device ObjectId or deviceId
 * @returns {Object} 200 - Device object with populated content
 * @returns {Object} 404 - Device not found
 * @returns {Object} 500 - Server error
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Try to find device by ObjectId first, then by deviceId
    let device = await Device.findById(id).populate('currentContent');

    if (!device) {
      device = await Device.findOne({ deviceId: id }).populate('currentContent');
    }

    if (!device) {
      return res.status(404).json({
        error: 'Device not found',
        message: `No device found with ID: ${id}`
      });
    }

    res.json(device);

  } catch (error) {
    console.error('Error fetching device:', error);
    res.status(500).json({
      error: 'Failed to retrieve device',
      message: error.message
    });
  }
});

/**
 * Update device status
 * PUT /api/devices/:id/status
 *
 * Updates the operational status of a device. This endpoint is typically
 * called by device clients to report their current status or by administrators
 * to manually change device status.
 *
 * @route PUT /api/devices/:id/status
 * @param {String} id - Device ObjectId or deviceId
 * @param {Object} req.body - Status update data
 * @param {String} req.body.status - New status (online, offline, maintenance)
 * @returns {Object} 200 - Updated device object
 * @returns {Object} 404 - Device not found
 * @returns {Object} 400 - Invalid status value
 * @returns {Object} 500 - Server error
 */
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status value
    const validStatuses = ['online', 'offline', 'maintenance'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: 'Invalid status',
        message: `Status must be one of: ${validStatuses.join(', ')}`,
        validStatuses
      });
    }

    // Find and update device
    let device = await Device.findById(id);
    if (!device) {
      device = await Device.findOne({ deviceId: id });
    }

    if (!device) {
      return res.status(404).json({
        error: 'Device not found',
        message: `No device found with ID: ${id}`
      });
    }

    // Update status and last seen timestamp
    device.status = status;
    device.lastSeen = new Date();
    await device.save();

    console.log(`📊 Device status updated: ${device.deviceId} -> ${status}`);

    res.json(device);

  } catch (error) {
    console.error('Error updating device status:', error);
    res.status(500).json({
      error: 'Failed to update device status',
      message: error.message
    });
  }
});

/**
 * Delete a device
 * DELETE /api/devices/:id
 *
 * Removes a device from the system. This should be used carefully as it
 * will permanently delete the device record.
 *
 * @route DELETE /api/devices/:id
 * @param {String} id - Device ObjectId or deviceId
 * @returns {Object} 200 - Success message
 * @returns {Object} 404 - Device not found
 * @returns {Object} 500 - Server error
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Find and delete device
    let device = await Device.findByIdAndDelete(id);
    if (!device) {
      device = await Device.findOneAndDelete({ deviceId: id });
    }

    if (!device) {
      return res.status(404).json({
        error: 'Device not found',
        message: `No device found with ID: ${id}`
      });
    }

    console.log(`🗑️  Device deleted: ${device.deviceId} (${device.name})`);

    res.json({
      message: 'Device deleted successfully',
      deletedDevice: {
        id: device._id,
        deviceId: device.deviceId,
        name: device.name
      }
    });

  } catch (error) {
    console.error('Error deleting device:', error);
    res.status(500).json({
      error: 'Failed to delete device',
      message: error.message
    });
  }
});

// Export the router for use in the main server application
module.exports = router;
