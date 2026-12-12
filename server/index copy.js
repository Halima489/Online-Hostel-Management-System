// Moonmoon Hostel backend: Express.js + SQLite (sql.js). Run: npm run server
import express from "express";
import cors from "cors";
import crypto from "node:crypto";
import fs from "node:fs";
import initSqlJs from "sql.js";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.join(__dirname, "hostel.db");
const SQL = await initSqlJs();
const db = new SQL.Database(fs.existsSync(DB_FILE) ? fs.readFileSync(DB_FILE) : undefined);
const save = () => fs.writeFileSync(DB_FILE, Buffer.from(db.export()));
const all = (sql, params = []) => {
  const st = db.prepare(sql); st.bind(params);
  const rows = []; while (st.step()) rows.push(st.getAsObject()); st.free(); return rows;
};
const get = (sql, params = []) => all(sql, params)[0];
const run = (sql, params = []) => { db.run(sql, params); const id = get("SELECT last_insert_rowid() AS id").id; save(); return id; };
const SECRET = process.env.JWT_SECRET || "moonmoon-dev-secret-change-me";

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role TEXT NOT NULL CHECK (role IN ('student','manager')),
  identifier TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  hostel_block TEXT,
  password_hash TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (role, identifier)
);
CREATE TABLE IF NOT EXISTS shared_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  data TEXT NOT NULL,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);`);

const hash = (pw) => {
  const salt = crypto.randomBytes(16).toString("hex");
  return `${salt}:${crypto.scryptSync(pw, salt, 32).toString("hex")}`;
};
const verify = (pw, stored) => {
  const [salt, h] = stored.split(":");
  const a = Buffer.from(h, "hex");
  const b = crypto.scryptSync(pw, salt, 32);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
const sign = (payload) => {
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 864e5 })).toString("base64url");
  return `${body}.${crypto.createHmac("sha256", SECRET).update(body).digest("base64url")}`;
};
const readToken = (t = "") => {
  const [body, sig] = t.split(".");
  if (!body || !sig) return null;
  const ok = crypto.createHmac("sha256", SECRET).update(body).digest("base64url") === sig;
  if (!ok) return null;
  const p = JSON.parse(Buffer.from(body, "base64url").toString());
  return p.exp > Date.now() ? p : null;
};
const publicUser = (u) => ({ id: u.id, role: u.role, identifier: u.identifier, fullName: u.full_name, email: u.email, hostelBlock: u.hostel_block });

// Demo accounts (so the app can be shown immediately)
const SEED = "INSERT OR IGNORE INTO users (role, identifier, full_name, email, hostel_block, password_hash) VALUES (?,?,?,?,?,?)";
run(SEED, ["student", "2021-114-0457", "Halima Begum", "halima@metrouni.edu.bd", null, hash("student123")]);
run(SEED, ["manager", "HM-0032", "Hostel Manager", "manager@metrouni.edu.bd", "Block A", hash("manager123")]);

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.post("/api/auth/register", (req, res) => {
  const { role, identifier, fullName, email, hostelBlock, password } = req.body || {};
  if (!["student", "manager"].includes(role) || !identifier?.trim() || !fullName?.trim() || !/^\S+@\S+\.\S+$/.test(email || "") || (password || "").length < 8)
    return res.status(400).json({ error: "Please fill all fields correctly (password min 8 characters)." });
  try {
    const id = run("INSERT INTO users (role, identifier, full_name, email, hostel_block, password_hash) VALUES (?,?,?,?,?,?)",
      [role, identifier.trim(), fullName.trim(), email.trim(), hostelBlock?.trim() || null, hash(password)]);
    const user = get("SELECT * FROM users WHERE id = ?", [id]);
    res.json({ token: sign({ id: user.id, role }), user: publicUser(user) });
  } catch {
    res.status(409).json({ error: "This ID is already registered. Please log in." });
  }
});

app.post("/api/auth/login", (req, res) => {
  const { role, identifier, password } = req.body || {};
  const user = get("SELECT * FROM users WHERE role = ? AND (identifier = ? OR email = ?)", [role || "", identifier?.trim() || "", identifier?.trim() || ""]);
  if (!user || !verify(password || "", user.password_hash)) return res.status(401).json({ error: "Wrong ID/email or password." });
  res.json({ token: sign({ id: user.id, role }), user: publicUser(user) });
});

const auth = (req, res, next) => {
  const p = readToken((req.headers.authorization || "").replace("Bearer ", ""));
  if (!p) return res.status(401).json({ error: "Please log in again." });
  req.auth = p;
  next();
};

// Shared hostel data (complaints, meals, notices, visitors, payments, rules...) kept in SQLite
app.get("/api/state", auth, (_req, res) => {
  const row = get("SELECT data FROM shared_state WHERE id = 1");
  res.json({ data: row ? JSON.parse(row.data) : null });
});
app.put("/api/state", auth, (req, res) => {
  if (!req.body?.data || typeof req.body.data !== "object") return res.status(400).json({ error: "Invalid data." });
  run("INSERT INTO shared_state (id, data, updated_at) VALUES (1, ?, CURRENT_TIMESTAMP) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = CURRENT_TIMESTAMP", [JSON.stringify(req.body.data)]);
  res.json({ ok: true });
});
app.get("/api/health", (_q, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Hostel API running on http://localhost:${PORT}`));
