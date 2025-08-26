# Digital Signage System - Setup Guide

## Overview

This guide will help you set up and deploy the Digital Signage System on your local machine or production environment. The system consists of three main components:

1. **Backend API Server** (Node.js/Express)
2. **Admin Dashboard** (React/TypeScript)
3. **Database** (MongoDB)

## Prerequisites

### System Requirements
- **Node.js**: Version 16.x or higher
- **npm**: Version 8.x or higher (comes with Node.js)
- **MongoDB**: Version 5.x or higher
- **Git**: For cloning the repository
- **Modern Web Browser**: Chrome, Firefox, Safari, or Edge

### Hardware Requirements
- **Minimum**: 2GB RAM, 10GB disk space
- **Recommended**: 4GB RAM, 20GB disk space
- **For Production**: 8GB RAM, 50GB disk space

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/spetersen487/digital-signage-system.git
cd digital-signage-system
```

### 2. Install MongoDB

#### Option A: Local MongoDB Installation

**macOS (using Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Ubuntu/Debian:**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-5.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/5.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-5.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

**Windows:**
1. Download MongoDB Community Server from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Run the installer and follow the setup wizard
3. Start MongoDB as a Windows service

#### Option B: MongoDB Atlas (Cloud)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string
4. Use the connection string in your environment configuration

### 3. Backend Server Setup

Navigate to the server directory and install dependencies:

```bash
cd server
npm install
```

#### Environment Configuration

Create a `.env` file in the `server` directory:

```bash
cp .env.example .env  # If example exists, or create new file
```

Add the following environment variables to `.env`:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/signage_system

# Security (for future implementation)
JWT_SECRET=your-super-secret-jwt-key-here
BCRYPT_ROUNDS=12

# File Upload Configuration
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760  # 10MB in bytes

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

#### Start the Backend Server

**Development Mode (with auto-restart):**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

The server will start on `http://localhost:3001`

### 4. Admin Dashboard Setup

Open a new terminal and navigate to the admin dashboard directory:

```bash
cd admin-dashboard
npm install
```

#### Environment Configuration

Create a `.env` file in the `admin-dashboard` directory:

```env
# API Configuration
REACT_APP_API_URL=http://localhost:3001

# Development Configuration
REACT_APP_ENV=development
```

#### Start the Admin Dashboard

**Development Mode:**
```bash
npm start
```

The dashboard will start on `http://localhost:3000` and automatically open in your browser.

**Production Build:**
```bash
npm run build
```

## Verification

### 1. Check Backend Server

Visit `http://localhost:3001` in your browser. You should see:

```json
{
  "message": "Digital Signage API Server",
  "status": "Running",
  "version": "1.0.0"
}
```

### 2. Check Database Connection

Look for this message in the server console:
```
✅ MongoDB Connected Successfully
🗄️  Database Host: localhost
📊 Database Name: signage_system
```

### 3. Check Admin Dashboard

Visit `http://localhost:3000`. You should see the Digital Signage Admin interface with:
- Server status indicator (green dot)
- "Connected Devices" section
- "Add Device" button

### 4. Test Device Registration

1. Click "Add Device" in the admin dashboard
2. Fill in the form:
   - Device ID: `test-device-01`
   - Name: `Test Display`
   - Location: `Test Location`
3. Click "Register Device"
4. The device should appear in the device list

## Production Deployment

### Environment Setup

#### 1. Production Environment Variables

**Server (.env):**
```env
NODE_ENV=production
PORT=3001
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/signage_system
JWT_SECRET=your-production-jwt-secret-very-long-and-secure
ALLOWED_ORIGINS=https://yourdomain.com
```

**Admin Dashboard (.env.production):**
```env
REACT_APP_API_URL=https://api.yourdomain.com
REACT_APP_ENV=production
```

#### 2. Build for Production

**Backend:**
```bash
cd server
npm ci --only=production
```

**Frontend:**
```bash
cd admin-dashboard
npm run build
```

### Deployment Options

#### Option 1: Traditional Server Deployment

1. **Install PM2 for process management:**
```bash
npm install -g pm2
```

2. **Create PM2 ecosystem file (`ecosystem.config.js`):**
```javascript
module.exports = {
  apps: [{
    name: 'signage-api',
    script: './server/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development'
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3001
    }
  }]
};
```

3. **Start with PM2:**
```bash
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

4. **Serve frontend with Nginx:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        root /path/to/admin-dashboard/build;
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### Option 2: Docker Deployment

Create `docker-compose.yml`:

```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:5
    restart: always
    volumes:
      - mongodb_data:/data/db
    environment:
      MONGO_INITDB_DATABASE: signage_system

  api:
    build: ./server
    restart: always
    ports:
      - "3001:3001"
    environment:
      NODE_ENV: production
      MONGODB_URI: mongodb://mongodb:27017/signage_system
    depends_on:
      - mongodb

  frontend:
    build: ./admin-dashboard
    restart: always
    ports:
      - "80:80"
    depends_on:
      - api

volumes:
  mongodb_data:
```

Deploy with:
```bash
docker-compose up -d
```

#### Option 3: Cloud Platform Deployment

**Heroku:**
1. Install Heroku CLI
2. Create Heroku apps for backend and frontend
3. Set environment variables
4. Deploy using Git

**Vercel (Frontend) + Railway (Backend):**
1. Deploy frontend to Vercel
2. Deploy backend to Railway
3. Configure environment variables
4. Update CORS settings

## Troubleshooting

### Common Issues

#### 1. MongoDB Connection Failed
- **Check if MongoDB is running:** `sudo systemctl status mongod`
- **Verify connection string:** Ensure MONGODB_URI is correct
- **Check firewall:** Ensure port 27017 is accessible

#### 2. CORS Errors
- **Update ALLOWED_ORIGINS:** Add your frontend URL to the environment variable
- **Check protocol:** Ensure HTTP/HTTPS consistency

#### 3. Port Already in Use
- **Find process using port:** `lsof -i :3001`
- **Kill process:** `kill -9 <PID>`
- **Use different port:** Update PORT environment variable

#### 4. Build Errors
- **Clear node_modules:** `rm -rf node_modules && npm install`
- **Clear npm cache:** `npm cache clean --force`
- **Check Node.js version:** `node --version`

### Logs and Monitoring

#### View Server Logs
```bash
# Development
npm run dev

# Production with PM2
pm2 logs signage-api
```

#### Monitor System Health
- **API Health:** `curl http://localhost:3001/health`
- **Database Status:** Check MongoDB logs
- **Frontend Status:** Check browser console for errors

## Security Considerations

### Development
- Use environment variables for sensitive data
- Never commit `.env` files to version control
- Use HTTPS in production
- Implement proper input validation

### Production
- Use strong JWT secrets
- Implement rate limiting
- Use HTTPS everywhere
- Regular security updates
- Monitor for vulnerabilities
- Implement proper logging
- Use firewall rules
- Regular backups

## Next Steps

After successful setup:

1. **Configure Content Management:** Implement content upload and scheduling
2. **Set up Raspberry Pi Clients:** Deploy client software to display devices
3. **Implement Authentication:** Add user management and access control
4. **Add Monitoring:** Set up system monitoring and alerting
5. **Scale Infrastructure:** Implement load balancing and redundancy
