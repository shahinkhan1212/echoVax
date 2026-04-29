require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const voiceRoutes = require('./routes/voiceRoutes');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Set base URL from env or fallback
const BASE_URL = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
app.locals.baseUrl = BASE_URL;

app.use('/api/voice', voiceRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on ${BASE_URL}`);
});