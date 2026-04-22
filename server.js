require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');   // ✔ Only promise-based mysql
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'change_this';
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || '*';


app.use(cors({ origin: FRONTEND_ORIGIN }));
app.use(express.json());

// -------------------
// Upload Directory
// -------------------
const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);
app.use('/uploads', express.static(UPLOAD_DIR));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + Date.now() + ext);
  }
});
const upload = multer({ storage, limits: { fileSize: 2 * 1024 * 1024 } });

// -------------------
// MySQL Pool
// -------------------
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'caapp',
  port: process.env.DB_PORT || 33060,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});


// -------------------
// MySQL Test Connection
// -------------------
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log("✅ MySQL Connected Successfully!");
    connection.release();
  } catch (err) {
    console.log("❌ MySQL Connection Failed:", err);
  }
})();

// -------------------
// Auth Middleware
// -------------------
const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'No token provided' });

  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// -------------------
// Routes
// -------------------
app.get('/', (req, res) => res.send('Backend Running'));

// -------------------
// Register
// -------------------
app.post(
  '/api/register',
  upload.single('profile_pic'),
  [
    body('email').isEmail(),
    body('password').isLength({ min: 6 })
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({ errors: errors.array() });
    }

    const { first_name, last_name, email, password, phone, dob, gender, address } = req.body;
    const profilePic = req.file ? `/uploads/${req.file.filename}` : null;

    try {
      const hashedPw = await bcrypt.hash(password, 10);

      const [result] = await pool.query(
        `INSERT INTO users (first_name, last_name, email, password, phone, dob, gender, address, profile_pic)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [first_name, last_name, email, hashedPw, phone, dob, gender, address, profilePic]
      );

      res.status(201).json({ id: result.insertId, email, first_name, last_name, profile_pic: profilePic });

    } catch (err) {
      if (req.file) fs.unlinkSync(req.file.path);
      if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Email already exists' });
      console.log(err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// -------------------
// Login
// -------------------
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  if (rows.length === 0) return res.status(400).json({ error: 'Invalid credentials' });

  const user = rows[0];
  const match = await bcrypt.compare(password, user.password);

  if (!match) return res.status(400).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      profile_pic: user.profile_pic
    }
  });
});

// -------------------
// Get My Profile
// -------------------
app.get('/api/me', authenticate, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT id, first_name, last_name, email, phone, dob, gender, address, profile_pic FROM users WHERE id = ?`,
    [req.user.id]
  );
  res.json(rows[0]);
});

// -------------------
// Update Profile
// -------------------
app.put('/api/me', authenticate, upload.single('profile_pic'), async (req, res) => {
  const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
  if (users.length === 0) return res.status(404).json({ error: 'User not found' });

  const user = users[0];
  const body = req.body;
  const profilePic = req.file ? `/uploads/${req.file.filename}` : user.profile_pic;

  await pool.query(
    `UPDATE users SET first_name=?, last_name=?, phone=?, dob=?, gender=?, address=?, profile_pic=? WHERE id=?`,
    [
      body.first_name || user.first_name,
      body.last_name || user.last_name,
      body.phone || user.phone,
      body.dob || user.dob,
      body.gender || user.gender,
      body.address || user.address,
      profilePic,
      req.user.id
    ]
  );

  res.json({ message: 'Profile updated', profile_pic: profilePic });
});

// -------------------
// Calculations APIs
// -------------------
app.post('/api/calculations', authenticate, async (req, res) => {
  const { expression, result } = req.body;

  const [insert] = await pool.query(
    'INSERT INTO calculations (user_id, expression, result) VALUES (?, ?, ?)',
    [req.user.id, expression, result]
  );

  res.json({ id: insert.insertId });
});

app.get('/api/calculations', authenticate, async (req, res) => {
  const [rows] = await pool.query(
    'SELECT * FROM calculations WHERE user_id=? ORDER BY created_at DESC',
    [req.user.id]
  );
  res.json(rows);
});

app.delete('/api/calculations/:id', authenticate, async (req, res) => {
  await pool.query('DELETE FROM calculations WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
  res.json({ message: 'Deleted' });
});

app.delete('/api/calculations', authenticate, async (req, res) => {
  await pool.query('DELETE FROM calculations WHERE user_id=?', [req.user.id]);
  res.json({ message: 'History cleared' });
});

// -------------------
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
