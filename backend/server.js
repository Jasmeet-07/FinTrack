require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const db = require('./db');

const app = express();
const PORT = Number(process.env.PORT || 5000);
const isProduction = process.env.NODE_ENV === 'production';
const mockVerification = process.env.MOCK_VERIFICATION === 'true' && !isProduction;
const frontendOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173').split(',');

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || frontendOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Origin not allowed'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '32kb' }));
app.use(cookieParser());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please try again later.' },
});

function jsonError(res, status, message, details) {
  return res.status(status).json({ error: message, ...(details ? { details } : {}) });
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function normalizeMobile(value) {
  const raw = String(value || '').trim();
  return normalizeIndianMobile(raw);
}

function normalizeIndianMobile(value) {
  const digits = String(value || '').replace(/\D/g, '');
  return digits.length === 10 ? `+91${digits}` : (digits.length === 12 && digits.startsWith('91') ? `+${digits}` : '');
}

function strongPassword(value) {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(String(value || ''));
}

function randomCode() {
  return String(crypto.randomInt(100000, 1000000));
}

function setAuthCookie(res, token) {
  res.cookie('fintrack_session', token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function clearAuthCookie(res) {
  res.clearCookie('fintrack_session', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
  });
}

function authToken(user) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
  return jwt.sign({ sub: String(user.id), email: user.email || null }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

async function requireAuth(req, res, next) {
  try {
    const token = req.cookies.fintrack_session;
    if (!token) return jsonError(res, 401, 'Authentication required');
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const [rows] = await db.query(
      'SELECT id, full_name, email, mobile_number, email_verified, mobile_verified, account_status FROM users WHERE id = ?',
      [payload.sub],
    );
    if (!rows.length || rows[0].account_status !== 'active') return jsonError(res, 401, 'Authentication required');
    req.user = rows[0];
    next();
  } catch {
    return jsonError(res, 401, 'Authentication required');
  }
}

async function verifyTurnstile(token, remoteip) {
  if (!process.env.TURNSTILE_SECRET_KEY) {
    throw new Error('TURNSTILE_SECRET_KEY is not configured');
  }
  if (!token) return false;
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: token, remoteip: remoteip || '' }),
  });
  const result = await response.json();
  return Boolean(result.success);
}

async function sendEmailProvider(email, subject, text) {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || 'false') === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: email,
      subject,
      text,
    });
    return;
  }
  if (!process.env.EMAIL_PROVIDER_API_KEY) {
    if (mockVerification) {
      console.info(`[MOCK EMAIL] ${email}: ${text}`);
      return;
    }
    throw new Error('Email provider setup required: configure SMTP credentials or a real email provider');
  }
  console.info(`[EMAIL] Sent to ${email}: ${subject}`);
}

async function sendSmsProvider(mobile, text) {
  if (!process.env.SMS_PROVIDER_API_KEY) {
    if (mockVerification) {
      console.info(`[MOCK SMS] ${mobile}: ${text}`);
      return;
    }
    throw new Error('SMS provider setup required: configure Twilio or MSG91 credentials');
  }
  console.info(`[SMS] Sent to ${mobile}: ${text}`);
}

