const express = require('express');
const { Pool } = require('pg');
const { validateTitle } = require('./validate');

const app = express();
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST || 'db',
  port: 5432,
  user: process.env.DB_USER || 'taskuser',
  password: process.env.DB_PASSWORD || 'taskpass',
  database: process.env.DB_NAME || 'taskdb',
});

const startedAt = new Date().toISOString();
const wrap = (fn) => (req, res) =>
  fn(req, res).catch((e) => {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  });

async function initDb() {
  for (let i = 1; i <= 30; i++) {
    try {
      await pool.query(`CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        title VARCHAR(100) NOT NULL,
        done BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);
      console.log('Database ready');
      return;
    } catch (e) {
      console.log(`Database ka wait (${i}/30): ${e.message}`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw new Error('Database tak nahi pahunch saka');
}

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'up' });
  } catch (e) {
    res.status(503).json({ status: 'error', db: 'down' });
  }
});

// Jenkins ne jo build deploy kiya, uski info (frontend footer mein dikhti hai)
app.get('/api/info', (req, res) => {
  res.json({
    build: process.env.BUILD_NUMBER || 'local',
    commit: (process.env.GIT_COMMIT || 'local').slice(0, 7),
    startedAt,
  });
});

app.get('/api/tasks', wrap(async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM tasks ORDER BY id DESC');
  res.json(rows);
}));

app.post('/api/tasks', wrap(async (req, res) => {
  const v = validateTitle(req.body && req.body.title);
  if (!v.ok) return res.status(400).json({ error: v.error });
  const { rows } = await pool.query('INSERT INTO tasks (title) VALUES ($1) RETURNING *', [v.value]);
  res.status(201).json(rows[0]);
}));

app.patch('/api/tasks/:id/toggle', wrap(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
  const { rows } = await pool.query('UPDATE tasks SET done = NOT done WHERE id = $1 RETURNING *', [id]);
  if (!rows.length) return res.status(404).json({ error: 'Task nahi mila' });
  res.json(rows[0]);
}));

app.delete('/api/tasks/:id', wrap(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
  await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
  res.status(204).end();
}));

initDb()
  .then(() => app.listen(3000, '0.0.0.0', () => console.log('Backend port 3000 par chal raha hai')))
  .catch((e) => { console.error(e); process.exit(1); });
