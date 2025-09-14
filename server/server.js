const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files from the client directory
app.use(express.static(path.join(__dirname, '../client')));

// MongoDB Atlas connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://khushbook-20:Create%40mongo20@eventsync.ovmzvan.mongodb.net/eventsync?retryWrites=true&w=majority&appName=EventSync';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;
db.on('error', (error) => {
  console.error('MongoDB connection error:', error);
});
db.once('open', () => {
  console.log('Connected to MongoDB Atlas successfully!');
});

// Routes
app.use('/api/events', require('./routes/events'));

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`EVENTSYNC PRO Server is running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
});