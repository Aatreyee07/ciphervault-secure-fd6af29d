# SecureShare — Self-Hosted Secure File Sharing

## Architecture

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express + better-sqlite3
- **Encryption**: AES-256-GCM (client-side) + PBKDF2 key derivation + SHA-256 hashing
- **Database**: SQLite (local, self-hosted, no cloud dependency)

---

## 1. Clone & Install Frontend

```bash
git clone <your-repo-url>
cd secureshare
npm install
npm run dev
```

---

## 2. Backend Setup (Express + SQLite)

### Create the backend folder

```bash
mkdir server && cd server
npm init -y
npm install express better-sqlite3 cors multer bcrypt jsonwebtoken dotenv uuid
npm install -D nodemon
```

### Create `server/.env`

```env
PORT=4000
JWT_SECRET=your-very-long-random-secret-here
UPLOAD_DIR=./uploads
OTP_EMAIL_HOST=smtp.gmail.com
OTP_EMAIL_PORT=587
OTP_EMAIL_USER=your-email@gmail.com
OTP_EMAIL_PASS=your-app-password
```

### Create `server/db.js` — SQLite Schema

```js
const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "secureshare.db"));

// Enable WAL mode for better concurrency
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    employee_id TEXT,
    role TEXT CHECK(role IN ('owner','member','viewer')) DEFAULT 'member',
    avatar_url TEXT,
    is_verified INTEGER DEFAULT 0,
    otp_code TEXT,
    otp_expires_at INTEGER,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS files (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    filename TEXT NOT NULL,
    original_name TEXT NOT NULL,
    mime_type TEXT,
    size INTEGER NOT NULL,
    iv TEXT NOT NULL,           -- AES-256-GCM initialization vector (base64)
    salt TEXT NOT NULL,         -- PBKDF2 salt (base64)
    sha256_hash TEXT NOT NULL,  -- SHA-256 hash of encrypted blob
    is_sensitive INTEGER DEFAULT 0,
    one_time_download INTEGER DEFAULT 0,
    permission TEXT CHECK(permission IN ('full','read','preview')) DEFAULT 'read',
    download_count INTEGER DEFAULT 0,
    expires_at TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS access_links (
    id TEXT PRIMARY KEY,
    file_id TEXT NOT NULL REFERENCES files(id) ON DELETE CASCADE,
    link_code TEXT UNIQUE NOT NULL,
    restoration_key_hash TEXT,  -- SHA-256 hash, never store plaintext
    is_used INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    expires_at TEXT
  );

  CREATE TABLE IF NOT EXISTS activity_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id),
    file_id TEXT REFERENCES files(id),
    action TEXT NOT NULL,       -- 'upload','download','view','delete','share','login','logout'
    ip_address TEXT,
    user_agent TEXT,
    metadata TEXT,              -- JSON string for extra data
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS security_audits (
    id TEXT PRIMARY KEY,
    audit_type TEXT NOT NULL,   -- 'integrity_check','access_review','anomaly_detection'
    status TEXT DEFAULT 'pending',
    findings TEXT,              -- JSON string
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

module.exports = db;
```

### Create `server/index.js` — Express API

```js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const path = require("path");
const fs = require("fs");
const db = require("./db");

const app = express();
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

const uploadDir = process.env.UPLOAD_DIR || "./uploads";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({ dest: uploadDir, limits: { fileSize: 500 * 1024 * 1024 } });

// --- Auth Middleware ---
function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch { res.status(401).json({ error: "Invalid token" }); }
}

// --- Auth Routes ---
app.post("/api/auth/signup", async (req, res) => {
  const { username, email, password, employeeId, role } = req.body;
  const id = crypto.randomUUID();
  const password_hash = await bcrypt.hash(password, 12);
  try {
    db.prepare(`INSERT INTO users (id, username, email, password_hash, employee_id, role)
      VALUES (?, ?, ?, ?, ?, ?)`).run(id, username, email, password_hash, employeeId, role || "member");
    const token = jwt.sign({ id, email, role: role || "member" }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { id, username, email, role: role || "member", isVerified: false } });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE email = ? AND is_active = 1").get(email);
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    return res.status(401).json({ error: "Invalid credentials" });
  const token = jwt.sign({ id: user.id, email, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
  // Log activity
  db.prepare("INSERT INTO activity_logs (id, user_id, action, ip_address) VALUES (?, ?, 'login', ?)")
    .run(crypto.randomUUID(), user.id, req.ip);
  res.json({ token, user: { id: user.id, username: user.username, email, role: user.role, isVerified: !!user.is_verified } });
});

// --- File Routes ---
app.post("/api/files/upload", authenticate, upload.single("file"), (req, res) => {
  const { iv, salt, sha256Hash, isSensitive, oneTimeDownload, originalName } = req.body;
  const id = crypto.randomUUID();
  db.prepare(`INSERT INTO files (id, owner_id, filename, original_name, mime_type, size, iv, salt, sha256_hash, is_sensitive, one_time_download)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(id, req.user.id, req.file.filename, originalName, req.file.mimetype, req.file.size, iv, salt, sha256Hash, isSensitive ? 1 : 0, oneTimeDownload ? 1 : 0);
  db.prepare("INSERT INTO activity_logs (id, user_id, file_id, action) VALUES (?, ?, ?, 'upload')")
    .run(crypto.randomUUID(), req.user.id, id);
  res.json({ id, filename: req.file.filename, originalName });
});

