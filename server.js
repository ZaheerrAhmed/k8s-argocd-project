const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// PostgreSQL connection pool
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: {
    rejectUnauthorized: false // Azure PostgreSQL requires SSL
  }
});

// Initialize database table
async function initDatabase() {
  try {
    const client = await pool.connect();
    
    // Create votes table if it doesn't exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS votes (
        id SERIAL PRIMARY KEY,
        option VARCHAR(50) NOT NULL,
        voted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('✅ Database initialized successfully');
    client.release();
  } catch (err) {
    console.error('❌ Error initializing database:', err);
  }
}

// Initialize on startup
initDatabase();

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Get current vote counts
app.get('/api/votes', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT option, COUNT(*) as count 
      FROM votes 
      GROUP BY option
    `);
    
    const votes = {
      hamster: 0,
      blackhole: 0
    };
    
    result.rows.forEach(row => {
      votes[row.option] = parseInt(row.count);
    });
    
    res.json(votes);
  } catch (err) {
    console.error('Error fetching votes:', err);
    res.status(500).json({ error: 'Failed to fetch votes' });
  }
});

// Cast a vote
app.post('/api/vote', async (req, res) => {
  const { option } = req.body;
  
  if (!option || !['hamster', 'blackhole'].includes(option)) {
    return res.status(400).json({ error: 'Invalid vote option' });
  }
  
  try {
    await pool.query(
      'INSERT INTO votes (option) VALUES ($1)',
      [option]
    );
    
    // Get updated counts
    const result = await pool.query(`
      SELECT option, COUNT(*) as count 
      FROM votes 
      GROUP BY option
    `);
    
    const votes = {
      hamster: 0,
      blackhole: 0
    };
    
    result.rows.forEach(row => {
      votes[row.option] = parseInt(row.count);
    });
    
    res.json({ success: true, votes });
  } catch (err) {
    console.error('Error recording vote:', err);
    res.status(500).json({ error: 'Failed to record vote' });
  }
});

// Reset votes (for testing)
app.post('/api/reset', async (req, res) => {
  try {
    await pool.query('DELETE FROM votes');
    res.json({ success: true, message: 'All votes reset' });
  } catch (err) {
    console.error('Error resetting votes:', err);
    res.status(500).json({ error: 'Failed to reset votes' });
  }
});

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
  console.log(`🚀 Voting app server running on port ${port}`);
  console.log(`📊 Database: ${process.env.DB_HOST}/${process.env.DB_NAME}`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing database pool...');
  await pool.end();
  process.exit(0);
});