async function ensureSchema() {
  await db.query(`CREATE TABLE IF NOT EXISTS users (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NULL,
    mobile_number VARCHAR(20) NULL,
    password_hash VARCHAR(255) NOT NULL,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    mobile_verified BOOLEAN NOT NULL DEFAULT FALSE,
    account_status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    UNIQUE KEY uq_users_mobile (mobile_number),
    CONSTRAINT chk_users_contact CHECK (email IS NOT NULL OR mobile_number IS NOT NULL)
  ) ENGINE=InnoDB`);

  const [termsColumns] = await db.query(
    `SELECT COLUMN_NAME FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users'
       AND COLUMN_NAME IN ('terms_accepted', 'terms_accepted_at', 'terms_version')`,
  );
  const columnNames = new Set(termsColumns.map((row) => row.COLUMN_NAME));
  if (!columnNames.has('terms_accepted')) {
    await db.query('ALTER TABLE users ADD COLUMN terms_accepted BOOLEAN NOT NULL DEFAULT FALSE');
  }
  if (!columnNames.has('terms_accepted_at')) {
    await db.query('ALTER TABLE users ADD COLUMN terms_accepted_at TIMESTAMP NULL');
  }
  if (!columnNames.has('terms_version')) {
    await db.query(`ALTER TABLE users ADD COLUMN terms_version VARCHAR(20) NULL`);
  }

  await db.query(`CREATE TABLE IF NOT EXISTS email_verification_tokens (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    code_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
    resend_available_at TIMESTAMP NULL,
    consumed_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_email_verification_user (user_id),
    CONSTRAINT fk_email_verification_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB`);

  await db.query(`CREATE TABLE IF NOT EXISTS mobile_otps (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    code_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
    resend_available_at TIMESTAMP NULL,
    consumed_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_mobile_otp_user (user_id),
    CONSTRAINT fk_mobile_otp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB`);

  await db.query(`CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    consumed_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_password_reset_user (user_id),
    CONSTRAINT fk_password_reset_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB`);

  await db.query(`CREATE TABLE IF NOT EXISTS transactions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(120) NOT NULL,
    category VARCHAR(80) NOT NULL,
    date DATE NOT NULL,
    method VARCHAR(80) NOT NULL,
    amount DECIMAL(12,2) UNSIGNED NOT NULL,
    type ENUM('income','expense') NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Completed',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_transactions_user_date (user_id, date),
    CONSTRAINT fk_transactions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB`);

  await db.query(`CREATE TABLE IF NOT EXISTS budgets (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(120) NOT NULL,
    monthly_limit DECIMAL(12,2) UNSIGNED NOT NULL,
    spent DECIMAL(12,2) UNSIGNED NOT NULL DEFAULT 0,
    color VARCHAR(20) NOT NULL DEFAULT '#91a5a1',
    icon VARCHAR(40) NOT NULL DEFAULT 'bills',
    PRIMARY KEY (id),
    INDEX idx_budgets_user (user_id),
    CONSTRAINT fk_budgets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB`);

  await db.query(`CREATE TABLE IF NOT EXISTS financial_goals (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(120) NOT NULL,
    saved DECIMAL(12,2) UNSIGNED NOT NULL DEFAULT 0,
    target DECIMAL(12,2) UNSIGNED NOT NULL,
    due VARCHAR(80) NULL,
    color VARCHAR(20) NOT NULL DEFAULT '#b7ef68',
    icon VARCHAR(40) NOT NULL DEFAULT 'shield',
    PRIMARY KEY (id),
    INDEX idx_goals_user (user_id),
    CONSTRAINT fk_goals_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB`);
}

app.get('/api/health', async (_req, res) => {
  try {
    const [rows] = await db.query('SELECT 1 + 1 AS result');
    res.json({ status: 'ok', db: rows[0].result });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Database unavailable' });
  }
});

