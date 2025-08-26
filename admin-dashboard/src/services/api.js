/**
 * API Service Module
 *
 * This module provides a centralized interface for communicating with the
 * digital signage backend API. It includes functions for server health checks,
 * device management, content operations, and other API interactions.
 *
 * Key Features:
 * - Centralized API configuration
 * - Error handling and response parsing
 * - Type-safe API calls
 * - Consistent request/response format
 *
 * @module services/api
 */

/**
 * Base URL for the digital signage API server
 * This should be configurable via environment variables in production
 */
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

/**
 * Default headers for API requests
 * Includes content type and any authentication headers
 */
const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  // Add authentication headers here when implemented
  // 'Authorization': `Bearer ${getAuthToken()}`
};

/**
 * Generic API request wrapper
 *
 * Provides consistent error handling and response parsing for all API calls.
 * Automatically includes default headers and handles common HTTP errors.
 *
 * @param {string} endpoint - API endpoint path (relative to base URL)
 * @param {RequestInit} options - Fetch options (method, headers, body, etc.)
 * @returns {Promise<any>} Parsed JSON response
 * @throws {Error} Throws error for HTTP errors or network failures
 */
const apiRequest = async (endpoint, options = {}) => {
  try {
    const url = `${API_BASE_URL}${endpoint}`;

    const config = {
      headers: DEFAULT_HEADERS,
      ...options,
      headers: {
        ...DEFAULT_HEADERS,
        ...options.headers
      }
    };

    console.log(`🌐 API Request: ${config.method || 'GET'} ${url}`);

    const response = await fetch(url, config);

    // Check if response is ok (status 200-299)
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log(`✅ API Response: ${config.method || 'GET'} ${url}`, data);

    return data;

  } catch (error) {
    console.error(`❌ API Error: ${options.method || 'GET'} ${endpoint}`, error);
    throw error;
  }
};

/**
 * API service object containing all available API methods
 * Organized by functional area (server, devices, content, etc.)
 */
