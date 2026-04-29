const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

// JSON file path
const dataFile = path.join(__dirname, '../data.json');

// Ensure data.json exists
if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, JSON.stringify({ notes: [] }));
}

// Helper functions
const readData = () => JSON.parse(fs.readFileSync(dataFile));
const writeData = (data) => fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));

// Local storage for audio files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads/';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9) + '.m4a';
    cb(null, unique);
  }
});
const upload = multer({ storage });

// POST /upload
router.post('/upload', upload.single('audio'), async (req, res) => {
  try {
    const latitude = parseFloat(req.body.latitude);
    const longitude = parseFloat(req.body.longitude);
    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ error: 'Valid location required' });
    }
    if (!req.file) return res.status(400).json({ error: 'Audio file required' });

    // Get base URL from request (use host header or env)
    const baseUrl = process.env.BASE_URL || `http://${req.headers.host}`;
    const audioUrl = `${baseUrl}/uploads/${req.file.filename}`;

    const newNote = {
      _id: Date.now().toString(),
      audioUrl,
      latitude,
      longitude,
      createdAt: new Date().toISOString()
    };

    const data = readData();
    data.notes.push(newNote);
    writeData(data);

    res.json({ success: true, note: newNote });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /nearby
router.get('/nearby', async (req, res) => {
  try {
    let { lat, lng, radius = 5 } = req.query;
    let latitude = parseFloat(lat);
    let longitude = parseFloat(lng);
    let radiusKm = parseFloat(radius);
    
    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ error: 'Invalid coordinates' });
    }
    if (isNaN(radiusKm)) radiusKm = 5;

    const latDelta = radiusKm / 111;
    const lngDelta = radiusKm / (111 * Math.cos(latitude * Math.PI / 180));
    
    const data = readData();
    const notes = data.notes.filter(note => {
      return Math.abs(note.latitude - latitude) <= latDelta && 
             Math.abs(note.longitude - longitude) <= lngDelta;
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json(notes);
  } catch (err) {
    console.error('Nearby error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;