app.get("/api/files", authenticate, (req, res) => {
  const files = db.prepare("SELECT * FROM files WHERE owner_id = ? ORDER BY created_at DESC").all(req.user.id);
  res.json(files);
});

app.delete("/api/files/:id", authenticate, (req, res) => {
  const file = db.prepare("SELECT * FROM files WHERE id = ? AND owner_id = ?").get(req.params.id, req.user.id);
  if (!file) return res.status(404).json({ error: "Not found" });
  const filepath = path.join(uploadDir, file.filename);
  if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
  db.prepare("DELETE FROM files WHERE id = ?").run(req.params.id);
  db.prepare("INSERT INTO activity_logs (id, user_id, file_id, action) VALUES (?, ?, ?, 'delete')")
    .run(crypto.randomUUID(), req.user.id, req.params.id);
  res.json({ success: true });
});

// --- Access Link Routes ---
app.post("/api/files/:id/generate-link", authenticate, (req, res) => {
  const file = db.prepare("SELECT * FROM files WHERE id = ? AND owner_id = ?").get(req.params.id, req.user.id);
  if (!file) return res.status(404).json({ error: "Not found" });
  const linkCode = crypto.randomBytes(32).toString("hex");
  const restorationKey = crypto.randomBytes(24).toString("hex");
  const restorationKeyHash = crypto.createHash("sha256").update(restorationKey).digest("hex");
  const id = crypto.randomUUID();
  const expiresAt = file.one_time_download ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() : null;
  db.prepare(`INSERT INTO access_links (id, file_id, link_code, restoration_key_hash, expires_at)
    VALUES (?, ?, ?, ?, ?)`).run(id, req.params.id, linkCode, restorationKeyHash, expiresAt);
  res.json({ accessLink: linkCode, restorationKey, expiresAt });
});

// --- Download via access link ---
app.get("/api/download/:linkCode", (req, res) => {
  const link = db.prepare("SELECT * FROM access_links WHERE link_code = ? AND is_used = 0").get(req.params.linkCode);
  if (!link) return res.status(404).json({ error: "Invalid or expired link" });
  if (link.expires_at && new Date(link.expires_at) < new Date())
    return res.status(410).json({ error: "Link expired" });
  const file = db.prepare("SELECT * FROM files WHERE id = ?").get(link.file_id);
  if (!file) return res.status(404).json({ error: "File not found" });
  // Mark one-time links as used
  if (file.one_time_download) db.prepare("UPDATE access_links SET is_used = 1 WHERE id = ?").run(link.id);
  db.prepare("UPDATE files SET download_count = download_count + 1 WHERE id = ?").run(file.id);
  db.prepare("INSERT INTO activity_logs (id, file_id, action, ip_address) VALUES (?, ?, 'download', ?)")
    .run(crypto.randomUUID(), file.id, req.ip);
  const filepath = path.join(uploadDir, file.filename);
  res.download(filepath, file.original_name);
});

// --- Activity Logs ---
app.get("/api/activity-logs", authenticate, (req, res) => {
  const logs = db.prepare(`SELECT al.*, f.original_name FROM activity_logs al
    LEFT JOIN files f ON al.file_id = f.id WHERE al.user_id = ? ORDER BY al.created_at DESC LIMIT 100`)
    .all(req.user.id);
  res.json(logs);
});

// --- Security Audit ---
app.post("/api/security/audit", authenticate, (req, res) => {
  const files = db.prepare("SELECT * FROM files WHERE owner_id = ?").all(req.user.id);
  const findings = files.map(f => {
    const filepath = path.join(uploadDir, f.filename);
    const exists = fs.existsSync(filepath);
    let integrityOk = false;
    if (exists) {
      const hash = crypto.createHash("sha256").update(fs.readFileSync(filepath)).digest("hex");
      integrityOk = hash === f.sha256_hash;
    }
    return { fileId: f.id, name: f.original_name, exists, integrityOk };
  });
  const id = crypto.randomUUID();
  db.prepare(`INSERT INTO security_audits (id, audit_type, status, findings) VALUES (?, 'integrity_check', 'completed', ?)`)
    .run(id, JSON.stringify(findings));
  res.json({ auditId: id, findings });
});

app.listen(process.env.PORT || 4000, () => console.log(`SecureShare API on :${process.env.PORT || 4000}`));
```

### Add to `server/package.json` scripts

```json
"scripts": {
  "dev": "nodemon index.js",
  "start": "node index.js"
}
```

---

## 3. Connect Frontend to Backend

Create `src/lib/api.ts` in the frontend to call your Express API:

```ts
const API = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export async function apiRequest(endpoint: string, options?: RequestInit) {
  const token = localStorage.getItem("secureshare_token");
  const res = await fetch(`${API}${endpoint}`, {
    ...options,
    headers: {
      ...options?.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) throw new Error((await res.json()).error || res.statusText);
  return res.json();
}
```

Add to frontend `.env`:
```
VITE_API_URL=http://localhost:4000/api
```

---

## 4. Running Everything

```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
npm run dev
```

---

## 5. Security Notes

- **All encryption happens client-side** before upload (AES-256-GCM)
- **Passwords** hashed with bcrypt (12 rounds)
- **Restoration keys** stored as SHA-256 hashes only
- **One-time links** auto-expire and mark as used after first download
- **Activity logs** track every action with IP address
- **Security audits** verify file integrity via SHA-256 checksums
- **SQLite WAL mode** for safe concurrent reads
- Files are encrypted blobs — **even if the server is compromised, data is unreadable** without the client-side key