export const api = {

  // ============================================================================
  // SERVER HEALTH AND STATUS
  // ============================================================================

  /**
   * Health check endpoint
   *
   * Performs a simple health check to verify the API server is running
   * and responding to requests. Used for monitoring and connectivity testing.
   *
   * @async
   * @function healthCheck
   * @returns {Promise<Object>} Health status object
   * @returns {string} returns.status - Server health status ('OK' if healthy)
   * @returns {string} returns.timestamp - ISO timestamp of the health check
   *
   * @example
   * const health = await api.healthCheck();
   * console.log(health.status); // 'OK'
   */
  healthCheck: async () => {
    return apiRequest('/health');
  },

  /**
   * Get server status and information
   *
   * Retrieves detailed server information including version, status,
   * and configuration details. Used by the admin dashboard to display
   * server information in the header.
   *
   * @async
   * @function getStatus
   * @returns {Promise<Object>} Server status object
   * @returns {string} returns.message - Server description message
   * @returns {string} returns.status - Current server status
   * @returns {string} returns.version - Server version number
   *
   * @example
   * const status = await api.getStatus();
   * console.log(`Server v${status.version} is ${status.status}`);
   */
  getStatus: async () => {
    return apiRequest('/');
  },

  // ============================================================================
  // DEVICE MANAGEMENT
  // ============================================================================

  /**
   * Get all registered devices
   *
   * Retrieves a list of all devices registered in the system with their
   * current status, location, and other metadata.
   *
   * @async
   * @function getDevices
   * @param {Object} filters - Optional filters for device list
   * @param {string} filters.status - Filter by device status
   * @param {string} filters.location - Filter by location (partial match)
   * @returns {Promise<Array>} Array of device objects
   *
   * @example
   * const devices = await api.getDevices();
   * const onlineDevices = await api.getDevices({ status: 'online' });
   */
  getDevices: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    const endpoint = queryParams ? `/api/devices?${queryParams}` : '/api/devices';
    return apiRequest(endpoint);
  },

  /**
   * Register a new device
   *
   * Registers a new digital signage device in the system. The device
   * will be created with 'online' status and current timestamp.
   *
   * @async
   * @function registerDevice
   * @param {Object} deviceData - Device registration data
   * @param {string} deviceData.deviceId - Unique device identifier
   * @param {string} deviceData.name - Human-readable device name
   * @param {string} deviceData.location - Physical location description
   * @returns {Promise<Object>} Created device object
   *
   * @example
   * const device = await api.registerDevice({
   *   deviceId: 'lobby-display-01',
   *   name: 'Main Lobby Display',
   *   location: 'Building A Lobby'
   * });
   */
  registerDevice: async (deviceData) => {
    return apiRequest('/api/devices/register', {
      method: 'POST',
      body: JSON.stringify(deviceData)
    });
  },

  /**
   * Get specific device information
   *
   * Retrieves detailed information about a specific device including
   * its current content and recent activity.
   *
   * @async
   * @function getDevice
   * @param {string} deviceId - Device ID or MongoDB ObjectId
   * @returns {Promise<Object>} Device object with populated content
   *
   * @example
   * const device = await api.getDevice('lobby-display-01');
   */
  getDevice: async (deviceId) => {
    return apiRequest(`/api/devices/${deviceId}`);
  },

  /**
   * Update device status
   *
   * Updates the operational status of a device. This is typically called
   * by device clients to report their status or by administrators to
   * manually change device status.
   *
   * @async
   * @function updateDeviceStatus
   * @param {string} deviceId - Device ID or MongoDB ObjectId
   * @param {string} status - New status ('online', 'offline', 'maintenance')
   * @returns {Promise<Object>} Updated device object
   *
   * @example
   * const device = await api.updateDeviceStatus('lobby-display-01', 'maintenance');
   */
  updateDeviceStatus: async (deviceId, status) => {
    return apiRequest(`/api/devices/${deviceId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
  },

  /**
   * Delete a device
   *
   * Permanently removes a device from the system. This action cannot be undone.
   *
   * @async
   * @function deleteDevice
   * @param {string} deviceId - Device ID or MongoDB ObjectId
   * @returns {Promise<Object>} Deletion confirmation object
   *
   * @example
   * const result = await api.deleteDevice('old-device-01');
   */
  deleteDevice: async (deviceId) => {
    return apiRequest(`/api/devices/${deviceId}`, {
      method: 'DELETE'
    });
  },

  // ============================================================================
  // CONTENT MANAGEMENT (Future Implementation)
  // ============================================================================

  /**
   * Get all content items
   *
   * @async
   * @function getContent
   * @returns {Promise<Array>} Array of content objects
   *
   * @todo Implement content management endpoints
   */
  getContent: async () => {
    return apiRequest('/api/content');
  },

  /**
   * Upload new content
   *
   * @async
   * @function uploadContent
   * @param {FormData} formData - Content file and metadata
   * @returns {Promise<Object>} Created content object
   *
   * @todo Implement content upload functionality
   */
  uploadContent: async (formData) => {
    return apiRequest('/api/content/upload', {
      method: 'POST',
      headers: {}, // Don't set Content-Type for FormData
      body: formData
    });
  },

  /**
   * Assign content to devices
   *
   * @async
   * @function assignContent
   * @param {string} contentId - Content ID
   * @param {Array<string>} deviceIds - Array of device IDs
   * @returns {Promise<Object>} Assignment result
   *
   * @todo Implement content assignment functionality
   */
  assignContent: async (contentId, deviceIds) => {
    return apiRequest(`/api/content/${contentId}/assign`, {
      method: 'POST',
      body: JSON.stringify({ deviceIds })
    });
  }
};

/**
 * Export individual API functions for convenience
 * Allows importing specific functions: import { healthCheck } from './api'
 */
export const {
  healthCheck,
  getStatus,
  getDevices,
  registerDevice,
  getDevice,
  updateDeviceStatus,
  deleteDevice,
  getContent,
  uploadContent,
  assignContent
} = api;
