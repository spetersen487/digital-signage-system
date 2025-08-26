/**
 * Database Configuration Module
 *
 * This module handles the MongoDB database connection for the digital signage system.
 * It uses Mongoose as the ODM (Object Document Mapper) to interact with MongoDB.
 *
 * The connection string can be configured via environment variables for different
 * environments (development, staging, production).
 *
 * @module config/database
 */

const mongoose = require('mongoose');

/**
 * Establishes connection to MongoDB database
 *
 * This function connects to MongoDB using the connection string from environment
 * variables or falls back to a local development database. It includes error
 * handling and will terminate the process if connection fails.
 *
 * Connection string format:
 * - Local: mongodb://localhost:27017/signage_system
 * - Remote: mongodb://username:password@host:port/database
 * - MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/database
 *
 * @async
 * @function connectDB
 * @returns {Promise<void>} Resolves when connection is established
 * @throws {Error} Throws error if connection fails and exits process
 */
const connectDB = async () => {
  try {
    // Attempt to connect to MongoDB
    // Priority: MONGODB_URI environment variable > local development database
    const connectionString = process.env.MONGODB_URI || 'mongodb://localhost:27017/signage_system';

    const conn = await mongoose.connect(connectionString, {
      // Mongoose connection options for better reliability
      // These options are set by default in newer versions but included for clarity
    });

    // Log successful connection with host information
    console.log(`✅ MongoDB Connected Successfully`);
    console.log(`🗄️  Database Host: ${conn.connection.host}`);
    console.log(`📊 Database Name: ${conn.connection.name}`);
    console.log(`🔌 Connection State: ${conn.connection.readyState === 1 ? 'Connected' : 'Disconnected'}`);

  } catch (error) {
    // Log detailed error information for debugging
    console.error('❌ Database Connection Failed:');
    console.error('Error Message:', error.message);
    console.error('Error Code:', error.code);

    // Exit the process with failure code
    // This ensures the application doesn't start without a database connection
    console.error('🚨 Shutting down server due to database connection failure');
    process.exit(1);
  }
};

// Export the connection function for use in the main server file
module.exports = connectDB;
