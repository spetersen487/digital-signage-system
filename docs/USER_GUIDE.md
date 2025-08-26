# Digital Signage System - User Guide

## Overview

The Digital Signage Admin Dashboard is a web-based interface that allows administrators to manage digital signage devices, monitor system status, and control content distribution across multiple display locations.

## Getting Started

### Accessing the Dashboard

1. Open your web browser
2. Navigate to the admin dashboard URL (typically `http://localhost:3000` for development)
3. The dashboard will automatically check server connectivity and display the main interface

### Dashboard Layout

The admin dashboard consists of:

- **Header**: Shows the application title and server status
- **Main Content Area**: Displays device management interface
- **Status Indicators**: Real-time server connectivity and device status

## Device Management

### Understanding Device Status

Each device in the system can have one of three statuses:

- 🟢 **Online**: Device is connected and functioning normally
- 🔴 **Offline**: Device is not responding or disconnected
- 🟡 **Maintenance**: Device is temporarily out of service

### Viewing Devices

The main dashboard displays all registered devices in a grid layout. Each device card shows:

- **Device Name**: Human-readable identifier
- **Location**: Physical location description
- **Device ID**: Unique technical identifier
- **Status Badge**: Current operational status
- **Last Seen**: Time since last communication
- **Content Indicator**: Shows if content is currently active

#### Device Summary

At the top of the device list, you'll see a summary showing:
- Total number of devices
- Count of online devices
- Count of offline devices
- Count of devices in maintenance

### Registering New Devices

To add a new digital signage device:

1. **Click "Add Device"** button in the top-right corner of the device list
2. **Fill in the registration form**:
   - **Device ID**: Enter a unique identifier (e.g., `lobby-display-01`, `conference-room-a`)
     - Use only letters, numbers, hyphens, and underscores
     - Must be 3-50 characters long
     - Must be unique across all devices
   - **Device Name**: Enter a descriptive name (e.g., `Main Lobby Display`)
     - This appears in the dashboard for easy identification
     - Maximum 100 characters
   - **Location**: Describe the physical location (e.g., `Building A Main Lobby`)
     - Helps identify where the device is physically located
     - Maximum 200 characters
3. **Click "Register Device"** to save
4. The device will appear in the device list with "online" status

#### Device ID Guidelines

Choose device IDs that are:
- **Descriptive**: `lobby-display-01` instead of `device1`
- **Consistent**: Use a naming convention across all devices
- **Location-based**: Include building, floor, or room information
- **Scalable**: Allow for future expansion (use numbers like `01`, `02`)

**Examples of good device IDs:**
- `building-a-lobby-01`
- `conf-room-a-display`
- `floor-2-hallway-east`
- `cafeteria-menu-board`

### Device Information

Each device card displays essential information:

#### Device Details
- **Name**: The human-readable device name
- **Location**: Physical location description
- **Device ID**: Technical identifier used by the device software

#### Status Information
- **Current Status**: Online, Offline, or Maintenance
- **Last Seen**: How long ago the device last communicated with the server
- **Content Status**: Whether content is currently being displayed

#### Status Indicators

**Last Seen Times:**
- `Just now`: Device communicated within the last minute
- `5m ago`: Device last seen 5 minutes ago
- `2h ago`: Device last seen 2 hours ago
- `3d ago`: Device last seen 3 days ago

**Content Indicators:**
- 📺 **Content active**: Device is currently displaying content
- No indicator: No content assigned or device is idle

## System Monitoring

### Server Status

The header displays real-time server status:

- 🟢 **Green dot**: Server is running normally
- 🔴 **Red dot**: Server connection issues
- **Version info**: Current server version

### Auto-Refresh

The dashboard automatically refreshes device information every 30 seconds to provide real-time status updates.

### Connectivity Issues

If you see "Server Disconnected" in the header:

1. **Check your internet connection**
2. **Verify the server is running** (contact your system administrator)
3. **Refresh the page** to retry connection
4. **Check the server URL** in your browser address bar

## Best Practices

### Device Naming

- Use consistent naming conventions
- Include location information in names
- Keep names descriptive but concise
- Avoid special characters in device IDs

### Monitoring

- **Regular Checks**: Review device status daily
- **Investigate Offline Devices**: Check devices that haven't been seen recently
- **Plan Maintenance**: Use maintenance status for scheduled downtime

### Organization

- **Group by Location**: Organize devices by building, floor, or area
- **Document Locations**: Keep detailed location descriptions
- **Track Changes**: Note when devices are moved or reconfigured

## Troubleshooting

### Common Issues

#### Device Shows as Offline
**Possible Causes:**
- Device is powered off or disconnected
- Network connectivity issues
- Device software not running
- Firewall blocking communication

**Solutions:**
1. Check device power and network connections
2. Restart the device
3. Verify network settings
4. Contact technical support

#### Cannot Register Device
**Possible Causes:**
- Device ID already exists
- Invalid characters in device ID
- Required fields missing
- Server connectivity issues

**Solutions:**
1. Choose a different, unique device ID
2. Check device ID format (letters, numbers, hyphens, underscores only)
3. Fill in all required fields
4. Check server connection status

#### Dashboard Not Loading
**Possible Causes:**
- Server is not running
- Network connectivity issues
- Browser compatibility issues
- Incorrect URL

**Solutions:**
1. Verify server is running
2. Check internet connection
3. Try a different browser
4. Confirm the correct dashboard URL

### Getting Help

If you encounter issues:

1. **Check the server status** indicator in the dashboard header
2. **Try refreshing** the page
3. **Check your network connection**
4. **Contact your system administrator** with:
   - Description of the issue
   - Steps you've already tried
   - Any error messages
   - Browser and operating system information

## Future Features

The following features are planned for future releases:

### Content Management
- Upload images, videos, and web content
- Schedule content to display at specific times
- Assign content to specific devices or groups
- Content preview and approval workflow

### Advanced Device Management
- Device grouping and bulk operations
- Remote device control and configuration
- Device health monitoring and alerts
- Automatic device discovery

### Analytics and Reporting
- Device uptime and performance metrics
- Content display analytics
- System usage reports
- Custom dashboards and alerts

### User Management
- Multiple user accounts with different permission levels
- Role-based access control (admin, operator, viewer)
- Activity logging and audit trails
- Single sign-on integration

### Mobile Support
- Mobile-responsive dashboard
- Native mobile app for device management
- Push notifications for device alerts
- Offline capability for critical functions

## Keyboard Shortcuts

- **Ctrl/Cmd + R**: Refresh the dashboard
- **Escape**: Close any open modal dialogs
- **Tab**: Navigate between form fields
- **Enter**: Submit forms or confirm actions

## Browser Support

The dashboard is compatible with:
- **Chrome**: Version 90+
- **Firefox**: Version 88+
- **Safari**: Version 14+
- **Edge**: Version 90+

For the best experience, use the latest version of your preferred browser with JavaScript enabled.

## Data Privacy

The system collects and stores:
- Device identification and location information
- Device status and connectivity data
- System usage and performance metrics

All data is stored securely and used only for system operation and monitoring purposes.