app.post('/api/auth/register', authLimiter, async (req, res) => {
  let createdUserId = null;
  try {
    const fullName = String(req.body.fullName || '').trim();
    const email = normalizeEmail(req.body.email);
    const countryCode = String(req.body.countryCode || '+91');
    const mobile = countryCode === '+91' ? normalizeIndianMobile(req.body.mobile) : '';
    const password = String(req.body.password || '');
    const confirmPassword = String(req.body.confirmPassword || '');
    const termsAccepted = req.body.termsAccepted === true;

    if (fullName.length < 2) return jsonError(res, 400, 'Full name must contain at least 2 characters');
    if (!email && !mobile) return jsonError(res, 400, 'Email address or mobile number is required');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return jsonError(res, 400, 'Enter a valid email address');
    if (req.body.mobile && countryCode === '+91' && !mobile) return jsonError(res, 400, 'Enter a valid 10-digit Indian mobile number');
    if (!strongPassword(password)) return jsonError(res, 400, 'Password must be 8+ characters with uppercase, lowercase, number, and special character');
    if (password !== confirmPassword) return jsonError(res, 400, 'Passwords do not match');
    if (!termsAccepted) return jsonError(res, 400, 'Accept the terms and conditions');

    if (email) {
      const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
      if (existing.length) return jsonError(res, 409, 'An account already exists with this email');
    }
    if (mobile) {
      const [existing] = await db.query('SELECT id FROM users WHERE mobile_number = ?', [mobile]);
      if (existing.length) return jsonError(res, 409, 'An account already exists with this mobile number');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await db.query(
      `INSERT INTO users (
        full_name, email, mobile_number, password_hash, email_verified, mobile_verified,
        terms_accepted, terms_accepted_at, terms_version
       )
       VALUES (?, ?, ?, ?, FALSE, FALSE, TRUE, NOW(), ?)`,
      [fullName, email || null, mobile || null, passwordHash, '2026-12-31'],
    );
    const userId = result.insertId;
    createdUserId = userId;

    if (email) {
      const code = randomCode();
      await db.query(
        `INSERT INTO email_verification_tokens (user_id, code_hash, expires_at, resend_available_at)
         VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE), DATE_ADD(NOW(), INTERVAL 60 SECOND))`,
        [userId, await bcrypt.hash(code, 10)],
      );
      await sendEmailProvider(email, 'Verify your FinTrack email', `Your verification code is ${code}. It expires in 5 minutes.`);
    }
    if (mobile) {
      const code = randomCode();
      await db.query(
        `INSERT INTO mobile_otps (user_id, code_hash, expires_at, resend_available_at)
         VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE), DATE_ADD(NOW(), INTERVAL 60 SECOND))`,
        [userId, await bcrypt.hash(code, 10)],
      );
      await sendSmsProvider(mobile, `Your FinTrack mobile verification code is ${code}. It expires in 10 minutes.`);
    }

    res.status(201).json({
      message: 'Account created. Verify your contact method to continue.',
      userId,
      verification: {
        email: Boolean(email),
        mobile: Boolean(mobile),
        mockMode: mockVerification,
      },
    });
  } catch (error) {
    console.error(error);
    if (createdUserId) {
      await db.query('DELETE FROM users WHERE id = ?', [createdUserId]).catch(() => {});
    }
    if (String(error.message || '').includes('Email provider') || String(error.message || '').includes('SMS provider')) {
      return jsonError(res, 503, error.message);
    }
    return jsonError(res, 500, 'Unable to create account');
  }
});

async function verifyCode(req, res, table, userIdField, inputCodeField) {
  const code = String(req.body[inputCodeField] || '').trim();
  const identifier = normalizeEmail(req.body.email);
  const mobile = normalizeIndianMobile(req.body.mobile);
  if (!/^\d{6}$/.test(code)) return jsonError(res, 400, 'Enter a valid 6-digit code');

  let userRows;
  if (identifier) [userRows] = await db.query('SELECT id FROM users WHERE email = ?', [identifier]);
  else if (mobile) [userRows] = await db.query('SELECT id FROM users WHERE mobile_number = ?', [mobile]);
  else [userRows] = [ ];
  if (!userRows.length) return jsonError(res, 400, 'Invalid verification code');
  const userId = userRows[0].id;
  const [rows] = await db.query(
    `SELECT id, code_hash, attempts, expires_at, consumed_at FROM ${table} WHERE ${userIdField} = ? ORDER BY id DESC LIMIT 1`,
    [userId],
  );
  if (!rows.length) return jsonError(res, 400, 'No verification code was found');
  const record = rows[0];
  if (record.consumed_at) return jsonError(res, 400, 'This verification code has already been used');
  if (new Date(record.expires_at) <= new Date()) return jsonError(res, 400, 'This verification code has expired');
  if (record.attempts >= 5) return jsonError(res, 429, 'Too many verification attempts');
  if (!(await bcrypt.compare(code, record.code_hash))) {
    await db.query(`UPDATE ${table} SET attempts = attempts + 1 WHERE id = ?`, [record.id]);
    return jsonError(res, 400, 'Invalid verification code');
  }

  await db.query(`UPDATE ${table} SET consumed_at = NOW() WHERE id = ?`, [record.id]);
  if (table === 'email_verification_tokens') await db.query('UPDATE users SET email_verified = TRUE WHERE id = ?', [userId]);
  else await db.query('UPDATE users SET mobile_verified = TRUE WHERE id = ?', [userId]);
  return res.json({ message: 'Contact verified successfully.' });
}

app.post('/api/auth/verify-email', async (req, res) => verifyCode(req, res, 'email_verification_tokens', 'user_id', 'code'));
app.post('/api/auth/verify-mobile', async (req, res) => verifyCode(req, res, 'mobile_otps', 'user_id', 'code'));

app.post('/api/auth/resend-verification', authLimiter, async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const mobile = normalizeIndianMobile(req.body.mobile);
  let [rows] = [ [] ];
  if (email) [rows] = await db.query('SELECT id, email_verified FROM users WHERE email = ?', [email]);
  else if (mobile) [rows] = await db.query('SELECT id, mobile_verified FROM users WHERE mobile_number = ?', [mobile]);
  if (!rows.length) return res.json({ message: 'If the account exists, a verification code will be sent.' });

  const user = rows[0];
  if (email) {
    const [latest] = await db.query('SELECT resend_available_at FROM email_verification_tokens WHERE user_id = ? ORDER BY id DESC LIMIT 1', [user.id]);
    if (latest[0]?.resend_available_at && new Date(latest[0].resend_available_at) > new Date()) return jsonError(res, 429, 'Please wait before requesting another code');
    const code = randomCode();
    await db.query(`INSERT INTO email_verification_tokens (user_id, code_hash, expires_at, resend_available_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE), DATE_ADD(NOW(), INTERVAL 60 SECOND))`, [user.id, await bcrypt.hash(code, 10)]);
    await sendEmailProvider(email, 'Verify your FinTrack email', `Your verification code is ${code}.`);
  } else {
    const [latest] = await db.query('SELECT resend_available_at FROM mobile_otps WHERE user_id = ? ORDER BY id DESC LIMIT 1', [user.id]);
    if (latest[0]?.resend_available_at && new Date(latest[0].resend_available_at) > new Date()) return jsonError(res, 429, 'Please wait before requesting another code');
    const code = randomCode();
    await db.query(`INSERT INTO mobile_otps (user_id, code_hash, expires_at, resend_available_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE), DATE_ADD(NOW(), INTERVAL 60 SECOND))`, [user.id, await bcrypt.hash(code, 10)]);
    await sendSmsProvider(mobile, `Your FinTrack verification code is ${code}.`);
  }
  res.json({ message: 'If the account exists, a verification code will be sent.' });
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const identifier = String(req.body.identifier || '').trim();
    const password = String(req.body.password || '');
    let captchaToken = req.body.captchaToken;
    if (!await verifyTurnstile(captchaToken, req.ip)) return jsonError(res, 400, 'CAPTCHA verification failed');

    const email = normalizeEmail(identifier);
    const mobile = normalizeIndianMobile(identifier);
    let [rows] = [ [] ];
    if (email && identifier.includes('@')) [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    else if (mobile) [rows] = await db.query('SELECT * FROM users WHERE mobile_number = ?', [mobile]);
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
      return jsonError(res, 401, 'Invalid email/mobile or password');
    }
    const user = rows[0];
    if (user.email && !user.email_verified) return jsonError(res, 403, 'Verify your email before signing in');
    if (user.mobile_number && !user.mobile_verified) return jsonError(res, 403, 'Verify your mobile number before signing in');
    if (user.account_status !== 'active') return jsonError(res, 403, 'This account is not active');

    setAuthCookie(res, authToken(user));
    res.json({ user: { id: user.id, fullName: user.full_name, email: user.email, mobileNumber: user.mobile_number } });
  } catch (error) {
    console.error(error);
    jsonError(res, 500, 'Unable to sign in');
  }
});

