/**
 * Digital Signage Admin Dashboard - Main Application Component
 *
 * This is the root component of the React-based admin dashboard for the
 * digital signage system. It provides a web interface for administrators
 * to manage devices, content, and monitor system status.
 *
 * Key Features:
 * - Server connectivity monitoring
 * - Device management interface
 * - Real-time status updates
 * - Responsive design with Tailwind CSS
 *
 * @component
 * @author Digital Signage System
 * @version 1.0.0
 */

import React, { useState, useEffect } from 'react';
import DeviceList from './components/DeviceList';

/**
 * Interface defining the structure of server status response
 * Used for type safety when communicating with the backend API
 */
interface ServerStatus {
  /** Human-readable server description */
  message: string;
  /** Current server operational status */
  status: string;
  /** Server version information */
  version: string;
}

/**
 * Main Application Component
 *
 * Renders the complete admin dashboard interface including header,
 * navigation, and main content area. Manages server connectivity
 * status and provides real-time feedback to administrators.
 *
 * @returns {JSX.Element} The complete admin dashboard interface
 */
function App(): JSX.Element {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  /**
   * Server status information
   * Stores the current status of the backend API server
   * null indicates status hasn't been fetched yet
   */
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);

  /**
   * Loading state for initial server status check
   * Used to show loading indicator while checking server connectivity
   */
  const [loading, setLoading] = useState<boolean>(true);

  // ============================================================================
  // EFFECTS AND LIFECYCLE
  // ============================================================================

  /**
   * Effect: Check server connectivity on component mount
   *
   * Performs an initial health check to verify the backend API server
   * is running and accessible. This helps administrators quickly identify
   * connectivity issues.
   */
  useEffect(() => {
    /**
     * Async function to check server status
     * Makes HTTP request to server root endpoint to get status information
     */
    const checkServer = async (): Promise<void> => {
      try {
        // Make request to server status endpoint
        const response = await fetch('http://localhost:3001/');

        // Parse JSON response
        const status: ServerStatus = await response.json();

        // Update state with server status
        setServerStatus(status);
        setLoading(false);

        console.log('✅ Server connectivity verified:', status);

      } catch (err) {
        // Handle connection errors
        console.error('❌ Failed to connect to server:', err);
        setLoading(false);

        // Could set an error state here for user feedback
        // setServerError(true);
      }
    };

    // Execute the server check
    checkServer();
  }, []); // Empty dependency array means this runs once on mount

  // ============================================================================
  // RENDER LOGIC
  // ============================================================================

  /**
   * Loading State Render
   * Shows a simple loading message while checking server connectivity
   */
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Connecting to server...</p>
        </div>
      </div>
    );
  }

  /**
   * Main Application Render
   * Renders the complete dashboard interface with header and main content
   */
  return (
    <div className="min-h-screen bg-gray-100">
      {/* ====================================================================== */}
      {/* HEADER SECTION */}
      {/* ====================================================================== */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            {/* Application Title */}
            <h1 className="text-3xl font-bold text-gray-900">
              Digital Signage Admin
            </h1>

            {/* Server Status Indicator */}
            {serverStatus && (
              <div className="flex items-center space-x-4">
                {/* Status Badge */}
                <div className="flex items-center space-x-2">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      serverStatus.status === 'Running'
                        ? 'bg-green-500'
                        : 'bg-red-500'
                    }`}
                    title={`Server Status: ${serverStatus.status}`}
                  ></div>
                  <span className="text-sm text-gray-500">
                    Server: {serverStatus.status} | v{serverStatus.version}
                  </span>
                </div>
              </div>
            )}

            {/* Show warning if server status couldn't be fetched */}
            {!serverStatus && !loading && (
              <div className="flex items-center space-x-2 text-red-600">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-sm">Server Disconnected</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ====================================================================== */}
      {/* MAIN CONTENT AREA */}
      {/* ====================================================================== */}
      <main className="max-w-7xl mx-auto py-6 px-4">
        {/* Device Management Interface */}
        <DeviceList />

        {/* Future: Additional dashboard sections can be added here */}
        {/* - Content Management */}
        {/* - Analytics Dashboard */}
        {/* - System Settings */}
        {/* - User Management */}
      </main>
    </div>
  );
}

export default App;
