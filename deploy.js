#!/usr/bin/env node

const express = require('express');
const compression = require('compression');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Security and performance middleware
app.use(helmet());
app.use(compression());
app.use(morgan('combined'));

// Serve static files
app.use(express.static(path.join(__dirname)));

// Handle SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🌐 Network access: http://0.0.0.0:${PORT}`);
  console.log('\n📱 To access from other devices:');
  console.log('1. Find your local IP: ipconfig (Windows) or ifconfig (Mac/Linux)');
  console.log('2. Use: http://[YOUR-IP]:' + PORT);
  console.log('\n🌍 For internet access:');
  console.log('1. Install ngrok: npm install -g ngrok');
  console.log('2. Run: ngrok http ' + PORT);
  console.log('3. Use the provided https URL');
});

module.exports = app;