# Digital Signage System

A comprehensive digital signage management system built with Node.js, React, and MongoDB. This system allows you to manage multiple digital display devices, distribute content, and monitor system health from a centralized web-based admin dashboard.

## 🚀 Features

### Current Features

- **Device Management**: Register, monitor, and manage digital signage devices
- **Real-time Status Monitoring**: Live device status updates and connectivity monitoring
- **Web-based Admin Dashboard**: Intuitive React-based interface for system administration
- **RESTful API**: Comprehensive backend API for device and content management
- **Responsive Design**: Mobile-friendly admin interface with Tailwind CSS
- **Database Integration**: MongoDB for reliable data storage and retrieval

### Planned Features

- **Content Management**: Upload and schedule images, videos, and web content
- **Device Groups**: Organize devices into groups for bulk operations
- **User Authentication**: Multi-user support with role-based access control
- **Analytics Dashboard**: Device performance and content analytics
- **Raspberry Pi Client**: Client software for Raspberry Pi display devices
- **Real-time Updates**: WebSocket-based live content updates
- **Content Scheduling**: Advanced scheduling with calendar integration

## 🏗️ Architecture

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
                       │   [Planned]     │
                       └─────────────────┘
```

## 🛠️ Technology Stack

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **Socket.io** - Real-time communication (planned)

### Frontend

- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS framework
- **Headless UI** - Unstyled UI components

### Development Tools

- **Nodemon** - Development server auto-restart
- **Jest** - Testing framework
- **ESLint** - Code linting
- **Prettier** - Code formatting

## 📋 Prerequisites

- **Node.js** 16.x or higher
- **npm** 8.x or higher
- **MongoDB** 5.x or higher
- **Git** for version control

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/spetersen487/digital-signage-system.git
cd digital-signage-system
```

### 2. Install MongoDB

Follow the [MongoDB installation guide](https://docs.mongodb.com/manual/installation/) for your operating system.

### 3. Setup Backend Server

```bash
cd server
npm install

# Create environment file
cp .env.example .env  # Edit with your configuration

# Start the server
npm run dev
```

### 4. Setup Admin Dashboard

```bash
cd admin-dashboard
npm install

# Start the dashboard
npm start
```

### 5. Access the System

- **Admin Dashboard**: http://localhost:3000
- **API Server**: http://localhost:3001
- **API Health Check**: http://localhost:3001/health

## 📖 Documentation

Comprehensive documentation is available in the `docs/` directory:

- **[Architecture Overview](docs/ARCHITECTURE.md)** - System design and component relationships
- **[Setup Guide](docs/SETUP.md)** - Detailed installation and configuration instructions
- **[API Documentation](docs/API.md)** - Complete API reference with examples
- **[User Guide](docs/USER_GUIDE.md)** - Admin dashboard user manual

## 🔧 Configuration

### Environment Variables

**Server (.env):**

```env
PORT=3001
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/signage_system
JWT_SECRET=your-secret-key
```

**Admin Dashboard (.env):**

```env
REACT_APP_API_URL=http://localhost:3001
```

## 📱 Usage

### Register a Device

1. Open the admin dashboard at http://localhost:3000
2. Click "Add Device"
3. Fill in device information:
   - **Device ID**: Unique identifier (e.g., `lobby-display-01`)
   - **Name**: Human-readable name (e.g., `Main Lobby Display`)
   - **Location**: Physical location (e.g., `Building A Lobby`)
4. Click "Register Device"

### Monitor Device Status

- View all devices in the main dashboard
- Check real-time status indicators:
  - 🟢 Online - Device is connected and operational
  - 🔴 Offline - Device is not responding
  - 🟡 Maintenance - Device is temporarily out of service

## 🧪 Testing

### Backend Tests

```bash
cd server
npm test
```

### Frontend Tests

```bash
cd admin-dashboard
npm test
```

## 🚀 Deployment

### Development

```bash
# Start backend
cd server && npm run dev

# Start frontend (in another terminal)
cd admin-dashboard && npm start
```

### Production

```bash
# Build frontend
cd admin-dashboard && npm run build

# Start backend in production mode
cd server && npm start
```

For detailed deployment instructions, see [Setup Guide](docs/SETUP.md).

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 API Examples

### Get All Devices

```bash
curl http://localhost:3001/api/devices
```

### Register New Device

```bash
curl -X POST http://localhost:3001/api/devices/register \
  -H "Content-Type: application/json" \
  -d '{
    "deviceId": "test-device-01",
    "name": "Test Display",
    "location": "Test Location"
  }'
```

### Check Server Health

```bash
curl http://localhost:3001/health
```

## 🔒 Security

- Environment variables for sensitive configuration
- Input validation and sanitization
- CORS configuration for cross-origin requests
- Helmet.js for security headers
- Rate limiting (planned)
- Authentication system (planned)

## 📊 Monitoring

- Real-time device status monitoring
- Server health checks
- Database connection monitoring
- Error logging and tracking
- Performance metrics (planned)

## 🐛 Troubleshooting

### Common Issues

**MongoDB Connection Failed:**

- Ensure MongoDB is running: `sudo systemctl status mongod`
- Check connection string in `.env` file
- Verify network connectivity

**CORS Errors:**

- Update `ALLOWED_ORIGINS` in server configuration
- Ensure frontend and backend URLs are correct

**Port Already in Use:**

- Find process: `lsof -i :3001`
- Kill process: `kill -9 <PID>`
- Use different port in environment variables

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **spetersen487** - Initial development and architecture

## 🙏 Acknowledgments

- React team for the excellent frontend framework
- Express.js community for the robust backend framework
- MongoDB team for the reliable database solution
- Tailwind CSS for the utility-first CSS framework

## 📞 Support

For support and questions:

- Create an issue on GitHub
- Check the [documentation](docs/)
- Review the [troubleshooting guide](docs/SETUP.md#troubleshooting)

## 🗺️ Roadmap

### Version 1.1 (Planned)

- [ ] Content management system
- [ ] File upload functionality
- [ ] Content scheduling
- [ ] Device grouping

### Version 1.2 (Planned)

- [ ] User authentication
- [ ] Role-based access control
- [ ] Raspberry Pi client software
- [ ] Real-time content updates

### Version 2.0 (Future)

- [ ] Analytics dashboard
- [ ] Mobile application
- [ ] Multi-tenant support
- [ ] Advanced scheduling
- [ ] Content templates

---

**Built with ❤️ for digital signage management**
