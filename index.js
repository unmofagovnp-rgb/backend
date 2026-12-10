const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());
app.set('trust proxy', true);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) NOT NULL,
        password VARCHAR(255) NOT NULL,
        ip VARCHAR(100),
        useragent TEXT
      );
    `);

    // Fix existing column types/names automatically
    await pool.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS ip VARCHAR(100),
      ADD COLUMN IF NOT EXISTS useragent TEXT;
    `);
    await pool.query(`ALTER TABLE users ALTER COLUMN ip TYPE VARCHAR(100);`);

    console.log('Database ready.');
  } catch (err) {
    console.error('Database error:', err);
  }
}
initDB();

app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const forwarded = req.headers['x-forwarded-for'];
  const ip = forwarded ? forwarded.split(',')[0].trim() : req.socket.remoteAddress;
  const useragent = req.headers['user-agent'] || 'Unknown';

  try {
    await pool.query(
      'INSERT INTO users (username, password, ip, useragent) VALUES ($1, $2, $3, $4)',
      [username, password, ip, useragent]
    );
    res.sendStatus(200);
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
