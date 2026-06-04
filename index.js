const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const cmsBaseUrl = process.env.CMS_BASE_URL || 'http://localhost:8080/my_portfolio/cms';
const imageBasePath = `${cmsBaseUrl}/storage/app/public/`;

function wrapSuccess(payload, meta = {}) {
  return { status: 'success', code: 200, data: payload, meta: { image_path: imageBasePath, ...meta } };
}

// Health Check Endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Portfolio API is running',
    endpoints: {
      profile: '/profile',
      skills: '/skills',
      experiences: '/experiences',
      projects: '/projects',
      categories: '/categories',
      contact: '/contact'
    },
    environment: process.env.NODE_ENV || 'development'
  });
});

// Health Check with DB status
app.get('/health', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [result] = await connection.query('SELECT 1');
    connection.release();
    
    res.json({
      status: 'healthy',
      database: 'connected',
      host: process.env.DB_HOST || 'localhost'
    });
  } catch (err) {
    console.error('Health check error:', err.message);
    res.status(503).json({
      status: 'unhealthy',
      database: 'disconnected',
      error: err.message
    });
  }
});

// Diagnostic endpoint
app.get('/debug', async (req, res) => {
  const config = {
    node_env: process.env.NODE_ENV || 'not set',
    port: process.env.PORT || 'not set',
    db_host: process.env.DB_HOST || 'not set',
    db_username: process.env.DB_USERNAME || 'not set',
    db_port: process.env.DB_PORT || '3306',
    db_name: process.env.DB_DATABASE || 'not set',
    cms_base_url: process.env.CMS_BASE_URL || 'not set'
  };

  let dbStatus = 'unknown';
  let dbError = null;

  try {
    const connection = await pool.getConnection();
    await connection.query('SELECT 1');
    connection.release();
    dbStatus = 'connected';
  } catch (err) {
    dbStatus = 'failed';
    dbError = err.message;
  }

  res.json({
    status: 'debug',
    environment: config,
    database: {
      status: dbStatus,
      error: dbError
    }
  });
});

// GET /profile
app.get('/profile', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [profiles] = await connection.query('SELECT id, full_name as name, title as role, bio, cv_url as cv_file_path, photo_url FROM profiles LIMIT 1');
    connection.release();
    
    if (!profiles || profiles.length === 0) {
      return res.status(404).json({ status: 'error', code: 404, message: 'Profile not found' });
    }
    
    const profile = profiles[0];
    profile.photo_url = profile.photo_url ?? null;
    profile.cv_file_path = profile.cv_file_path ?? null;

    res.json(wrapSuccess({ profile }));
  } catch (err) {
    console.error('Profile endpoint error:', err.code || err.errno, '-', err.message);
    res.status(500).json({ 
      status: 'error', 
      code: 500, 
      message: 'Database error',
      debug_error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

// GET /skills
app.get('/skills', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [skills] = await connection.query(`
      SELECT s.id, s.skill_name as name, c.name as category 
      FROM skills s
      LEFT JOIN categories c ON s.category_id = c.id
      WHERE c.type = 'skill' OR c.type IS NULL
      ORDER BY c.name, s.skill_name
    `);
    connection.release();
    
    res.json(wrapSuccess({ skills }));
  } catch (err) {
    console.error('Skills endpoint error:', err.message);
    res.status(500).json({ status: 'error', code: 500, message: 'Database error' });
  }
});

// GET /experiences
app.get('/experiences', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [experiences] = await connection.query(`
      SELECT id, company_name as company, role, start_date, end_date, achievements 
      FROM experiences
      ORDER BY start_date DESC
    `);
    connection.release();
    
    res.json(wrapSuccess({ experiences }));
  } catch (err) {
    console.error('Experiences endpoint error:', err.message);
    res.status(500).json({ status: 'error', code: 500, message: 'Database error' });
  }
});

// GET /projects
app.get('/projects', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [projects] = await connection.query(`
      SELECT p.id, p.title, p.description, c.name as category, p.image_url as image, p.project_url as demo_url
      FROM projects p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE c.type = 'project' OR c.type IS NULL
      ORDER BY p.created_at DESC
    `);
    connection.release();
    
    res.json(wrapSuccess({ projects }));
  } catch (err) {
    console.error('Projects endpoint error:', err.message);
    res.status(500).json({ status: 'error', code: 500, message: 'Database error' });
  }
});

// GET /projects/:id
app.get('/projects/:id', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [projects] = await connection.query(`
      SELECT p.id, p.title, p.description, c.name as category, p.image_url as image, p.project_url as demo_url
      FROM projects p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `, [req.params.id]);
    connection.release();
    
    if (!projects || projects.length === 0) {
      return res.status(404).json({ status: 'error', code: 404, message: 'Project not found' });
    }
    
    res.json(wrapSuccess({ project: projects[0] }));
  } catch (err) {
    console.error('Project detail endpoint error:', err.message);
    res.status(500).json({ status: 'error', code: 500, message: 'Database error' });
  }
});

// GET /categories
app.get('/categories', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [categories] = await connection.query(`
      SELECT DISTINCT name FROM categories 
      WHERE type = 'skill'
      ORDER BY name
    `);
    connection.release();
    
    const categoryNames = categories.map(c => c.name);
    res.json(wrapSuccess({ categories: categoryNames }));
  } catch (err) {
    console.error('Categories endpoint error:', err.message);
    res.status(500).json({ status: 'error', code: 500, message: 'Database error' });
  }
});

// GET /contact
app.get('/contact', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [contacts] = await connection.query(
      'SELECT id, email, phone, instagram, linkedin, github FROM contacts LIMIT 1'
    );
    connection.release();

    const contact = contacts && contacts.length ? contacts[0] : null;
    res.json(wrapSuccess({ contact }));
  } catch (err) {
    console.error('Contact fetch endpoint error:', err.message);
    res.status(500).json({ status: 'error', code: 500, message: 'Database error' });
  }
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`✓ API running on port ${PORT}`);
  console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✓ Database host: ${process.env.DB_HOST || 'localhost'}`);
  console.log(`✓ Database name: ${process.env.DB_NAME || 'my_portofolio'}`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing...');
  server.close();
  await pool.end();
  process.exit(0);
});