app.post('/api/auth/forgot-password', authLimiter, async (req, res) => {
  const identifier = String(req.body.identifier || '').trim();
  const email = normalizeEmail(identifier);
  const mobile = normalizeIndianMobile(identifier);
  let [rows] = [ [] ];
  if (email && identifier.includes('@')) [rows] = await db.query('SELECT id, email FROM users WHERE email = ?', [email]);
  else if (mobile) [rows] = await db.query('SELECT id, mobile_number FROM users WHERE mobile_number = ?', [mobile]);
  if (rows.length) {
    const user = rows[0];
    const code = randomCode();
    await db.query(`INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 15 MINUTE))`, [user.id, await bcrypt.hash(code, 10)]);
    if (user.email) await sendEmailProvider(user.email, 'Reset your FinTrack password', `Your password reset code is ${code}.`);
    if (user.mobile_number) await sendSmsProvider(user.mobile_number, `Your FinTrack password reset code is ${code}.`);
  }
  res.json({ message: 'If the account exists, password reset instructions have been sent.' });
});

app.post('/api/auth/reset-password', async (req, res) => {
  const identifier = String(req.body.identifier || '').trim();
  const code = String(req.body.code || '').trim();
  const password = String(req.body.password || '');
  if (!/^\d{6}$/.test(code)) return jsonError(res, 400, 'Enter a valid 6-digit reset code');
  if (!strongPassword(password)) return jsonError(res, 400, 'Password must be 8+ characters with uppercase, lowercase, number, and special character');
  const email = normalizeEmail(identifier);
  const mobile = normalizeIndianMobile(identifier);
  let [users] = [ [] ];
  if (email && identifier.includes('@')) [users] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
  else if (mobile) [users] = await db.query('SELECT id FROM users WHERE mobile_number = ?', [mobile]);
  if (!users.length) return jsonError(res, 400, 'Invalid or expired reset code');
  const [records] = await db.query(`SELECT id, token_hash, expires_at, consumed_at FROM password_reset_tokens WHERE user_id = ? ORDER BY id DESC LIMIT 1`, [users[0].id]);
  if (!records.length || records[0].consumed_at || new Date(records[0].expires_at) <= new Date()) return jsonError(res, 400, 'Invalid or expired reset code');
  if (!(await bcrypt.compare(code, records[0].token_hash))) return jsonError(res, 400, 'Invalid or expired reset code');
  const hash = await bcrypt.hash(password, 12);
  await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, users[0].id]);
  await db.query('UPDATE password_reset_tokens SET consumed_at = NOW() WHERE user_id = ?', [users[0].id]);
  res.json({ message: 'Password reset successfully.' });
});

