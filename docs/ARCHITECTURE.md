# Digital Signage System Architecture

## Overview

This is a comprehensive digital signage management system designed to control and manage digital displays across multiple locations. The system consists of a centralized server backend, a web-based admin dashboard, and client applications that run on display devices (primarily Raspberry Pi devices).

## System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Admin Web     │    │   API Server    │    │    MongoDB      │
│   Dashboard     │◄──►│   (Node.js)     │◄──►│   Database      │
│   (React)       │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                │ HTTP API
                                ▼
                       ┌─────────────────┐
                       │   Pi Clients    │
                       │  (Raspberry Pi) │
                       │                 │
                       └─────────────────┘
```

## Core Components

### 1. API Server (`/server`)
- **Technology**: Node.js with Express.js framework
- **Port**: 3001 (default)
- **Purpose**: Central backend that manages devices, content, and provides REST API
- **Key Features**:
  - Device registration and management
  - Content management and scheduling
  - Real-time communication with display clients
  - Database operations
  - Security middleware (Helmet, CORS)
  - Request logging (Morgan)

### 2. Admin Dashboard (`/admin-dashboard`)
- **Technology**: React 19 with TypeScript
- **Port**: 3000 (default)
- **Purpose**: Web-based interface for system administration
- **Key Features**:
  - Device management (view, add, monitor status)
  - Content upload and scheduling
  - Real-time dashboard with server status
  - Responsive design with Tailwind CSS

### 3. Database
- **Technology**: MongoDB
- **Purpose**: Persistent storage for all system data
- **Collections**:
  - `devices`: Store device information and status
  - `content`: Store content metadata and scheduling information

### 4. Pi Client (`/pi-client`)
- **Status**: Placeholder (not yet implemented)
- **Intended Technology**: Python or Node.js
- **Purpose**: Client application for Raspberry Pi devices
- **Planned Features**:
  - Connect to central server
  - Download and display content
  - Report device status
  - Handle content scheduling

## Data Models

### Device Model
```javascript
{
  deviceId: String (unique),     // Unique identifier for the device
  name: String,                  // Human-readable device name
  location: String,              // Physical location description
  status: String,                // 'online', 'offline', 'maintenance'
  lastSeen: Date,               // Last communication timestamp
  currentContent: ObjectId,      // Reference to current content
  timestamps: true              // createdAt, updatedAt
}
```

### Content Model
```javascript
{
  title: String,                 // Content title
  type: String,                  // 'image', 'video', 'webpage', 'text'
  filePath: String,             // Path to uploaded file
  url: String,                  // URL for web content
  duration: Number,             // Display duration in seconds (default: 30)
  schedule: {
    startTime: String,          // Start time for scheduled content
    endTime: String,            // End time for scheduled content
    days: [String]              // Days of week for scheduling
  },
  assignedDevices: [ObjectId],  // Array of device references
  timestamps: true              // createdAt, updatedAt
}
```

## API Endpoints

### Server Status
- `GET /` - Server status and version information
- `GET /health` - Health check endpoint

### Device Management
- `GET /api/devices` - List all registered devices
- `POST /api/devices/register` - Register a new device

## Technology Stack

### Backend Dependencies
- **express**: Web application framework
- **mongoose**: MongoDB object modeling
- **cors**: Cross-origin resource sharing
- **helmet**: Security middleware
- **morgan**: HTTP request logger
- **dotenv**: Environment variable management
- **bcryptjs**: Password hashing (for future authentication)
- **jsonwebtoken**: JWT token handling (for future authentication)
- **multer**: File upload handling
- **sharp**: Image processing
- **socket.io**: Real-time communication
- **node-cron**: Task scheduling

### Frontend Dependencies
- **react**: UI library
- **typescript**: Type safety
- **tailwindcss**: Utility-first CSS framework
- **@headlessui/react**: Unstyled UI components
- **@heroicons/react**: Icon library
- **axios**: HTTP client
- **socket.io-client**: Real-time communication
- **react-dropzone**: File upload component
- **react-hot-toast**: Toast notifications

## Security Features

- **Helmet**: Sets various HTTP headers for security
- **CORS**: Configured for cross-origin requests
- **Input Validation**: Express validator for request validation
- **Rate Limiting**: Express rate limit for API protection
- **Compression**: Response compression for performance

## Development Features

- **Hot Reload**: Nodemon for server development
- **Testing**: Jest and Supertest for backend testing
- **Code Quality**: ESLint and TypeScript for frontend
- **Build Tools**: React Scripts for frontend build process

## Deployment Considerations

- **Environment Variables**: Configured via .env files
- **Database**: MongoDB connection string configurable
- **Port Configuration**: Configurable via environment variables
- **Static Files**: Express serves uploaded content
- **Process Management**: Ready for PM2 or similar process managers

## Future Enhancements

1. **Authentication System**: User login and role-based access
2. **Content Scheduling**: Advanced scheduling with calendar integration
3. **Analytics**: Display analytics and reporting
4. **Multi-tenant**: Support for multiple organizations
5. **Mobile App**: Mobile application for device management
6. **Real-time Updates**: WebSocket-based real-time content updates
7. **Content Templates**: Pre-built content templates
8. **Device Groups**: Grouping devices for bulk operations
