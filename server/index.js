import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import mysql from 'mysql2/promise';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const app = express();
const PORT = process.env.PORT || 5000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
fs.mkdirSync(path.join(__dirname, 'uploads'), { recursive: true });

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'jasmine_aluminium',
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true,
});

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: true, legacyHeaders: false });
app.use('/api', limiter);

const clean = (value) => String(value ?? '').replace(/[<>]/g, '').trim();
const validateText = (value, max = 300) => clean(value).slice(0, max);

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ message: 'Authentication required' });
  try { req.user = jwt.verify(token, process.env.JWT_SECRET || 'development-only-secret-change-me'); next(); }
  catch { res.status(401).json({ message: 'Invalid or expired token' }); }
};
const requireAdmin = (req, res, next) => req.user?.role === 'admin' ? next() : res.status(403).json({ message: 'Administrator access required' });

app.get('/api/health', async (_req, res) => {
  try { await pool.query('SELECT 1'); res.json({ status: 'ok', database: 'connected' }); }
  catch (error) { res.status(503).json({ status: 'ok', database: 'disconnected', message: 'Database unavailable' }); }
});

app.post('/api/enquiries', async (req, res) => {
  const name = validateText(req.body.name, 100);
  const phone = validateText(req.body.phone, 30);
  const email = validateText(req.body.email, 150);
  const interest = validateText(req.body.interest, 150);
  const message = validateText(req.body.message, 2000);
  if (!name || !phone || !message) return res.status(400).json({ message: 'Name, phone and message are required' });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Invalid email address' });
  try {
    await pool.execute('INSERT INTO enquiries (customer_name, phone, email, interest, message) VALUES (?, ?, ?, ?, ?)', [name, phone, email, interest, message]);
    res.status(201).json({ message: 'Enquiry submitted successfully' });
  } catch { res.status(503).json({ message: 'Enquiry service unavailable' }); }
});

app.post('/api/auth/register', async (req, res) => {
  const name = validateText(req.body.name, 100);
  const email = validateText(req.body.email, 150).toLowerCase();
  const password = String(req.body.password || '');
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10) return res.status(400).json({ message: 'A valid name, email and 10-character password are required' });
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)', [name, email, passwordHash]);
    res.status(201).json({ id: result.insertId });
  } catch (error) { res.status(error.code === 'ER_DUP_ENTRY' ? 409 : 503).json({ message: error.code === 'ER_DUP_ENTRY' ? 'Email already registered' : 'Registration unavailable' }); }
});

app.post('/api/auth/login', async (req, res) => {
  const email = validateText(req.body.email, 150).toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
  try {
    const [users] = await pool.execute('SELECT id, name, email, password_hash, role FROM users WHERE email = ? LIMIT 1', [email]);
    if (!users.length || !(await bcrypt.compare(password, users[0].password_hash))) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: users[0].id, role: users[0].role }, process.env.JWT_SECRET || 'development-only-secret-change-me', { expiresIn: '8h' });
    res.json({ token, user: { id: users[0].id, name: users[0].name, email: users[0].email, role: users[0].role } });
  } catch { res.status(503).json({ message: 'Authentication unavailable' }); }
});

app.get('/api/products', async (_req, res) => { try { const [rows] = await pool.query('SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.is_active=1 ORDER BY p.created_at DESC'); res.json(rows); } catch { res.status(503).json({ message: 'Products unavailable' }); } });
app.get('/api/advertisements', async (_req, res) => { try { const [rows] = await pool.query('SELECT * FROM advertisements WHERE is_published=1 ORDER BY created_at DESC'); res.json(rows); } catch { res.status(503).json({ message: 'Advertisements unavailable' }); } });
app.get('/api/admin/enquiries', authenticate, requireAdmin, async (_req, res) => { try { const [rows] = await pool.query('SELECT * FROM enquiries ORDER BY created_at DESC'); res.json(rows); } catch { res.status(503).json({ message: 'Enquiries unavailable' }); } });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.join(__dirname, 'uploads')),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${path.basename(file.originalname).replace(/[^a-zA-Z0-9.-]/g, '_')}`),
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: (_req, file, cb) => cb(null, ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'].includes(file.mimetype)) });
app.post('/api/admin/media', authenticate, requireAdmin, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Unsupported or missing media file' });
  try { const [result] = await pool.execute('INSERT INTO uploaded_media (file_name, file_path, media_type, mime_type) VALUES (?, ?, ?, ?)', [req.file.originalname, `/uploads/${req.file.filename}`, req.file.mimetype.startsWith('image/') ? 'image' : 'video', req.file.mimetype]); res.status(201).json({ id: result.insertId, url: `/uploads/${req.file.filename}` }); }
  catch { fs.unlink(req.file.path, () => {}); res.status(503).json({ message: 'Media upload unavailable' }); }
});

app.use((req, res) => res.status(404).json({ message: 'API route not found' }));
app.listen(PORT, () => console.log(`JASMINE ALUMINIUM API listening on http://localhost:${PORT}`));
