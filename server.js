const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// File paths
const DATA_FILE = path.join(__dirname, 'data.json');
const SETTINGS_FILE = path.join(__dirname, 'settings.json');

// Initialize files if they don't exist
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([]));
}
if (!fs.existsSync(SETTINGS_FILE)) {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify({ dates: [], slots: [] }));
}

// --- Endpoints for Authentication ---
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    // Simple hardcoded check for demo purposes
    if (username === 'admin' && password === 'admin123') {
        res.json({ success: true, token: 'fake-jwt-token-12345' });
    } else {
        res.status(401).json({ success: false, error: 'Invalid username or password' });
    }
});

// --- Endpoints for Settings (Exam Dates & Slots) ---

app.get('/api/settings', (req, res) => {
    try {
        const settings = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
        res.json(settings);
    } catch (err) {
        res.status(500).json({ error: 'Failed to read settings' });
    }
});

app.post('/api/settings', (req, res) => {
    try {
        const { dates, slots } = req.body;
        if (!Array.isArray(dates) || !Array.isArray(slots)) {
            return res.status(400).json({ error: 'Invalid data format. Expected arrays.' });
        }
        
        fs.writeFileSync(SETTINGS_FILE, JSON.stringify({ dates, slots }, null, 2));
        res.json({ message: 'Settings saved successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save settings' });
    }
});

// --- Endpoints for Registrations ---

app.get('/api/registrations', (req, res) => {
    try {
        const registrations = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        res.json(registrations);
    } catch (err) {
        res.status(500).json({ error: 'Failed to read registrations' });
    }
});

app.post('/api/registrations', (req, res) => {
    try {
        const newRegistration = {
            id: Date.now().toString(),
            ...req.body,
            timestamp: new Date().toISOString()
        };
        
        const registrations = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        registrations.push(newRegistration);
        
        fs.writeFileSync(DATA_FILE, JSON.stringify(registrations, null, 2));
        res.status(201).json({ message: 'Registration successful', registration: newRegistration });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to save registration' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