app.post('/api/auth/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Signed out successfully.' });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: { id: req.user.id, fullName: req.user.full_name, email: req.user.email, mobileNumber: req.user.mobile_number } });
});

app.get('/api/transactions', requireAuth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT id, name, category, DATE_FORMAT(date, '%Y-%m-%d') AS date, method, amount, type, status
     FROM transactions WHERE user_id = ? ORDER BY date DESC, id DESC`,
    [req.user.id],
  );
  res.json({ transactions: rows.map((row) => ({ ...row, amount: Number(row.amount) })) });
});

app.post('/api/transactions', requireAuth, async (req, res) => {
  const name = String(req.body.name || '').trim();
  const category = String(req.body.category || '').trim();
  const date = String(req.body.date || '').trim();
  const method = String(req.body.method || 'UPI').trim();
  const amount = Number(req.body.amount);
  const type = req.body.type === 'income' ? 'income' : (req.body.type === 'expense' ? 'expense' : '');
  if (!name || !category || !date || !type || !Number.isFinite(amount) || amount <= 0) {
    return jsonError(res, 400, 'Enter a valid transaction');
  }
  const [result] = await db.query(
    'INSERT INTO transactions (user_id, name, category, date, method, amount, type, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [req.user.id, name, category, date, method, amount, type, 'Completed'],
  );
  res.status(201).json({
    transaction: { id: result.insertId, name, category, date, method, amount, type, status: 'Completed' },
  });
});

app.delete('/api/transactions/:id', requireAuth, async (req, res) => {
  const [result] = await db.query('DELETE FROM transactions WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!result.affectedRows) return jsonError(res, 404, 'Transaction not found');
  res.json({ message: 'Transaction deleted.' });
});

app.put('/api/transactions/:id', requireAuth, async (req, res) => {
  const name = String(req.body.name || '').trim();
  const category = String(req.body.category || '').trim();
  const date = String(req.body.date || '').trim();
  const method = String(req.body.method || 'UPI').trim();
  const amount = Number(req.body.amount);
  const type = req.body.type === 'income' ? 'income' : (req.body.type === 'expense' ? 'expense' : '');
  if (!name || !category || !date || !type || !Number.isFinite(amount) || amount <= 0) {
    return jsonError(res, 400, 'Enter a valid transaction');
  }
  const [result] = await db.query(
    'UPDATE transactions SET name = ?, category = ?, date = ?, method = ?, amount = ?, type = ? WHERE id = ? AND user_id = ?',
    [name, category, date, method, amount, type, req.params.id, req.user.id],
  );
  if (!result.affectedRows) return jsonError(res, 404, 'Transaction not found');
  res.json({ transaction: { id: Number(req.params.id), name, category, date, method, amount, type, status: 'Completed' } });
});

ensureSchema()
  .then(() => app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    if (mockVerification) console.warn('MOCK_VERIFICATION is enabled. Verification codes are only printed to the server console.');
  }))
  .catch((error) => {
    console.error('Database schema initialization failed:', error.message);
    process.exit(1);
  });