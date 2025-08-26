const express = require('express');
const router = express.Router();
const Device = require('../models/Device');

// Get all devices
router.get('/', async (req, res) => {
  try {
    const devices = await Device.find();
    res.json(devices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Register a new device
router.post('/register', async (req, res) => {
  try {
    const { deviceId, name, location } = req.body;
    const device = new Device({
      deviceId,
      name,
      location,
      status: 'online',
      lastSeen: new Date()
    });
    await device.save();
    res.status(201).json(device);
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ error: 'Device already exists' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

module.exports = router;
