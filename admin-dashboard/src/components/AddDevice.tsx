/**
 * Add Device Component
 *
 * This component provides a modal interface for registering new digital signage
 * devices in the system. It includes form validation, error handling, and
 * integrates with the backend API to create new device records.
 *
 * Key Features:
 * - Modal-based device registration form
 * - Real-time form validation
 * - API integration with error handling
 * - Loading states and user feedback
 * - Responsive design
 *
 * @component
 */

import React, { useState } from 'react';

/**
 * Props interface for the AddDevice component
 */
interface AddDeviceProps {
  /** Callback function called when a device is successfully added */
  onDeviceAdded: () => void;
}

/**
 * Add Device Component
 *
 * Renders a button that opens a modal form for registering new devices.
 * Handles form submission, validation, and API communication.
 *
 * @param {AddDeviceProps} props - Component props
 * @returns {JSX.Element} Add device button and modal interface
 */
const AddDevice: React.FC<AddDeviceProps> = ({ onDeviceAdded }): JSX.Element => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  /**
   * Modal visibility state
   * Controls whether the device registration modal is open or closed
   */
  const [isOpen, setIsOpen] = useState<boolean>(false);

  /**
   * Form field states
   * Stores the current values of all form inputs
   */
  const [deviceId, setDeviceId] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [location, setLocation] = useState<string>('');

  /**
   * Loading state for form submission
   * Prevents multiple submissions and shows loading feedback
   */
  const [loading, setLoading] = useState<boolean>(false);

  /**
   * Error state for form validation and API errors
   * Stores error messages to display to the user
   */
  const [error, setError] = useState<string | null>(null);

  /**
   * Form validation state
   * Tracks which fields have been touched for validation display
   */
  const [touched, setTouched] = useState<{
    deviceId: boolean;
    name: boolean;
    location: boolean;
  }>({
    deviceId: false,
    name: false,
    location: false
  });

  // ============================================================================
  // FORM VALIDATION
  // ============================================================================

  /**
   * Validates the device ID format
   * Device IDs should be alphanumeric with hyphens and underscores only
   *
   * @param {string} id - Device ID to validate
   * @returns {string | null} Error message or null if valid
   */
  const validateDeviceId = (id: string): string | null => {
    if (!id.trim()) return 'Device ID is required';
    if (id.length < 3) return 'Device ID must be at least 3 characters';
    if (id.length > 50) return 'Device ID must be less than 50 characters';
    if (!/^[a-zA-Z0-9-_]+$/.test(id)) {
      return 'Device ID can only contain letters, numbers, hyphens, and underscores';
    }
    return null;
  };

  /**
   * Validates the device name
   *
   * @param {string} deviceName - Device name to validate
   * @returns {string | null} Error message or null if valid
   */
  const validateName = (deviceName: string): string | null => {
    if (!deviceName.trim()) return 'Device name is required';
    if (deviceName.length > 100) return 'Device name must be less than 100 characters';
    return null;
  };

  /**
   * Validates the device location
   *
   * @param {string} deviceLocation - Device location to validate
   * @returns {string | null} Error message or null if valid
   */
  const validateLocation = (deviceLocation: string): string | null => {
    if (!deviceLocation.trim()) return 'Device location is required';
    if (deviceLocation.length > 200) return 'Location must be less than 200 characters';
    return null;
  };

  /**
   * Checks if the form is valid
   *
   * @returns {boolean} True if all fields are valid
   */
  const isFormValid = (): boolean => {
    return !validateDeviceId(deviceId) &&
           !validateName(name) &&
           !validateLocation(location);
  };

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================

  /**
   * Handles form submission
   *
   * Validates form data, makes API request to register device,
   * and handles success/error responses.
   *
   * @param {React.FormEvent} e - Form submission event
   */
  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();

    // Clear any previous errors
    setError(null);

    // Validate form before submission
    if (!isFormValid()) {
      setError('Please fix the validation errors before submitting');
      return;
    }

    setLoading(true);

    try {
      // Make API request to register device
      const response = await fetch('http://localhost:3001/api/devices/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          deviceId: deviceId.trim(),
          name: name.trim(),
          location: location.trim()
        }),
      });

      if (response.ok) {
        // Success: Reset form and close modal
        resetForm();
        setIsOpen(false);
        onDeviceAdded(); // Notify parent component to refresh device list

        console.log(`✅ Device registered successfully: ${deviceId}`);

      } else {
        // Handle API errors
        const errorData = await response.json();
        setError(errorData.message || 'Failed to register device');
        console.error('❌ Device registration failed:', errorData);
      }

    } catch (error) {
      // Handle network errors
      console.error('❌ Network error during device registration:', error);
      setError('Network error. Please check your connection and try again.');

    } finally {
      setLoading(false);
    }
  };

  /**
   * Resets the form to initial state
   */
  const resetForm = (): void => {
    setDeviceId('');
    setName('');
    setLocation('');
    setError(null);
    setTouched({
      deviceId: false,
      name: false,
      location: false
    });
  };

  /**
   * Handles modal close
   * Resets form when modal is closed
   */
  const handleClose = (): void => {
    resetForm();
    setIsOpen(false);
  };

  /**
   * Handles field blur events for validation
   *
   * @param {string} field - Field name that was blurred
   */
  const handleBlur = (field: keyof typeof touched): void => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  // ============================================================================
  // RENDER LOGIC
  // ============================================================================

  return (
    <>
      {/* ====================================================================== */}
      {/* TRIGGER BUTTON */}
      {/* ====================================================================== */}
      <button
        onClick={() => setIsOpen(true)}
        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700
                   transition-colors duration-200 flex items-center space-x-2"
        title="Register a new digital signage device"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        <span>Add Device</span>
      </button>

      {/* ====================================================================== */}
      {/* MODAL OVERLAY */}
      {/* ====================================================================== */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-screen overflow-y-auto">

            {/* Modal Header */}
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">Register New Device</h3>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                title="Close modal"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Error Display */}
            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm">{error}</span>
                </div>
              </div>
            )}

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Device ID Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Device ID *
                </label>
                <input
                  type="text"
                  value={deviceId}
                  onChange={(e) => setDeviceId(e.target.value)}
                  onBlur={() => handleBlur('deviceId')}
                  className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2
                    ${touched.deviceId && validateDeviceId(deviceId)
                      ? 'border-red-300 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                    }`}
                  placeholder="e.g., lobby-display-01, pi-001"
                  required
                />
                {touched.deviceId && validateDeviceId(deviceId) && (
                  <p className="mt-1 text-sm text-red-600">{validateDeviceId(deviceId)}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Unique identifier for the device (letters, numbers, hyphens, underscores only)
                </p>
              </div>

              {/* Device Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Device Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => handleBlur('name')}
                  className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2
                    ${touched.name && validateName(name)
                      ? 'border-red-300 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                    }`}
                  placeholder="e.g., Main Lobby Display, Conference Room A Screen"
                  required
                />
                {touched.name && validateName(name) && (
                  <p className="mt-1 text-sm text-red-600">{validateName(name)}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Human-readable name for easy identification
                </p>
              </div>

              {/* Location Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location *
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  onBlur={() => handleBlur('location')}
                  className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2
                    ${touched.location && validateLocation(location)
                      ? 'border-red-300 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                    }`}
                  placeholder="e.g., Building A Main Lobby, Floor 2 Conference Room"
                  required
                />
                {touched.location && validateLocation(location) && (
                  <p className="mt-1 text-sm text-red-600">{validateLocation(location)}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Physical location where the device is installed
                </p>
              </div>

              {/* Form Actions */}
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !isFormValid()}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700
                           disabled:opacity-50 disabled:cursor-not-allowed transition-colors
                           flex items-center space-x-2"
                >
                  {loading && (
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  )}
                  <span>{loading ? 'Registering...' : 'Register Device'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AddDevice;
