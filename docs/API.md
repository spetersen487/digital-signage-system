# Digital Signage System API Documentation

## Overview

The Digital Signage API provides RESTful endpoints for managing digital signage devices, content, and system operations. The API is built with Node.js and Express, uses MongoDB for data storage, and follows REST conventions.

**Base URL**: `http://localhost:3001`  
**Content-Type**: `application/json`  
**Authentication**: None (to be implemented)

## API Endpoints

### Server Status

#### Get Server Status
Returns basic server information and health status.

```http
GET /
```

**Response:**
```json
{
  "message": "Digital Signage API Server",
  "status": "Running",
  "version": "1.0.0"
}
```

#### Health Check
Simple health check endpoint for monitoring.

```http
GET /health
```

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Device Management

#### List All Devices
Retrieves all registered devices with optional filtering.

```http
GET /api/devices
```

**Query Parameters:**
- `status` (optional): Filter by device status (`online`, `offline`, `maintenance`)
- `location` (optional): Filter by location (partial match, case-insensitive)

**Example Request:**
```http
GET /api/devices?status=online&location=lobby
```

**Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "deviceId": "lobby-display-01",
    "name": "Main Lobby Display",
    "location": "Building A Main Lobby",
    "status": "online",
    "lastSeen": "2024-01-15T10:30:00.000Z",
    "currentContent": null,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
]
```

#### Register New Device
Registers a new digital signage device in the system.

```http
POST /api/devices/register
```

**Request Body:**
```json
{
  "deviceId": "conference-room-a",
  "name": "Conference Room A Display",
  "location": "Building B, Floor 2, Conference Room A"
}
```

**Response (201 Created):**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "deviceId": "conference-room-a",
  "name": "Conference Room A Display",
  "location": "Building B, Floor 2, Conference Room A",
  "status": "online",
  "lastSeen": "2024-01-15T10:35:00.000Z",
  "createdAt": "2024-01-15T10:35:00.000Z",
  "updatedAt": "2024-01-15T10:35:00.000Z"
}
```

**Error Response (400 Bad Request):**
```json
{
  "error": "Device already exists",
  "message": "A device with deviceId 'conference-room-a' is already registered",
  "field": "deviceId"
}
```

#### Get Specific Device
Retrieves detailed information about a specific device.

```http
GET /api/devices/:id
```

**Parameters:**
- `id`: Device ObjectId or deviceId

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "deviceId": "lobby-display-01",
  "name": "Main Lobby Display",
  "location": "Building A Main Lobby",
  "status": "online",
  "lastSeen": "2024-01-15T10:30:00.000Z",
  "currentContent": {
    "_id": "507f1f77bcf86cd799439020",
    "title": "Welcome Message",
    "type": "image",
    "duration": 30
  },
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

#### Update Device Status
Updates the operational status of a device.

```http
PUT /api/devices/:id/status
```

**Parameters:**
- `id`: Device ObjectId or deviceId

**Request Body:**
```json
{
  "status": "maintenance"
}
```

**Valid Status Values:**
- `online`: Device is operational and connected
- `offline`: Device is not responding or disconnected
- `maintenance`: Device is temporarily out of service

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "deviceId": "lobby-display-01",
  "name": "Main Lobby Display",
  "location": "Building A Main Lobby",
  "status": "maintenance",
  "lastSeen": "2024-01-15T10:35:00.000Z",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-15T10:35:00.000Z"
}
```

#### Delete Device
Permanently removes a device from the system.

```http
DELETE /api/devices/:id
```

**Parameters:**
- `id`: Device ObjectId or deviceId

**Response:**
```json
{
  "message": "Device deleted successfully",
  "deletedDevice": {
    "id": "507f1f77bcf86cd799439011",
    "deviceId": "lobby-display-01",
    "name": "Main Lobby Display"
  }
}
```

## Data Models

### Device Model
```javascript
{
  _id: ObjectId,              // MongoDB document ID
  deviceId: String,           // Unique device identifier (required, unique)
  name: String,               // Human-readable device name (required)
  location: String,           // Physical location description (required)
  status: String,             // 'online' | 'offline' | 'maintenance' (default: 'offline')
  lastSeen: Date,             // Last communication timestamp (default: now)
  currentContent: ObjectId,   // Reference to Content document (optional)
  createdAt: Date,            // Document creation timestamp (auto)
  updatedAt: Date             // Document update timestamp (auto)
}
```

### Content Model (Future Implementation)
```javascript
{
  _id: ObjectId,              // MongoDB document ID
  title: String,              // Content title (required)
  type: String,               // 'image' | 'video' | 'webpage' | 'text' (required)
  filePath: String,           // File system path for uploaded content
  url: String,                // URL for web content
  textContent: String,        // Text content for text type
  duration: Number,           // Display duration in seconds (default: 30)
  priority: Number,           // Display priority (0-100, default: 0)
  isActive: Boolean,          // Whether content is active (default: true)
  schedule: {
    startTime: String,        // Start time (HH:MM format)
    endTime: String,          // End time (HH:MM format)
    days: [String]            // Days of week
  },
  assignedDevices: [ObjectId], // Array of device references
  createdAt: Date,            // Document creation timestamp (auto)
  updatedAt: Date             // Document update timestamp (auto)
}
```

## Error Handling

### HTTP Status Codes
- `200 OK`: Request successful
- `201 Created`: Resource created successfully
- `400 Bad Request`: Invalid request data or validation error
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

### Error Response Format
```json
{
  "error": "Error type",
  "message": "Detailed error message",
  "field": "fieldName",           // For validation errors
  "validationErrors": [           // For multiple validation errors
    {
      "field": "fieldName",
      "message": "Field-specific error message"
    }
  ]
}
```

## Rate Limiting

Currently no rate limiting is implemented. In production, consider implementing:
- Rate limiting per IP address
- Authentication-based rate limiting
- Different limits for different endpoint types

## Authentication

Authentication is not currently implemented. Future implementation should include:
- JWT-based authentication
- Role-based access control (admin, operator, viewer)
- API key authentication for device clients
- Session management

## CORS Configuration

CORS is currently configured to allow all origins for development. In production:
- Restrict origins to known domains
- Configure appropriate headers
- Implement preflight request handling

## Future Endpoints

### Content Management
- `GET /api/content` - List all content
- `POST /api/content/upload` - Upload new content
- `PUT /api/content/:id` - Update content
- `DELETE /api/content/:id` - Delete content
- `POST /api/content/:id/assign` - Assign content to devices

### Analytics
- `GET /api/analytics/devices` - Device usage analytics
- `GET /api/analytics/content` - Content performance analytics
- `GET /api/analytics/system` - System health metrics

### User Management
- `POST /api/auth/login` - User authentication
- `POST /api/auth/logout` - User logout
- `GET /api/users` - List users
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
