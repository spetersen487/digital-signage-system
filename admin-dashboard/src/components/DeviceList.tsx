/**
 * Device List Component
 *
 * This component displays a comprehensive list of all registered digital signage
 * devices in the system. It provides real-time status information, device details,
 * and management capabilities for administrators.
 *
 * Key Features:
 * - Real-time device status display
 * - Device registration interface
 * - Status color coding for quick visual assessment
 * - Responsive grid layout
 * - Auto-refresh capabilities
 *
 * @component
 */

import React, { useState, useEffect } from 'react';
import AddDevice from './AddDevice';

/**
 * Interface defining the structure of a device object
 * Matches the Device model from the backend API
 */
interface Device {
  /** MongoDB ObjectId for the device */
  _id: string;
  /** Unique device identifier (human-readable) */
  deviceId: string;
  /** Human-readable device name */
  name: string;
  /** Physical location description */
  location: string;
  /** Current operational status */
  status: 'online' | 'offline' | 'maintenance';
  /** ISO timestamp of last communication */
  lastSeen: string;
  /** Optional: Currently displayed content reference */
  currentContent?: {
    _id: string;
    title: string;
    type: string;
  };
  /** Creation timestamp */
  createdAt?: string;
  /** Last update timestamp */
  updatedAt?: string;
}

/**
 * Device List Component
 *
 * Renders a list of all registered devices with their current status,
 * location information, and management controls. Provides real-time
 * updates and visual status indicators.
 *
 * @returns {JSX.Element} Device list interface
 */
const DeviceList: React.FC = (): JSX.Element => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  /**
   * Array of all registered devices
   * Updated when devices are fetched from the API or when new devices are added
   */
  const [devices, setDevices] = useState<Device[]>([]);

  /**
   * Loading state for device data fetching
   * Used to show loading indicator while API request is in progress
   */
  const [loading, setLoading] = useState<boolean>(true);

  /**
   * Error state for handling API failures
   * Stores error message if device fetching fails
   */
  const [error, setError] = useState<string | null>(null);

  // ============================================================================
  // EFFECTS AND LIFECYCLE
  // ============================================================================

  /**
   * Effect: Fetch devices on component mount
   * Loads the initial list of devices when the component first renders
   */
  useEffect(() => {
    fetchDevices();
  }, []);

  /**
   * Effect: Set up auto-refresh for device status
   * Periodically refreshes device list to show real-time status updates
   */
  useEffect(() => {
    // Set up interval to refresh device list every 30 seconds
    const refreshInterval = setInterval(() => {
      fetchDevices();
    }, 30000); // 30 seconds

    // Cleanup interval on component unmount
    return () => clearInterval(refreshInterval);
  }, []);

  // ============================================================================
  // API FUNCTIONS
  // ============================================================================

  /**
   * Fetches the list of devices from the backend API
   *
   * Makes a GET request to the devices endpoint and updates the component
   * state with the retrieved device data. Handles loading states and errors.
   *
   * @async
   * @function fetchDevices
   * @returns {Promise<void>}
   */
  const fetchDevices = async (): Promise<void> => {
    try {
      setError(null); // Clear any previous errors

      // Make API request to get all devices
      const response = await fetch('http://localhost:3001/api/devices');

      // Check if request was successful
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Parse JSON response
      const data: Device[] = await response.json();

      // Update state with fetched devices
      setDevices(data);
      setLoading(false);

      console.log(`📱 Fetched ${data.length} devices from server`);

    } catch (error) {
      console.error('❌ Failed to fetch devices:', error);
      setError(error instanceof Error ? error.message : 'Unknown error occurred');
      setLoading(false);
    }
  };

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================

  /**
   * Returns appropriate CSS classes for device status badges
   *
   * Provides visual color coding for different device statuses to allow
   * administrators to quickly assess system health at a glance.
   *
   * @param {string} status - The device status
   * @returns {string} CSS classes for status styling
   */
  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'online':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'offline':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  /**
   * Formats the last seen timestamp for display
   *
   * @param {string} lastSeen - ISO timestamp string
   * @returns {string} Human-readable time difference
   */
  const formatLastSeen = (lastSeen: string): string => {
    const now = new Date();
    const lastSeenDate = new Date(lastSeen);
    const diffInMinutes = Math.floor((now.getTime() - lastSeenDate.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;

    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  // ============================================================================
  // RENDER LOGIC
  // ============================================================================

  /**
   * Loading State Render
   * Shows loading spinner while device data is being fetched
   */
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading devices...</p>
        </div>
      </div>
    );
  }

  /**
   * Error State Render
   * Shows error message if device fetching failed
   */
  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center py-8">
          <div className="text-red-600 mb-4">
            <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="font-medium">Failed to load devices</p>
            <p className="text-sm text-gray-600 mt-1">{error}</p>
          </div>
          <button
            onClick={fetchDevices}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  /**
   * Main Component Render
   * Displays the complete device list interface
   */
  return (
    <div className="bg-white rounded-lg shadow p-6">
      {/* ====================================================================== */}
      {/* HEADER SECTION */}
      {/* ====================================================================== */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Connected Devices</h2>
          <p className="text-sm text-gray-600 mt-1">
            Manage and monitor your digital signage devices
          </p>
        </div>

        {/* Device Registration Button */}
        <AddDevice onDeviceAdded={fetchDevices} />
      </div>

      {/* Device Count Summary */}
      {devices.length > 0 && (
        <div className="mb-4 flex space-x-4 text-sm">
          <span className="text-gray-600">
            Total: <span className="font-medium">{devices.length}</span>
          </span>
          <span className="text-green-600">
            Online: <span className="font-medium">
              {devices.filter(d => d.status === 'online').length}
            </span>
          </span>
          <span className="text-red-600">
            Offline: <span className="font-medium">
              {devices.filter(d => d.status === 'offline').length}
            </span>
          </span>
          <span className="text-yellow-600">
            Maintenance: <span className="font-medium">
              {devices.filter(d => d.status === 'maintenance').length}
            </span>
          </span>
        </div>
      )}

      {/* ====================================================================== */}
      {/* DEVICE LIST CONTENT */}
      {/* ====================================================================== */}
      {devices.length === 0 ? (
        /* Empty State */
        <div className="text-center py-12">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No devices registered</h3>
          <p className="text-gray-500 mb-4">
            Get started by registering your first digital signage device.
          </p>
          <AddDevice onDeviceAdded={fetchDevices} />
        </div>
      ) : (
        /* Device Grid */
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {devices.map((device) => (
            <div
              key={device._id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              {/* Device Header */}
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 truncate">
                    {device.name}
                  </h3>
                  <p className="text-sm text-gray-600 truncate">
                    {device.location}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    ID: {device.deviceId}
                  </p>
                </div>

                {/* Status Badge */}
                <span className={`
                  px-2 py-1 rounded-full text-xs font-medium border
                  ${getStatusColor(device.status)}
                `}>
                  {device.status}
                </span>
              </div>

              {/* Device Footer */}
              <div className="text-xs text-gray-500 border-t pt-2">
                <div className="flex justify-between items-center">
                  <span>Last seen: {formatLastSeen(device.lastSeen)}</span>
                  {device.currentContent && (
                    <span className="text-blue-600" title={device.currentContent.title}>
                      📺 Content active
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DeviceList;
