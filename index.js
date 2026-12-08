const express = require('express');
const cors = require('cors');

const app = express();

// Allow your frontend to make requests to this backend
app.use(cors());
// Parse incoming JSON payloads
app.use(express.json());

// Simple login endpoint
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Example check (replace with a real database check in production)
  if (username === 'admin' && password === '1234') {
    res.json({ success: true, message: 'Login successful!' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid username or password' });
  }
});

// Railway dynamically assigns a PORT via environment variables
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
