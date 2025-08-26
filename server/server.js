/**
 * Digital Signage System - Main Server Application
 *
 * This is the main entry point for the digital signage backend API server.
 * It provides RESTful endpoints for managing digital signage devices and content,
 * handles device registration, and serves as the central communication hub
 * between the admin dashboard and display clients.
 *
 * Key Features:
 * - Device management and registration
 * - Content management and scheduling
 * - Real-time communication with display clients
 * - Security middleware and request logging
 * - MongoDB database integration
 *
 * @author Digital Signage System
 * @version 1.0.0
 */

// Core dependencies
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/database');

// Load environment variables from .env file
require('dotenv').config();

// Initialize Express application
const app = express();

// Server configuration - use environment variable or default to 3001
const PORT = process.env.PORT || 3001;

// Establish database connection
// This connects to MongoDB using the connection string from environment variables
connectDB();

// ============================================================================
// MIDDLEWARE CONFIGURATION
// ============================================================================

/**
 * Security Middleware
 * Helmet helps secure Express apps by setting various HTTP headers
 * - Sets X-Content-Type-Options to prevent MIME type sniffing
 * - Sets X-Frame-Options to prevent clickjacking
 * - Sets X-XSS-Protection for XSS protection
 * - And many other security headers
 */
app.use(helmet());

/**
 * CORS (Cross-Origin Resource Sharing) Middleware
 * Enables the admin dashboard (running on port 3000) to communicate
 * with the API server (running on port 3001)
 */
app.use(cors());

/**
 * HTTP Request Logger
 * Morgan logs all incoming HTTP requests in 'combined' format
 * Useful for debugging and monitoring API usage
 */
app.use(morgan('combined'));

/**
 * JSON Body Parser
 * Parses incoming requests with JSON payloads
 * Enables req.body to contain the parsed JSON data
 */
app.use(express.json());

/**
 * URL-encoded Body Parser
 * Parses incoming requests with URL-encoded payloads (form data)
 * Extended: true allows for rich objects and arrays to be encoded
 */
app.use(express.urlencoded({ extended: true }));

// ============================================================================
// ROUTE DEFINITIONS
// ============================================================================

/**
 * Root endpoint - Server status and information
 * GET /
 *
 * Returns basic server information including status and version.
 * Used by the admin dashboard to verify server connectivity.
 *
 * @returns {Object} Server status information
 */
app.get('/', (req, res) => {
  res.json({
    message: 'Digital Signage API Server',
    status: 'Running',
    version: '1.0.0'
  });
});

/**
 * Health check endpoint
 * GET /health
 *
 * Simple health check endpoint for monitoring and load balancers.
 * Returns current server status and timestamp.
 *
 * @returns {Object} Health status with timestamp
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString()
  });
});

// ============================================================================
// API ROUTE MODULES
// ============================================================================

/**
 * Device Management Routes
 * All device-related endpoints are handled by the devices router
 * Base path: /api/devices
 *
 * Available endpoints:
 * - GET /api/devices - List all registered devices
 * - POST /api/devices/register - Register a new device
 */
app.use('/api/devices', require('./routes/devices'));

// ============================================================================
// SERVER STARTUP
// ============================================================================

/**
 * Start the Express server
 * Listens on the configured PORT and logs startup information
 */
app.listen(PORT, () => {
  console.log(`🚀 Digital Signage API Server started successfully`);
  console.log(`📡 Server running on http://localhost:${PORT}`);
  console.log(`🖥️  Admin Dashboard: http://localhost:3000`);
  console.log(`📊 Health Check: http://localhost:${PORT}/health`);
  console.log(`📝 API Documentation: http://localhost:${PORT}/api/devices`);
});
