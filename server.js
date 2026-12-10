import "dotenv/config";
import express from "express";
import session from "express-session";
import cookieParser from "cookie-parser";
import multer from "multer";
import AdmZip from "adm-zip";
import pidusage from "pidusage";
import archiver from "archiver";
import cors from "cors";
import helmet from "helmet";
import { spawn, execFile, execFileSync } from "child_process";
import crypto from "crypto";
import fs from "fs";
import fsp from "fs/promises";
import os from "os";
import path from "path";
import http from "http";
import https from "https";
import { fileURLToPath } from "url";
import { DatabaseSync } from "node:sqlite";
import TelegramBot from "node-telegram-bot-api";
import fetch from "node-fetch";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ==================== بيانات البوت والأدمن والنظام الموحدة ====================
const BOT_ID = Number(process.env.BOT_ID || "9077723834");
const BOT_USERNAME = String(process.env.USER_BOT || "SERVERHOSTING2BOT").replace(/^@/, "");
const user_bot = BOT_USERNAME;
const BOT_TOKEN =
  process.env.BOT_TOKEN ||
  process.env.TELEGRAM_BOT_TOKEN ||
  "9077723834:AAG431Io7Qt4hIcyHUHiniWUVd6iD5ueQ6g";
const TOKEN = BOT_TOKEN;

const ADMIN_USERNAME_HANDLE = String(process.env.ADMIN_HANDLE || "Y_20_20").replace(/^@/, "");
const ADMIN_ID = Number(process.env.ADMIN_ID || "1002670694");
const OWNER_ID = Number(process.env.OWNER_ID || ADMIN_ID);
const ADMIN_IDS = [ADMIN_ID];

const CHANNEL_EHAB_ME = String(process.env.CHANNEL_EHAB_ME || ADMIN_ID);
const CHANNEL_EHAB_LINK = process.env.CHANNEL_EHAB_LINK || "https://t.me/ehabsms7";
const DEV_TELEGRAM = process.env.DEV_TELEGRAM || `https://t.me/${ADMIN_USERNAME_HANDLE}`;
const WEBAPP_URL = (process.env.WEBAPP_URL || "").replace(/\/+$/, "");

const FIRE_EFFECT_ID = "5104841245755180586";
const POINTS_PER_BOT = 3;
const POINTS_PER_SITE = 2;

const STORAGE_CAPACITY_GB = 100000;
const STORAGE_CAPACITY_MB = STORAGE_CAPACITY_GB * 1024;
const STORAGE_CAPACITY_BYTES = STORAGE_CAPACITY_GB * 1024 * 1024 * 1024;

// ==================== المسارات والبيانات الموحدة ====================
const BASE_DIR = __dirname;
const DATA_ROOT = (process.env.DATA_DIR || BASE_DIR).trim();
const ROOT_DIR = BASE_DIR;
const DATA_DIR = DATA_ROOT === BASE_DIR ? path.join(ROOT_DIR, "data") : DATA_ROOT;
const WORKSPACES_DIR = path.join(DATA_ROOT, "workspaces");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");

const USERS_DIR = path.join(DATA_ROOT, "USERS");
const TEMP_UPLOAD_DIR = path.join(DATA_ROOT, "TEMP_UPLOADS");
const USERS_FILE = path.join(DATA_ROOT, "users.json");
const REMEMBER_TOKENS_FILE = path.join(DATA_ROOT, "remember_tokens.json");
const HOSTING_DB_FILE = path.join(DATA_ROOT, "ibn_al_yemen_db.json");
const DB_FILE = path.join(DATA_DIR, "db.json");

const RUNNING_DIR = path.join(BASE_DIR, "active_bots");
const LOGS_DIR = path.join(BASE_DIR, "bot_logs");
const LOGS_FOLDER = LOGS_DIR;
const DB_DIR = path.join(BASE_DIR, "database");
const ASSETS_DIR = path.join(BASE_DIR, "assets");
const STORE_DIR = path.join(BASE_DIR, "store_files");
const THUMBS_DIR = path.join(ASSETS_DIR, "thumbs");
const MARKET_DIR = path.join(BASE_DIR, "market");
const ENV_DIR = path.join(BASE_DIR, "bot_environments");
const ENCRYPTED_DIR = path.join(BASE_DIR, "encrypted_files");
const DOWNLOAD_DIR = path.join(BASE_DIR, "downloads");
const UPLOAD_DIR = path.join(BASE_DIR, "upload_bots");
const UPLOAD_FOLDER = UPLOAD_DIR;
const SUSPICIOUS_DIR = path.join(BASE_DIR, "suspicious_files");
const BACKUPS_DIR = path.join(BASE_DIR, "backups");
const DEPS_CACHE_DIR = path.join(BASE_DIR, "deps_cache");
const CACHE_FOLDER = DEPS_CACHE_DIR;

const UPLOADS_DIR = path.resolve(BASE_DIR, "uploads");
const BOTS_DIR = path.join(UPLOADS_DIR, "bots");
const SITES_DIR = path.join(UPLOADS_DIR, "sites");
const SITE_SERVER_PORT = Number.parseInt(process.env.SITE_SERVER_PORT || "8082", 10);
const SQLITE_DB_PATH = path.resolve(BASE_DIR, "host_aras.db");

const USERS_DB = path.join(DB_DIR, "users.json");
const FILES_DB = path.join(DB_DIR, "files.json");
const SETTINGS_DB = path.join(DB_DIR, "settings.json");
const STORE_DB = path.join(DB_DIR, "store.json");
const ADMINS_DB = path.join(DB_DIR, "admins.json");
const MARKET_DB = path.join(DB_DIR, "market.json");
const SECURITY_DB = path.join(DB_DIR, "security.json");
const PURCHASES_DB_PATH = path.join(DB_DIR, "purchases.db");

const SEED_POOL =
  "A1LeX3MiALIA9ms5OPhiaNO09aHe1M99mAOL7iV2ERch7Lo3E25etHaNav3Al8ucAsi2sabELlA1Ma8S8on4m7iAhL8OgAN8E0v9eLYn";

const RENDER_URL = "https://ehab-90.onrender.com";
const PORT = Number(process.env.PORT || 10000);
const HOST = process.env.HOST || "0.0.0.0";
const BASE_DOMAIN = (process.env.BASE_DOMAIN || "onrender.com").trim();
const PUBLIC_BASE_URL = (
  process.env.PUBLIC_BASE_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  RENDER_URL
).replace(/\/+$/, "");
const isHttps =
  PUBLIC_BASE_URL.startsWith("https://") || process.env.NODE_ENV === "production";

const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");

const PYTHON_BIN = process.env.PYTHON_BIN || (process.platform === "win32" ? "python" : "python3");
const NPM_BIN = process.env.NPM_BIN || "npm";

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "AAAAAA";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "AAAAAA";

const DOCKER_ENABLED = ["1", "true", "yes", "on"].includes(
  String(process.env.DOCKER_ENABLED || "1").trim().toLowerCase()
);
const DOCKER_IMAGE = process.env.DOCKER_IMAGE || "python:3.11-slim";
const DOCKER_NODE_IMAGE = process.env.DOCKER_NODE_IMAGE || "node:20-slim";
const DOCKER_PHP_IMAGE = process.env.DOCKER_PHP_IMAGE || "php:8.2-cli";
const DOCKER_MEMORY_LIMIT = process.env.DOCKER_MEMORY_LIMIT || "512m";
const DOCKER_CPU_LIMIT = Number(process.env.DOCKER_CPU_LIMIT || "1.0");
const DOCKER_PIDS_LIMIT = Number(process.env.DOCKER_PIDS_LIMIT || "128");
const DOCKER_NETWORK = process.env.DOCKER_NETWORK || "bridge";
const DOCKER_ISOLATED_NET = process.env.DOCKER_ISOLATED_NET || "ehab_isolated_net";
const DOCKER_ISOLATED_SUBNET = process.env.DOCKER_ISOLATED_SUBNET || "172.28.0.0/16";
const DOCKER_LABEL = process.env.DOCKER_LABEL || "ehab_bot_host";
const PROTECTION_LEVEL = String(process.env.PROTECTION_LEVEL || "high").toLowerCase();

const E = {
  edit: "5206607081334906820",
  sparkles: "5260416304224936047",
  terminal: "5258011929992802524",
  rocket: "5282843764451195532",
  warning: "5447644880824181073",
  check: "5206607081334906820",
};

const MAX_LOG_SIZE_KB = 512;
let ipinfoCache = { t: 0, data: null };

const runningProcs = new Map();
const runningProcesses = new Map();
const logSubscribers = new Map();
const activeSessions = new Map();
const RUNNING_BOT_PROCESSES = new Map();

const BOT_STARTUP_CHECK_INTERVAL = 1.0;
const BOT_STARTUP_CHECK_ROUNDS = 5;
const BOT_EARLY_LIFE_MONITOR_SECONDS = 600;
const BOT_EARLY_LIFE_MONITOR_INTERVAL = 15;

const UPGRADE_TIERS = {
  none: { label: "بدون ترقية", max_files: 50, max_concurrent_bots: 5 },
  standard: { label: "ترقية عادية", max_files: 200, max_concurrent_bots: 15 },
  lifetime: { label: "ترقية مدى الحياة", max_files: 10000, max_concurrent_bots: 50 },
};

const SECTIONS_WITH_MEDIA_ENABLED = new Set([
  "main_menu",
  "upload_bot",
  "bot_uploaded",
  "my_bots",
  "upload_site",
  "site_uploaded",
  "my_sites",
]);

const BANS = {};
const VIP = {};
const USERS = {};
const STATS = { total_consumed: 0 };

const bot_scripts = {};
const running_processes = {};
const active_processes = {};
const cancel_states = {};
const last_bot_messages = {};
const admin_steps = {};
const PENDING = {};
const USER_STEPS = {};
const nextStepHandlers = new Map();
const fsmMemoryStore = new Map();

const HOST_LOG_PATH = path.join(LOGS_DIR, "host.log");
const ACTIVITY_LOG_DB = path.join(LOGS_DIR, "activity.log");

function log(level, message, meta = "") {
  const ts = new Date().toISOString().replace("T", " ").slice(0, 19);
  const line = `${ts} [${level.toUpperCase()}] ai_repair: ${message}${meta ? " " + meta : ""}\n`;
  try {
    fs.appendFileSync(HOST_LOG_PATH, line, "utf8");
  } catch (_) {}
  if (level === "error") {
    console.error(line.trim());
  } else {
    console.log(line.trim());
  }
}

const logger = {
  info: (...args) => log("info", args.join(" ")),
  warn: (...args) => log("warn", args.join(" ")),
  error: (...args) => log("error", args.join(" ")),
  debug: (...args) => log("debug", args.join(" ")),
};

function ensureDirs() {
  const dirs = [
    DATA_ROOT,
    DATA_DIR,
    WORKSPACES_DIR,
    PUBLIC_DIR,
    USERS_DIR,
    TEMP_UPLOAD_DIR,
    RUNNING_DIR,
    LOGS_DIR,
    DB_DIR,
    ASSETS_DIR,
    STORE_DIR,
    THUMBS_DIR,
    MARKET_DIR,
    ENV_DIR,
    ENCRYPTED_DIR,
    DOWNLOAD_DIR,
    UPLOAD_DIR,
    SUSPICIOUS_DIR,
    BACKUPS_DIR,
    DEPS_CACHE_DIR,
    UPLOADS_DIR,
    BOTS_DIR,
    SITES_DIR,
  ];
  for (const d of dirs) {
    fs.mkdirSync(d, { recursive: true });
  }
}

ensureDirs();

function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch {
    return fallback;
  }
}

function writeJsonSafe(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpFile = `${filePath}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tmpFile, filePath);
}

function read_json(filePath) {
  return readJsonSafe(filePath, {});
}

function write_json(filePath, data) {
  try {
    const tempPath = `${filePath}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 4), "utf8");
    fs.renameSync(tempPath, filePath);
  } catch (err) {
    console.error("JSON write error:", err);
  }
}

// ==================== التشفير وكلمات المرور والجلسات ====================
function hashPassword(password, salt = null) {
  if (salt !== null) {
    const usedSalt = salt || crypto.randomBytes(16).toString("hex");
    const derived = crypto
      .scryptSync(String(password), usedSalt, 64)
      .toString("hex");
    return `${usedSalt}:${derived}`;
  }
  return crypto.createHash("sha256").update(String(password)).digest("hex");
}

function verifyPassword(password, storedHash) {
  if (!storedHash) return false;
  if (storedHash.includes(":")) {
    const [salt, expectedHex] = storedHash.split(":");
    const actualBuf = crypto.scryptSync(String(password), salt, 64);
    const expectedBuf = Buffer.from(expectedHex, "hex");
    if (actualBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(actualBuf, expectedBuf);
  }
  const sha256Hex = crypto
    .createHash("sha256")
    .update(String(password))
    .digest("hex");
  return sha256Hex === storedHash || String(password) === String(storedHash);
}

function createSessionToken(user) {
  const exp = Date.now() + 30 * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({ u: user.username, r: user.role, exp })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  const token = `${payload}.${sig}`;
  activeSessions.set(token, { username: user.username, role: user.role, exp });
  return token;
}

function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );
    if (!parsed.u || !parsed.exp || Date.now() > Number(parsed.exp)) return null;
    return { username: parsed.u, role: parsed.r || "user", exp: parsed.exp };
  } catch (_) {
    return null;
  }
}

function sanitizeFolderName(name, mode = "ibn") {
  if (mode === "ehab") {
    const cleaned = String(name || "server")
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "_")
      .replace(/^_+|_+$/g, "");
    return cleaned || `srv_${Date.now()}`;
  }
  if (!name) return "";
  return String(name)
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^A-Za-z0-9\-_.]/g, "")
    .slice(0, 200);
}

function sanitizeFilename(name) {
  if (!name) return "";
  return path
    .basename(String(name).trim())
    .replace(/[^A-Za-z0-9\-_.]/g, "")
    .slice(0, 200);
}

function resolveInside(baseDir, ...parts) {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, ...parts);
  if (
    resolvedTarget === resolvedBase ||
    resolvedTarget.startsWith(resolvedBase + path.sep)
  ) {
    return resolvedTarget;
  }
  return null;
}

function resolveSafeServerFile(serverFolder, relPath) {
  const safeFolder = sanitizeFolderName(serverFolder, "ehab");
  const baseDir = path.resolve(WORKSPACES_DIR, safeFolder);
  const normalizedRel = String(relPath || "")
    .replace(/\\/g, "/")
    .replace(/^\/+/, "");
  if (!normalizedRel) {
    throw new Error("مسار الملف غير صالح");
  }
  const targetPath = path.resolve(baseDir, normalizedRel);
  if (targetPath !== baseDir && !targetPath.startsWith(baseDir + path.sep)) {
    throw new Error("محاولة وصول غير مصرح بها خارج مجلد الخادم");
  }
  return { baseDir, targetPath, normalizedRel };
}

function is_safe_path(baseDir, targetPath) {
  const baseReal = fs.realpathSync.native ? fs.realpathSync.native(baseDir) : path.resolve(baseDir);
  let targetReal;
  try {
    targetReal = fs.realpathSync.native ? fs.realpathSync.native(targetPath) : path.resolve(targetPath);
  } catch (_) {
    targetReal = path.resolve(targetPath);
  }
  return targetReal === baseReal || targetReal.startsWith(baseReal + path.sep);
}

function generateMixedTokenFromSeed(seedInput = "", suffixCode = "300") {
  const cleanSeed = SEED_POOL.replace(/[^A-Za-z0-9]/g, "");
  const hash = crypto
    .createHash("sha256")
    .update(`${seedInput}:${Date.now()}:${crypto.randomBytes(8).toString("hex")}`)
    .digest("hex");

  let token = "";
  const length = 18;
  for (let i = 0; i < length; i++) {
    const byteVal = parseInt(hash.slice(i * 2, i * 2 + 2), 16);
    const ch = cleanSeed[(byteVal + i * 7) % cleanSeed.length];
    token += ch;
  }

  const safeSuffix = String(suffixCode).replace(/[^A-Za-z0-9]/g, "") || "300";
  return `${token}${safeSuffix}`;
}

function buildRenderSessionUrls(token, folder, suffixCode = "300") {
  const cleanCode = String(suffixCode).replace(/[^A-Za-z0-9]/g, "") || "300";
  const cleanBaseUrl = PUBLIC_BASE_URL.replace(/\/+$/, "");
  const encodedToken = encodeURIComponent(token);
  const encodedFolder = encodeURIComponent(folder);

  return {
    appUrl: `${cleanBaseUrl}/live/${encodedToken}/?session=${encodeURIComponent(cleanCode)}#live`,
    serverUrl: `${cleanBaseUrl}/srv/${encodedFolder}`,
    sessionUrl: `${cleanBaseUrl}/live/${encodedToken}-${encodeURIComponent(cleanCode)}/`
  };
}

function createDefaultDb() {
  const now = new Date().toISOString();
  const baseUrl = PUBLIC_BASE_URL;
  return {
    users: {
      admin: {
        username: "admin",
        email: "admin@ehabvps.io",
        passwordHash: hashPassword("admin123", null),
        role: "admin",
        plan: "pro",
        approved: true,
        banned: false,
        balance: 25.0,
        extraSlots: 0,
        extraBackups: 5,
        claimsCount: 0,
        proExpires: "2027-01-01",
        createdAt: now,
        aiProviders: { OpenAI: true, Gemini: true, Claude: false, DeepSeek: true },
        githubConnected: true
      }
    },
    servers: [
      {
        id: "srv-core-01",
        folder: "ehab_core_01",
        name: "ehab-main-bot",
        owner: "admin",
        runtime: "python",
        desc: "خادم تشغيل البوتات والخدمات الأساسي — سعة 100,000 جيجا",
        status: "stopped",
        bootSeconds: 4,
        mainFile: "main.py",
        node: "eu-frankfurt-01.ehabvps.net",
        sshUser: "ehab_core_01",
        ramUsed: 0,
        ramLimit: 1024,
        diskUsed: 120,
        diskLimit: STORAGE_CAPACITY_MB,
        cpuUsed: "0.0%",
        cpuLimit: "35%",
        latencyMs: "18ms",
        netIn: "0.0 MB",
        netOut: "0.0 MB",
        domain: "core.ehabvps.app",
        generatedUrl: `${baseUrl}/srv/ehab_core_01`,
        files: {
          "main.py":
            'import time\n\ndef run():\n    print("[EHAB] Server initialized and running ✅", flush=True)\n    for i in range(1, 4):\n        print(f"[HEARTBEAT] Tick {i}", flush=True)\n        time.sleep(2)\n\nif __name__ == "__main__":\n    run()\n',
          "requirements.txt": "requests>=2.31.0\npython-dotenv>=1.0.1\n",
          ".env": "APP_ENV=production\n"
        },
        logs: [
          "[SYSTEM] Container ehab_core_01 initialized (100,000 GB capacity).",
          "[READY] Use Start button to execute main.py on the server."
        ],
        backups: []
      }
    ],
    invoices: [
      {
        id: "INV-2026-091",
        date: "2026-11-01",
        item: "خطة مجانية فائقة (Free Tier 100,000 GB)",
        amount: "€0.00",
        status: "مدفوعة"
      }
    ],
    tickets: [],
    poll: {
      question: "Do you guys think Santa Claus is real? (serious question)",
      endsAt: "ينتهي في الأحد، 27 ديسمبر",
      selectedOption: null,
      hasVoted: false,
      votes: { Yes: 412, No: 689 }
    }
  };
}

let db = createDefaultDb();

function initDatabases() {
  ensureDirs();
  if (!readJsonSafe(USERS_FILE, null)) {
    writeJsonSafe(USERS_FILE, {
      [ADMIN_USERNAME]: {
        password: hashPassword(ADMIN_PASSWORD),
        created_at: new Date().toISOString(),
        last_login: null,
        theme: "premium",
        is_admin: true,
        approved: true,
        can_create_users: true
      }
    });
  }
  if (!readJsonSafe(REMEMBER_TOKENS_FILE, null)) {
    writeJsonSafe(REMEMBER_TOKENS_FILE, {});
  }
  if (!readJsonSafe(HOSTING_DB_FILE, null)) {
    writeJsonSafe(HOSTING_DB_FILE, {
      brand: "ابن اليمن — Ibn Al-Yemen",
      deployments: []
    });
  }
}

function loadDbSync() {
  initDatabases();
  if (!fs.existsSync(DB_FILE)) {
    writeJsonSafe(DB_FILE, db);
  } else {
    try {
      const raw = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
      const defaults = createDefaultDb();
      db = { ...defaults, ...raw };
      if (!db.users || !db.users.admin) {
        db.users = defaults.users;
      }
    } catch (_) {
      db = createDefaultDb();
      writeJsonSafe(DB_FILE, db);
    }
  }

  for (const srv of db.servers || []) {
    const safeFolder = sanitizeFolderName(srv.folder || srv.name, "ehab");
    srv.folder = safeFolder;
    srv.diskLimit = Number(srv.diskLimit || STORAGE_CAPACITY_MB);
    srv.generatedUrl = `${PUBLIC_BASE_URL}/srv/${encodeURIComponent(safeFolder)}`;
    const srvDir = path.join(WORKSPACES_DIR, safeFolder);
    fs.mkdirSync(srvDir, { recursive: true });
    for (const [relFile, content] of Object.entries(srv.files || {})) {
      try {
        const { targetPath } = resolveSafeServerFile(safeFolder, relFile);
        fs.mkdirSync(path.dirname(targetPath), { recursive: true });
        if (!fs.existsSync(targetPath)) {
          fs.writeFileSync(targetPath, String(content ?? ""), "utf8");
        }
      } catch (_) {}
    }
  }
}

function saveDbSync() {
  ensureDirs();
  writeJsonSafe(DB_FILE, db);
}

// ==================== اتصال SQLite (better-sqlite3) ====================
function getDb() {
  const conn = new Database(SQLITE_DB_PATH);
  conn.pragma("journal_mode = WAL");
  conn.pragma("foreign_keys = ON");
  conn.pragma("busy_timeout = 5000");
  return conn;
}

async function dbCursor(callback) {
  const conn = getDb();
  try {
    conn.exec("BEGIN IMMEDIATE");
    const result = await callback(conn);
    conn.exec("COMMIT");
    return result;
  } catch (err) {
    try {
      conn.exec("ROLLBACK");
    } catch (_) {}
    throw err;
  } finally {
    conn.close();
  }
}

async function initUploadTables() {
  await dbCursor((conn) => {
    conn.exec(`
      CREATE TABLE IF NOT EXISTS users (
        user_id INTEGER PRIMARY KEY,
        username TEXT,
        first_name TEXT,
        points INTEGER DEFAULT 0,
        language TEXT DEFAULT 'ar',
        approved INTEGER DEFAULT 0,
        max_files INTEGER,
        max_concurrent_bots INTEGER,
        created_at TEXT DEFAULT (datetime('now'))
      )
    `);
    conn.exec(`
      CREATE TABLE IF NOT EXISTS bots (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        file_name TEXT NOT NULL,
        file_path TEXT NOT NULL,
        file_type TEXT DEFAULT 'python',
        status TEXT DEFAULT 'pending',
        admin_note TEXT,
        bot_token TEXT,
        run_file TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        approved_at TEXT,
        FOREIGN KEY (user_id) REFERENCES users(user_id)
      )
    `);
    conn.exec(`
      CREATE TABLE IF NOT EXISTS sites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        file_name TEXT NOT NULL,
        file_path TEXT NOT NULL,
        site_url TEXT,
        status TEXT DEFAULT 'pending',
        admin_note TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        approved_at TEXT,
        FOREIGN KEY (user_id) REFERENCES users(user_id)
      )
    `);
    conn.exec(`
      CREATE TABLE IF NOT EXISTS file_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        file_name TEXT,
        action TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      )
    `);
    conn.exec(`
      CREATE TABLE IF NOT EXISTS bot_config (
        key TEXT PRIMARY KEY,
        value TEXT
      )
    `);
  });
}

function db_conn() {
  const sqliteDb = new Database(PURCHASES_DB_PATH);
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS purchases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uid INTEGER,
      item TEXT,
      cost REAL,
      status TEXT,
      ts INTEGER
    )
  `);
  return sqliteDb;
}

function record_purchase_tx(uid, item, cost, status = "paid") {
  try {
    const sqliteDb = db_conn();
    const stmt = sqliteDb.prepare(
      "INSERT INTO purchases (uid, item, cost, status, ts) VALUES (?, ?, ?, ?, ?)"
    );
    stmt.run(Number(uid), String(item), Number(cost), String(status), Math.floor(Date.now() / 1000));
    sqliteDb.close();
  } catch (err) {
    logger.warn("record_purchase_tx error:", err.message);
  }
}

// ==================== صلاحيات الأدمن والمستخدمين ====================
function is_main_admin(userId) {
  return Number(userId) === ADMIN_ID;
}

function get_admins() {
  const data = read_json(ADMINS_DB);
  let admins = Array.isArray(data.admins) ? data.admins.map(Number) : [ADMIN_ID];
  if (!admins.includes(ADMIN_ID)) {
    admins = [ADMIN_ID, ...admins];
  }
  return admins;
}

function is_admin(userId) {
  if (!userId) return false;
  if (String(userId).toLowerCase() === ADMIN_USERNAME_HANDLE.toLowerCase()) return true;
  return get_admins().includes(Number(userId));
}

function add_admin(userId) {
  const uid = Number(userId);
  const data = read_json(ADMINS_DB);
  const admins = Array.isArray(data.admins) ? data.admins.map(Number) : [ADMIN_ID];
  if (!admins.includes(uid)) {
    admins.push(uid);
    data.admins = admins;
    write_json(ADMINS_DB, data);
    return true;
  }
  return false;
}

function remove_admin(userId) {
  const uid = Number(userId);
  if (uid === ADMIN_ID) return false;
  const data = read_json(ADMINS_DB);
  const admins = Array.isArray(data.admins) ? data.admins.map(Number) : [ADMIN_ID];
  const idx = admins.indexOf(uid);
  if (idx !== -1) {
    admins.splice(idx, 1);
    data.admins = admins;
    write_json(ADMINS_DB, data);
    return true;
  }
  return false;
}

function isAdmin(username) {
  if (!username) return false;
  if (username === "admin" && db.users?.admin?.role === "admin") return true;
  if (String(username).toLowerCase() === ADMIN_USERNAME_HANDLE.toLowerCase()) return true;
  if (/^\d+$/.test(String(username)) && is_admin(Number(username))) return true;
  const users = readJsonSafe(USERS_FILE, {});
  return Boolean(users[username]?.is_admin);
}

function is_user_pro(uid) {
  if (is_admin(uid)) return true;
  const users = read_json(USERS_DB);
  const u = users[String(uid)] || {};
  const expiry = u.expiry;
  if (!expiry || expiry === "null") return false;
  if (expiry === "LIFETIME" || expiry === 0 || expiry === "0") return true;
  try {
    const expDate = new Date(String(expiry).replace(" ", "T"));
    if (Number.isNaN(expDate.getTime())) return false;
    if (Date.now() < expDate.getTime()) return true;
    u.expiry = null;
    users[String(uid)] = u;
    write_json(USERS_DB, users);
    return false;
  } catch (_) {
    return false;
  }
}

function log_activity(userId, action, details = "", level = "info") {
  try {
    const ts = new Date().toISOString().replace("T", " ").slice(0, 19);
    const line = `[${ts}] [${String(level).toUpperCase()}] uid=${userId} action=${action} ${details}\n`;
    fs.appendFileSync(ACTIVITY_LOG_DB, line, "utf8");
  } catch (_) {}
}

function refund_on_failure(ownerId, fileName, pointsPaid, reason = "") {
  try {
    const paid = Number(pointsPaid || 0);
    if (!paid || paid <= 0) return;
    if (is_user_pro(ownerId)) return;
    const users = read_json(USERS_DB);
    const k = String(ownerId);
    if (users[k]) {
      users[k].points = Number(users[k].points || 0) + paid;
      write_json(USERS_DB, users);
      record_purchase_tx(ownerId, `refund:${fileName}`, paid, "refunded");
      log_activity(ownerId, "refund", `file=${fileName} pts=${paid} reason=${reason}`);
    }
  } catch (err) {
    logger.warn("refund_on_failure error:", err.message);
  }
}

async function getUser(userId) {
  return dbCursor((conn) => {
    const row = conn.prepare("SELECT * FROM users WHERE user_id = ?").get(Number(userId));
    if (row) return row;
    const defaultApproved = is_admin(userId) ? 1 : 0;
    conn
      .prepare("INSERT OR IGNORE INTO users (user_id, points, language, approved) VALUES (?, 0, 'ar', ?)")
      .run(Number(userId), defaultApproved);
    return conn.prepare("SELECT * FROM users WHERE user_id = ?").get(Number(userId));
  });
}

async function setUserApproval(userId, approvedBool) {
  await dbCursor((conn) => {
    conn
      .prepare("UPDATE users SET approved = ? WHERE user_id = ?")
      .run(approvedBool ? 1 : 0, Number(userId));
  });
  const usersJson = read_json(USERS_DB);
  if (usersJson[String(userId)]) {
    usersJson[String(userId)].approved = Boolean(approvedBool);
    write_json(USERS_DB, usersJson);
  }
}

async function isUserApprovedForUploadOrLogin(userIdOrName) {
  if (!userIdOrName) return false;
  if (isAdmin(userIdOrName) || is_admin(userIdOrName)) return true;

  if (/^\d+$/.test(String(userIdOrName))) {
    const uid = Number(userIdOrName);
    const uDb = read_json(USERS_DB)[String(uid)];
    if (uDb && uDb.approved === true) return true;
    const sqliteUser = await getUser(uid);
    return Boolean(sqliteUser && Number(sqliteUser.approved) === 1);
  }

  const dbEntry = Object.values(db.users || {}).find(
    (u) => u.username.toLowerCase() === String(userIdOrName).toLowerCase()
  );
  if (dbEntry) {
    if (dbEntry.role === "admin") return true;
    return Boolean(dbEntry.approved === true);
  }

  const fileUsers = readJsonSafe(USERS_FILE, {});
  if (fileUsers[userIdOrName]) {
    return Boolean(fileUsers[userIdOrName].is_admin || fileUsers[userIdOrName].approved === true);
  }
  return false;
}

async function getUserLanguage(userId) {
  const user = await getUser(userId);
  return user?.language || "ar";
}

async function countUserFiles(userId) {
  return dbCursor((conn) => {
    const botsCount = conn
      .prepare("SELECT COUNT(*) AS c FROM bots WHERE user_id = ?")
      .get(Number(userId)).c;
    const sitesCount = conn
      .prepare("SELECT COUNT(*) AS c FROM sites WHERE user_id = ?")
      .get(Number(userId)).c;
    return Number(botsCount) + Number(sitesCount);
  });
}

async function countUserRunningBots(userId) {
  return dbCursor((conn) => {
    const rows = conn
      .prepare("SELECT id FROM bots WHERE user_id = ? AND status = 'running'")
      .all(Number(userId));
    return rows.length;
  });
}

async function getUserLimits(userId) {
  const u = await getUser(userId);
  const tier = is_user_pro(userId) ? UPGRADE_TIERS.lifetime : UPGRADE_TIERS.none;
  return {
    max_files: Number(u?.max_files || tier.max_files),
    max_concurrent_bots: Number(u?.max_concurrent_bots || tier.max_concurrent_bots),
  };
}

// ==================== التشفير AES-256-CBC وفحص الأمان ====================
function init_security() {
  const security = read_json(SECURITY_DB);
  if (!security.master_key) {
    security.master_key = crypto.randomBytes(32).toString("base64");
    security.file_keys = security.file_keys || {};
    write_json(SECURITY_DB, security);
  }
}

function get_master_key() {
  const security = read_json(SECURITY_DB);
  let masterKey = security.master_key;
  if (!masterKey) {
    masterKey = crypto.randomBytes(32).toString("base64");
    security.master_key = masterKey;
    security.file_keys = security.file_keys || {};
    write_json(SECURITY_DB, security);
  }
  return Buffer.from(masterKey, "base64");
}

function generate_file_key(fid, userId) {
  const security = read_json(SECURITY_DB);
  const fileKeys = security.file_keys || {};
  if (!fileKeys[fid]) {
    const combined = `${fid}:${userId}:${ADMIN_ID}:${TOKEN}`;
    const salt = crypto.createHash("sha256").update(combined).digest().subarray(0, 16);
    const masterKey = get_master_key();
    const kdf = crypto.pbkdf2Sync(masterKey, salt, 100000, 32, "sha256");
    fileKeys[fid] = {
      key: kdf.toString("base64"),
      salt: salt.toString("base64"),
      user_id: userId,
    };
    security.file_keys = fileKeys;
    write_json(SECURITY_DB, security);
  }
  return fileKeys[fid];
}

function get_file_key(fid) {
  const security = read_json(SECURITY_DB);
  return (security.file_keys || {})[fid] || null;
}

function encrypt_file_content(content, fid, userId) {
  try {
    const fileKeyInfo = generate_file_key(fid, userId);
    const key = Buffer.from(fileKeyInfo.key, "base64");
    const salt = Buffer.from(fileKeyInfo.salt, "base64");
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
    const encrypted = Buffer.concat([cipher.update(Buffer.from(content, "utf8")), cipher.final()]);
    return JSON.stringify({
      iv: iv.toString("base64"),
      ciphertext: encrypted.toString("base64"),
      salt: salt.toString("base64"),
      fid,
      user_id: userId,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Encryption error:", err);
    return null;
  }
}

function decrypt_file_content(encryptedJson, fid) {
  try {
    const data = JSON.parse(encryptedJson);
    const fileKeyInfo = get_file_key(fid);
    if (!fileKeyInfo) return null;
    const key = Buffer.from(fileKeyInfo.key, "base64");
    const iv = Buffer.from(data.iv, "base64");
    const ct = Buffer.from(data.ciphertext, "base64");
    const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
    const decrypted = Buffer.concat([decipher.update(ct), decipher.final()]);
    return decrypted.toString("utf8");
  } catch (err) {
    console.error("Decryption error:", err);
    return null;
  }
}

function save_encrypted_file(fid, content, userId) {
  const encryptedContent = encrypt_file_content(content, fid, userId);
  if (!encryptedContent) return false;
  try {
    const encryptedPath = path.join(ENCRYPTED_DIR, `${fid}.enc`);
    fs.writeFileSync(encryptedPath, encryptedContent, "utf8");
    return true;
  } catch (_) {
    return false;
  }
}

function load_encrypted_file(fid) {
  const encryptedPath = path.join(ENCRYPTED_DIR, `${fid}.enc`);
  if (!fs.existsSync(encryptedPath)) return null;
  try {
    const encryptedContent = fs.readFileSync(encryptedPath, "utf8");
    return decrypt_file_content(encryptedContent, fid);
  } catch (_) {
    return null;
  }
}

function verify_file_access(fid, userId) {
  const files = read_json(FILES_DB);
  if (!files[fid]) return false;
  const fileInfo = files[fid];
  if (is_admin(userId)) return true;
  if (Number(fileInfo.user_id) === Number(userId)) return true;
  if (fileInfo.type === "store") {
    const store = read_json(STORE_DB);
    if (Object.prototype.hasOwnProperty.call(store, fid)) return true;
  }
  return false;
}

const OBFUSCATION_PATTERNS = [
  [/exec\s*\(\s*(?:compile|bytes|bytearray)\s*\(/i, "exec+compile", 8],
  [/exec\s*\(\s*(?:base64|b64decode|codecs\.decode)/i, "exec+encoding", 9],
  [/exec\s*\(\s*["']\\x[0-9a-fA-F]/i, "exec+hex", 9],
  [/exec\s*\(\s*["']["']\.join\s*\(/i, "exec+join", 8],
  [/exec\s*\(\s*chr\s*\(/i, "exec+chr", 8],
  [/eval\s*\(\s*(?:compile|bytes)/i, "eval+compile", 8],
  [/eval\s*\(\s*(?:base64|b64decode)/i, "eval+encoding", 9],
  [/(?:marshal|pickle|shelve)\.loads?\s*\(/i, "deserialization", 9],
  [/getattr\s*\(\s*__builtins__/i, "builtins manipulation", 7],
  [/globals\s*\(\s*\)\s*\[/i, "globals access", 7],
  [/lambda\s*:\s*(?:exec|eval|__import__)/i, "lambda+exec", 8],
  [/\\x[0-9a-fA-F]{2}(?:\\x[0-9a-fA-F]{2}){10,}/i, "long hex", 6],
  [/(?:chr\s*\(\s*\d+\s*\)\s*\+\s*){5,}/i, "chr chain", 7],
  [/base64\.b64decode\s*\([^)]{100,}\)/i, "large b64", 5],
  [/zlib\.decompress\s*\(/i, "zlib", 7],
  [/codecs\.decode\s*\(/i, "codecs", 6],
  [/while\s+True\s*:\s*(?:pass|time\.sleep\s*\(\s*0\s*\))/i, "infinite loop", 5],
  [/os\.fork\s*\(/i, "fork", 9],
  [/socket\.socket.*?(?:bind|listen|connect)/i, "raw socket", 4],
  [/ctypes\.(?:cdll|windll|CDLL)/i, "ctypes", 6],
  [/subprocess\.(?:Popen|call|run)\s*\([^)]*shell\s*=\s*True/i, "shell=True", 7],
  [/os\.(?:system|popen|exec)/i, "os command", 6],
];

const PROTECTION_PATTERNS = {
  low: [
    /rm\s+-rf\s+["']?\//i,
    /dd\s+if=/i,
    /:\(\)\{\s*:\|\:\s*&\s*\};:/i,
    /chmod\s+-R\s+777\s+["']?\//i,
    /shutdown\s+-h\s+now/i,
    /reboot\s+-f/i,
  ],
  medium: [
    /rm\s+-rf\s+["']?\//i,
    /dd\s+if=/i,
    /:\(\)\{\s*:\|\:\s*&\s*\};:/i,
    /chmod\s+-R\s+777/i,
    /shutdown\s+-h\s+now/i,
    /reboot\s+-f/i,
    /killall\s+-9/i,
    /pkill\s+-9/i,
    /useradd\s+-m/i,
    /userdel\s+-r/i,
    /iptables\s+-F/i,
    /ufw\s+disable/i,
    /import\s+marshal/i,
    /import\s+zlib/i,
    /import\s+base64/i,
    /marshal\.loads\(/i,
    /zlib\.decompress\(/i,
    /base64\.b64decode\(/i,
    /eval\s*\(/i,
    /exec\s*\(/i,
    /__import__\s*\(/i,
    /subprocess\.run\s*\(/i,
  ],
  high: [
    /rm\s+-rf\s+["']?\//i,
    /dd\s+if=/i,
    /:\(\)\{\s*:\|\:\s*&\s*\};:/i,
    /chmod\s+-R\s+777/i,
    /shutdown\s+-h\s+now/i,
    /reboot\s+-f/i,
    /killall\s+-9/i,
    /pkill\s+-9/i,
    /useradd\s+-m/i,
    /userdel\s+-r/i,
    /iptables\s+-F/i,
    /ufw\s+disable/i,
    /import\s+marshal/i,
    /import\s+zlib/i,
    /import\s+base64/i,
    /marshal\.loads\(/i,
    /zlib\.decompress\(/i,
    /base64\.b64decode\(/i,
    /eval\s*\(/i,
    /exec\s*\(/i,
    /__import__\s*\(/i,
    /subprocess\.run\s*\(/i,
    /os\.system\s*\(/i,
    /os\.popen\s*\(/i,
    /pickle\.load/i,
    /__class__\.__mro__/i,
    /__subclasses__/i,
    /__globals__/i,
    /sys\._getframe/i,
    /ctypes\.CDLL/i,
    /ctypes\.cdll/i,
    /open\s*\(\s*["']\/etc\/passwd/i,
    /open\s*\(\s*["']\/etc\/shadow/i,
    /open\s*\(\s*["']\/proc\/self/i,
    /\/root/i,
    /\/\.ssh/i,
  ],
};

const SENSITIVE_FILES = {
  low: ["/etc/passwd", "/etc/shadow", "/root"],
  medium: ["/etc/passwd", "/etc/shadow", "/root", "/.ssh", "/.env", "/.bash_history"],
  high: [
    "/etc/passwd",
    "/etc/shadow",
    "/root",
    "/.ssh",
    "/.env",
    "/.bash_history",
    "/proc/self",
    "/var/log",
    "config.json",
    "credentials",
    "password",
    "token",
    "secret",
    "api_key",
  ],
};

const DANGEROUS_PATTERNS = [
  [/^import\s+os\s*$/m, "استيراد مكتبة النظام"],
  [/^import\s+subprocess\s*$/m, "استيراد subprocess"],
  [/__import__\(/m, "دالة __import__ الخطيرة"],
  [/open\([^)]*["'][wa]?\+?["']/m, "فتح الملفات للكتابة"],
  [/system\(|popen\(|call\(/m, "استدعاء أوامر النظام"],
];

const CodeAnalyzer = {
  is_obfuscated(content) {
    const warnings = [];
    let risk = 0;

    for (const [regex, name, score] of OBFUSCATION_PATTERNS) {
      const globalRegex = new RegExp(regex.source, regex.flags.includes("g") ? regex.flags : regex.flags + "g");
      const matches = content.match(globalRegex);
      if (matches && matches.length > 0) {
        warnings.push(`⚠️ ${name} (${matches.length}x) [risk:${score}]`);
        risk += score * matches.length;
      }
    }

    if (/(?:exec|eval|compile)\s*\(\s*(?:base64\.b64decode|zlib\.decompress|codecs\.decode)/i.test(content)) {
      warnings.push("🔴 exec/eval()+decoding");
      risk += 10;
    }

    const lines = content.split(/\r?\n/);
    if (lines.length > 0) {
      const avgLen = lines.reduce((acc, l) => acc + l.length, 0) / lines.length;
      if (avgLen > 200) {
        warnings.push(`⚠️ متوسط طول السطر: ${Math.round(avgLen)}`);
        risk += 3;
      }
    }

    return [risk >= 15, warnings, risk];
  },

  extract_imports(content) {
    const imports = new Set();
    const reImp = /^\s*(?:import|from)\s+([A-Za-z0-9_]+)/gm;
    let m;
    while ((m = reImp.exec(content)) !== null) {
      imports.add(m[1].split(".")[0]);
    }
    return imports;
  },

  count_complexity(content) {
    const lines = content.split(/\r?\n/);
    const functions = (content.match(/^\s*(?:async\s+)?def\s+[A-Za-z0-9_]+/gm) || []).length;
    const classes = (content.match(/^\s*class\s+[A-Za-z0-9_]+/gm) || []).length;
    const branches = (content.match(/^\s*(?:if|elif|for|while|try)\b/gm) || []).length;
    return {
      functions,
      classes,
      lines: lines.length,
      branches,
    };
  },
};

function get_current_patterns() {
  return PROTECTION_PATTERNS[PROTECTION_LEVEL] || PROTECTION_PATTERNS.high;
}

function get_current_sensitive() {
  return SENSITIVE_FILES[PROTECTION_LEVEL] || SENSITIVE_FILES.high;
}

function scan_code_security(content) {
  const dangerousPatterns = [
    /\bos\.system\s*\(/i,
    /\bos\.popen\s*\(/i,
    /\bshutil\.rmtree\s*\(\s*["']\//i,
    /\bctypes\b/i,
    /open\s*\(\s*["'].*\/etc\/passwd/i,
    /open\s*\(\s*["'].*\/root\//i,
    /rm\s+-rf\s+\//i,
    /\bsubprocess\.Popen\s*\(\s*\[\s*["']rm/i,
    /\beval\s*\(/i,
    /\bexec\s*\(/i,
    /base64\.b64decode\s*\(\s*['"].*['"]\s*\)\.decode\s*\(\s*['"]utf-8['"]\s*\)\s*;\s*exec\s*\(/i,
  ];

  for (const pat of dangerousPatterns) {
    if (pat.test(content)) {
      return [false, "⚠️ تم رفض الملف حظراً أمنياً لاحتوائه على أكواد خطيرة أو محاولات اختراق أو أكواد مشفرة غير مقبولة."];
    }
  }

  for (const pat of get_current_patterns()) {
    if (pat.test(content)) {
      return [false, `⚠️ تم رفض الملف بواسطة نظام الحماية (${PROTECTION_LEVEL}) لاحتوائه على نمط محظور.`];
    }
  }

  const [isObf, , risk] = CodeAnalyzer.is_obfuscated(content);
  if (isObf) {
    return [false, `⚠️ تم رفض الملف لاحتوائه على تشفير/تعمية عالية الخطورة (Risk: ${risk}).`];
  }

  return [true, "الكود آمن"];
}

function security_scan_content(content) {
  const hits = [];
  for (const pat of get_current_patterns()) {
    if (pat.test(content)) hits.push(`نمط محظور: ${pat.source}`);
  }
  for (const [pat, desc] of DANGEROUS_PATTERNS) {
    if (pat.test(content)) hits.push(`تحذير أمني: ${desc}`);
  }
  for (const sens of get_current_sensitive()) {
    if (content.includes(sens)) hits.push(`إشارة لملف/بيانات حساسة: ${sens}`);
  }
  const [obf, obfWarns, risk] = CodeAnalyzer.is_obfuscated(content);
  return {
    safe: hits.length === 0 && !obf,
    obfuscated: obf,
    risk,
    hits,
    obfuscation_warnings: obfWarns,
  };
}

async function scan_with_virustotal(fileContent, fileName) {
  const apiKey = process.env.VIRUSTOTAL_API_KEY || "";
  if (!apiKey) return true;
  try {
    const FormDataMod = await import("form-data");
    const FormData = FormDataMod.default;
    const form = new FormData();
    form.append("file", Buffer.from(fileContent, "utf8"), fileName);
    const res = await fetch("https://www.virustotal.com/api/v3/files", {
      method: "POST",
      headers: { "x-apikey": apiKey, ...form.getHeaders() },
      body: form,
    });
    if (res.status === 200) {
      const data = await res.json();
      const analysisId = data.data.id;
      await new Promise((r) => setTimeout(r, 20000));
      const res2 = await fetch(`https://www.virustotal.com/api/v3/analyses/${analysisId}`, {
        headers: { "x-apikey": apiKey },
      });
      if (res2.status === 200) {
        const result2 = await res2.json();
        const malicious = result2.data.attributes.stats.malicious;
        return malicious === 0;
      }
    }
    return true;
  } catch (err) {
    console.error("VirusTotal Error:", err);
    return true;
  }
}

// ==================== محرك الذكاء الاصطناعي لإصلاح الأكواد ====================
const HOME_URL = "https://ptero.pro";
const CHAT_URL = `${HOME_URL}/wp-json/mlp/v1/chat-stream`;
const DEFAULT_MODEL_ID = "ling-3.0-flash";
const FALLBACK_MODELS = [
  "deepseek-v4.1-flash:free",
  "minimax-m3.1-flash:runware",
  "glm-5.3-flash",
  "qwen3.7-flash:minirouter",
  "ling-3.0-flash:free",
];
const MAX_SOURCE_BYTES = 20 * 1024 * 1024;
const _USER_AGENT =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";

class RepairServiceError extends Error {
  constructor(message) {
    super(message);
    this.name = "RepairServiceError";
  }
}

async function fetch_real_session(retries = 2) {
  for (let attempt = 0; attempt < retries; attempt++) {
    const headers = {
      "User-Agent": _USER_AGENT,
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "ar-EG,ar;q=0.9,en-US;q=0.8,en;q=0.7",
      Connection: "keep-alive",
      "Upgrade-Insecure-Requests": "1",
    };
    try {
      const res = await fetch(HOME_URL, { headers });
      if (!res.ok) {
        if (attempt < retries - 1) {
          await new Promise((r) => setTimeout(r, 1000));
          continue;
        }
        return null;
      }

      const html = await res.text();
      const setCookieHeader = res.headers.get("set-cookie") || "";
      const rawCookies = setCookieHeader ? setCookieHeader.split(/,(?=\s*[^;=]+=[^;=]+)/) : [];
      const cookiePairs = rawCookies.map((c) => c.split(";")[0].trim()).filter(Boolean);
      const cookieHeader = cookiePairs.join("; ");

      const noncePatterns = [
        /var\s+nonce\s*=\s*["']([a-f0-9]{8,64})["']/i,
        /["']nonce["']\s*:\s*["']([a-f0-9]{8,64})["']/i,
        /data-referral-nonce=["']([a-f0-9]{8,64})["']/i,
        /x-wp-nonce["']?\s*[:=]\s*["']([a-f0-9]{8,64})["']/i,
        /wp_nonce["']?\s*[:=]\s*["']([a-f0-9]{8,64})["']/i,
        /mlp_nonce["']?\s*[:=]\s*["']([a-f0-9]{8,64})["']/i,
        /data-nonce=["']([a-f0-9]{8,64})["']/i,
      ];

      let nonce = null;
      for (const pat of noncePatterns) {
        const m = html.match(pat);
        if (m) {
          nonce = m[1];
          break;
        }
      }

      if (!nonce) {
        const scriptMatches = html.match(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi) || [];
        for (const sc of scriptMatches) {
          if (/nonce/i.test(sc)) {
            const m = sc.match(/["']([a-f0-9]{10})["']/i);
            if (m) {
              nonce = m[1];
              break;
            }
          }
        }
      }

      if (!nonce) {
        if (attempt < retries - 1) {
          await new Promise((r) => setTimeout(r, 1000));
          continue;
        }
        return null;
      }

      let guestToken = null;
      for (const pair of cookiePairs) {
        const [k, v] = pair.split("=");
        if (k && ["mlp", "guest", "token"].some((x) => k.toLowerCase().includes(x))) {
          guestToken = v;
          break;
        }
      }

      if (!guestToken) {
        const gm = html.match(/guest[_-]?token["']?\s*[:=]\s*["']([a-f0-9]+)["']/i);
        guestToken = gm ? gm[1] : crypto.randomUUID().replace(/-/g, "");
      }

      return {
        cookieHeader,
        nonce,
        guest_token: guestToken,
        conversation_id: crypto.randomUUID(),
      };
    } catch (ex) {
      logger.warn(`fetch_real_session error (attempt ${attempt + 1}): ${ex.message}`);
      if (attempt < retries - 1) {
        await new Promise((r) => setTimeout(r, 1000));
      }
    }
  }
  return null;
}

async function chat_with_model(modelId, userMessage, sessionData) {
  const payload = {
    message: userMessage,
    model: modelId,
    conversation_id: sessionData.conversation_id,
    attachments: [],
    history: [],
    lang: "ar",
    github_repo: "",
    mode: "quick",
  };

  const headers = {
    "User-Agent": _USER_AGENT,
    "Content-Type": "application/json",
    "sec-ch-ua-platform": '"Android"',
    "sec-ch-ua": '"Chromium";v="120", "Google Chrome";v="120"',
    "sec-ch-ua-mobile": "?1",
    "x-wp-nonce": sessionData.nonce,
    "x-mlp-guest-token": sessionData.guest_token,
    "x-mlp-guest-username": `user_${sessionData.conversation_id.slice(0, 6)}`,
    origin: HOME_URL,
    "sec-fetch-site": "same-origin",
    "sec-fetch-mode": "cors",
    "sec-fetch-dest": "empty",
    referer: `${HOME_URL}/`,
    "accept-language": "ar-EG,ar;q=0.9,en-US;q=0.8,en;q=0.7",
    ...(sessionData.cookieHeader ? { Cookie: sessionData.cookieHeader } : {}),
  };

  try {
    const res = await fetch(CHAT_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    if (!res.ok) return [null, null];

    const rawText = await res.text();
    let fullReply = "";
    let meta = null;

    for (const rawLine of rawText.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || !line.startsWith("data:")) continue;
      const dataStr = line.slice(5).trim();
      if (!dataStr || dataStr === "keepalive") continue;
      try {
        const parsed = JSON.parse(dataStr);
        if (typeof parsed.token === "string") {
          fullReply += parsed.token;
        } else if (parsed.done) {
          if (parsed.conversation_id) {
            sessionData.conversation_id = parsed.conversation_id;
          }
          meta = parsed;
        }
      } catch (_) {}
    }

    return [fullReply, meta];
  } catch (ex) {
    logger.warn(`chat_with_model request error (${modelId}): ${ex.message}`);
    return [null, null];
  }
}

function extract_code_from_ai_response(rawText) {
  if (!rawText) return "";
  let text = rawText.trim();
  const regex = /```(?:[a-zA-Z0-9_\-\.\+]*\n)?([\s\S]*?)(?:```|$)/g;
  const blocks = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    const clean = (match[1] || "").trim();
    if (clean) blocks.push(clean);
  }
  if (blocks.length > 0) {
    const best = blocks.reduce((a, b) => (b.length > a.length ? b : a), "");
    if (best.length >= 15) return best;
  }
  if (text.startsWith("```")) {
    text = text.replace(/^```[^\n]*\n/, "").replace(/\n```$/, "");
    return text.trim();
  }
  return text;
}

async function repair_source(source, instructions, fileName, modelId = null) {
  const byteLen = Buffer.byteLength(source, "utf8");
  if (byteLen > MAX_SOURCE_BYTES) {
    throw new RepairServiceError(
      `الملف أكبر من الحد المسموح لإرساله للخدمة (${Math.floor(MAX_SOURCE_BYTES / (1024 * 1024))} ميجابايت).`
    );
  }

  let sessionData = await fetch_real_session();
  if (!sessionData) {
    throw new RepairServiceError("تعذّر الاتصال بخدمة الذكاء الاصطناعي (فشل تهيئة الجلسة مع الخادم).");
  }

  const extLower = path.extname(fileName).toLowerCase();
  let extraRules = "";

  if (extLower === ".js") {
    extraRules =
      "\nتوجيهات لملفات JavaScript / Node.js:\n" +
      "- حافظ على بناء الجمل البرمجية الصحيحة في Node.js وتأكد من إغلاق الأقواس.\n";
  } else if (extLower === ".php") {
    extraRules =
      "\nتوجيهات لملفات PHP:\n" +
      "- حافظ على علامة البداية <?php واحرص على كتابة كود PHP سليم برمجياً وإغلاق الأقواس والفواصل المنقوطة.\n";
  } else if (extLower === ".py") {
    extraRules =
      "\nتوجيهات لملفات Python:\n" +
      "- تأكد من صحة الصياغة النحوية (Syntax) والمسافات البادئة (Indentation) بدقة.\n";
  }

  const prompt =
    "أنت مبرمج محترف متخصص في تصحيح وإصلاح وتعديل ملفات الأكواد البرمجية. " +
    "مهمتك: إصلاح الأخطاء وتنفيذ طلب المستخدم بأعلى دقة وبأقل تغييرات ممكنة.\n" +
    "شروط صارمة:\n" +
    "1. أعد محتوى الملف كاملاً وجاهزاً للتشغيل داخل كتلة كود واحدة فقط: ``` ... ```\n" +
    "2. لا تكتب أي شرح أو مقدمات أو كلام بشري قبل أو بعد الكود نهائياً.\n" +
    "3. حافظ على التوكنات والمتغيرات الأساسية ومنطق البوت الأصلي.\n" +
    "4. لا تضف أي أكواد ضارة أو برمجيات خبيثة.\n\n" +
    `اسم الملف: ${fileName}\n` +
    `طلب المستخدم: ${instructions}\n` +
    `${extraRules}\n` +
    "محتوى الملف الحالي:\n" +
    `\`\`\`text\n${source}\n\`\`\``;

  const candidates = [];
  if (modelId) candidates.push(modelId);
  if (!candidates.includes(DEFAULT_MODEL_ID)) candidates.push(DEFAULT_MODEL_ID);
  for (const fm of FALLBACK_MODELS) {
    if (!candidates.includes(fm)) candidates.push(fm);
  }

  for (const candidate of candidates) {
    try {
      logger.info(`جاري إرسال التعديل للنموذج: ${candidate}`);
      const [reply] = await chat_with_model(candidate, prompt, sessionData);
      if (!reply || !reply.trim()) {
        sessionData = (await fetch_real_session()) || sessionData;
        continue;
      }
      const extracted = extract_code_from_ai_response(reply);
      if (!extracted || extracted.trim().length < 10) {
        continue;
      }
      return extracted;
    } catch (ex) {
      logger.warn(`فشل النموذج ${candidate}: ${ex.message}`);
    }
  }

  throw new RepairServiceError(
    "تعذّر الحصول على نسخة صالحة وخالية من الأخطاء من خدمة الذكاء الاصطناعي بعد تجربة كافة النماذج."
  );
}

// ==================== معالجة الملفات والبيانات الوصفية والتوكن ====================
const _SAFE_FILENAME_RE = /^[A-Za-z0-9_.\-]+$/;
const _TOKEN_PATTERNS = [
  /(?<prefix>\bBOT_TOKEN\s*=\s*)(["'])(?:(?!\2).)*\2/i,
  /(?<prefix>\bTOKEN\s*=\s*)(["'])(?:(?!\2).)*\2/i,
  /(?<prefix>\bAPI_TOKEN\s*=\s*)(["'])(?:(?!\2).)*\2/i,
  /(?<prefix>\bBot\(\s*token\s*=\s*)(["'])(?:(?!\2).)*\2/i,
  /(?<prefix>\.run\(\s*token\s*=\s*)(["'])(?:(?!\2).)*\2/i,
];

function isSafeRunFile(name) {
  if (!name || typeof name !== "string") return false;
  const normalized = name.trim();
  if (!_SAFE_FILENAME_RE.test(normalized)) return false;
  if (normalized.includes("..") || normalized.startsWith("/") || normalized.startsWith("\\")) return false;
  return true;
}

function interpreterForFile(filePath) {
  const suffix = path.extname(String(filePath)).toLowerCase();
  if (suffix === ".js") return process.execPath || "node";
  if (suffix === ".php") return "php";
  return PYTHON_BIN;
}

function generatePixelEncodingBlock(userId, fileId, fileType) {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const timestamp =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const uniqueHash = crypto.randomBytes(8).toString("hex");
  const isJs = fileType === "javascript";
  const c = isJs ? "//" : "#";

  return (
    `\n` +
    `${c} --- START WARD FILE METADATA ---\n` +
    `${c} User ID: ${userId}\n` +
    `${c} File ID: ${fileId}\n` +
    `${c} File Type: ${fileType}\n` +
    `${c} Upload Timestamp: ${timestamp}\n` +
    `${c} Unique Hash: ${uniqueHash}\n` +
    `${c} --- END WARD FILE METADATA ---\n\n`
  );
}

async function prependMetadataToFile(filePath, metadataBlock) {
  const resolvedPath = path.resolve(String(filePath));
  const content = await fsp.readFile(resolvedPath, { encoding: "utf8" });
  await fsp.writeFile(resolvedPath, metadataBlock + content, { encoding: "utf8" });
}

async function removeMetadataFromFile(filePath) {
  const resolvedPath = path.resolve(String(filePath));
  const content = await fsp.readFile(resolvedPath, { encoding: "utf8" });

  for (const c of ["#", "//"]) {
    const startTag = `${c} --- START WARD FILE METADATA ---`;
    const endTag = `${c} --- END WARD FILE METADATA ---`;
    const startIndex = content.indexOf(startTag);
    const endIndex = content.indexOf(endTag);
    if (startIndex !== -1 && endIndex !== -1) {
      const endOfBlock = content.indexOf("\n", endIndex + endTag.length);
      if (endOfBlock !== -1) return content.slice(endOfBlock + 1);
      return content.slice(0, startIndex);
    }
  }
  return content;
}

function patchTokenInSource(content, newToken) {
  let found = false;
  let newContent = String(content);

  for (const pattern of _TOKEN_PATTERNS) {
    let matchedInThisPattern = false;
    newContent = newContent.replace(pattern, (fullMatch, ...args) => {
      if (matchedInThisPattern) return fullMatch;
      const groups = args[args.length - 1];
      const prefix = groups && typeof groups === "object" ? groups.prefix : "";
      const quoteMatch = fullMatch.slice(prefix.length).match(/^(["'])/);
      const quote = quoteMatch ? quoteMatch[1] : '"';
      found = true;
      matchedInThisPattern = true;
      return `${prefix}${quote}${newToken}${quote}`;
    });
    if (matchedInThisPattern) break;
  }

  return [newContent, found];
}

async function applyTokenToFile(filePath, newToken) {
  const resolvedPath = path.resolve(String(filePath));
  try {
    await fsp.access(resolvedPath);
  } catch (_) {
    return;
  }

  const content = await fsp.readFile(resolvedPath, { encoding: "utf8" });
  const [patchedContent, found] = patchTokenInSource(content, newToken);
  let finalContent = patchedContent;

  if (!found) {
    const isJs = path.extname(resolvedPath).toLowerCase() === ".js";
    const commentPrefix = isJs ? "//" : "#";
    const endTag = `${commentPrefix} --- END WARD FILE METADATA ---`;
    const insertion = isJs
      ? `const BOT_TOKEN = "${newToken}"; ${commentPrefix} تمت الإضافة تلقائياً من لوحة الاستضافة\n`
      : `BOT_TOKEN = "${newToken}"  ${commentPrefix} تمت الإضافة تلقائياً من لوحة الاستضافة\n`;

    const endIndex = finalContent.indexOf(endTag);
    if (endIndex !== -1) {
      const endOfBlock = finalContent.indexOf("\n", endIndex + endTag.length);
      if (endOfBlock !== -1) {
        finalContent =
          finalContent.slice(0, endOfBlock + 1) +
          insertion +
          finalContent.slice(endOfBlock + 1);
      } else {
        finalContent = `${finalContent}\n${insertion}`;
      }
    } else {
      finalContent = insertion + finalContent;
    }
  }

  await fsp.writeFile(resolvedPath, finalContent, { encoding: "utf8" });
}

// ==================== دوال قواعد البيانات للبوتات والمواقع ====================
async function addBot(userId, fileName, filePath, fileType = "python", botToken = null) {
  return dbCursor((conn) => {
    const stmt = conn.prepare(`
      INSERT INTO bots (user_id, file_name, file_path, file_type, status, bot_token)
      VALUES (?, ?, ?, ?, 'pending', ?)
    `);
    const info = stmt.run(Number(userId), fileName, filePath, fileType, botToken);
    return Number(info.lastInsertRowid);
  });
}

async function addSite(userId, fileName, filePath, siteUrl = null) {
  return dbCursor((conn) => {
    const stmt = conn.prepare(`
      INSERT INTO sites (user_id, file_name, file_path, site_url, status)
      VALUES (?, ?, ?, ?, 'pending')
    `);
    const info = stmt.run(Number(userId), fileName, filePath, siteUrl);
    return Number(info.lastInsertRowid);
  });
}

async function getConfigValue(key) {
  return dbCursor((conn) => {
    const row = conn.prepare("SELECT value FROM bot_config WHERE key = ?").get(key);
    return row ? row.value : null;
  });
}

async function setConfigValue(key, value) {
  await dbCursor((conn) => {
    conn
      .prepare(
        `INSERT INTO bot_config (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`
      )
      .run(key, value);
  });
}

async function getSiteHostUrl() {
  const envValue = process.env.SITE_HOST_PUBLIC_URL;
  if (envValue) return envValue;
  const dbValue = await getConfigValue("site_host_public_url");
  if (dbValue) return dbValue;
  return `${PUBLIC_BASE_URL}/sites`;
}

async function buildSiteUrl(destPath) {
  const hostUrl = await getSiteHostUrl();
  const resolvedDest = path.resolve(String(destPath));
  const resolvedSites = path.resolve(SITES_DIR);
  const relative = path.relative(resolvedSites, resolvedDest);

  let posixRel;
  if (!relative.startsWith("..") && !path.isAbsolute(relative)) {
    posixRel = relative.split(path.sep).join("/");
  } else {
    posixRel = path.basename(resolvedDest);
  }
  return `${hostUrl.replace(/\/+$/, "")}/${posixRel}`;
}

async function updateAllSiteUrlsToRealHosting() {
  let updated = 0;
  await dbCursor(async (conn) => {
    const rows = conn.prepare("SELECT id, file_path FROM sites").all();
    const updateStmt = conn.prepare("UPDATE sites SET site_url = ? WHERE id = ?");
    for (const row of rows) {
      const filePath = path.resolve(row.file_path);
      const newUrl = await buildSiteUrl(filePath);
      updateStmt.run(newUrl, row.id);
      updated += 1;
    }
  });
  return updated;
}

function isValidPublicUrl(url) {
  if (!url) return false;
  const urlLower = String(url).toLowerCase().trim();
  if (!(urlLower.startsWith("http://") || urlLower.startsWith("https://"))) return false;
  return true;
}

async function getUserBots(userId) {
  return dbCursor((conn) =>
    conn.prepare("SELECT * FROM bots WHERE user_id = ? ORDER BY created_at DESC").all(Number(userId))
  );
}

async function getUserSites(userId) {
  return dbCursor((conn) =>
    conn.prepare("SELECT * FROM sites WHERE user_id = ? ORDER BY created_at DESC").all(Number(userId))
  );
}

async function getPendingBots() {
  return dbCursor((conn) =>
    conn.prepare("SELECT * FROM bots WHERE status = 'pending' ORDER BY created_at ASC").all()
  );
}

async function getPendingSites() {
  return dbCursor((conn) =>
    conn.prepare("SELECT * FROM sites WHERE status = 'pending' ORDER BY created_at ASC").all()
  );
}

async function getAllBots() {
  return dbCursor((conn) =>
    conn.prepare("SELECT * FROM bots ORDER BY created_at DESC").all()
  );
}

async function getBotById(botId) {
  return dbCursor((conn) =>
    conn.prepare("SELECT * FROM bots WHERE id = ?").get(Number(botId)) || null
  );
}

async function getSiteById(siteId) {
  return dbCursor((conn) =>
    conn.prepare("SELECT * FROM sites WHERE id = ?").get(Number(siteId)) || null
  );
}

async function approveBot(botId, adminNote = "") {
  await dbCursor((conn) => {
    conn
      .prepare(
        `UPDATE bots SET status = 'approved', admin_note = ?,
         approved_at = datetime('now') WHERE id = ?`
      )
      .run(adminNote, Number(botId));
  });
}

async function rejectBot(botId, adminNote = "") {
  await dbCursor((conn) => {
    conn
      .prepare("UPDATE bots SET status = 'rejected', admin_note = ? WHERE id = ?")
      .run(adminNote, Number(botId));
  });
}

async function approveSite(siteId, adminNote = "") {
  await dbCursor((conn) => {
    conn
      .prepare(
        `UPDATE sites SET status = 'approved', admin_note = ?,
         approved_at = datetime('now') WHERE id = ?`
      )
      .run(adminNote, Number(siteId));
  });
}

async function rejectSite(siteId, adminNote = "") {
  await dbCursor((conn) => {
    conn
      .prepare("UPDATE sites SET status = 'rejected', admin_note = ? WHERE id = ?")
      .run(adminNote, Number(siteId));
  });
}

async function addFileLog(userId, fileName, action) {
  await dbCursor((conn) => {
    conn
      .prepare("INSERT INTO file_logs (user_id, file_name, action) VALUES (?, ?, ?)")
      .run(Number(userId), fileName, action);
  });
}

function get_storage() {
  return read_json(SETTINGS_DB);
}

function save_storage(data) {
  write_json(SETTINGS_DB, data);
}

function get_settings() {
  return read_json(SETTINGS_DB);
}

function save_settings(settings) {
  write_json(SETTINGS_DB, settings);
}

function is_bot_locked() {
  return Boolean(get_settings().bot_locked);
}

function init_db() {
  const defaultSettings = {
    channels: [],
    bot_name: " ",
    bot_image: null,
    file_thumb: null,
    bot_locked: false,
    auto_approve: false,
    maintenance_mode: false,
    python_upload_price: 1.0,
    storage_capacity_gb: STORAGE_CAPACITY_GB,
  };
  const currentSettings = read_json(SETTINGS_DB);
  for (const [key, val] of Object.entries(defaultSettings)) {
    if (!Object.prototype.hasOwnProperty.call(currentSettings, key)) {
      currentSettings[key] = val;
    }
  }
  write_json(SETTINGS_DB, currentSettings);

  for (const dbFile of [USERS_DB, FILES_DB, STORE_DB, MARKET_DB, SECURITY_DB]) {
    if (!fs.existsSync(dbFile)) {
      write_json(dbFile, {});
    }
  }

  Object.assign(USERS, read_json(USERS_DB));
  try {
    const sDb = db_conn();
    sDb.close();
  } catch (_) {}
  init_security();
}

initDatabases();
loadDbSync();
init_db();

function removeLegacyPages() {
  for (const legacyName of ["login.html", "admin_panel.html"]) {
    const fullPath = path.join(BASE_DIR, legacyName);
    if (fs.existsSync(fullPath)) {
      try {
        fs.unlinkSync(fullPath);
      } catch {}
    }
  }
}

removeLegacyPages();

function recordDeploymentInDb(record) {
  const hostingDb = readJsonSafe(HOSTING_DB_FILE, {
    brand: "ابن اليمن — Ibn Al-Yemen",
    deployments: []
  });
  hostingDb.deployments.unshift(record);
  hostingDb.deployments = hostingDb.deployments.slice(0, 200);
  writeJsonSafe(HOSTING_DB_FILE, hostingDb);
}

function createRememberToken(username) {
  const tokens = readJsonSafe(REMEMBER_TOKENS_FILE, {});
  const token = crypto.randomBytes(32).toString("base64url");
  tokens[token] = {
    username,
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    last_used: new Date().toISOString()
  };
  writeJsonSafe(REMEMBER_TOKENS_FILE, tokens);
  return token;
}

function validateRememberToken(token) {
  if (!token) return null;
  const tokens = readJsonSafe(REMEMBER_TOKENS_FILE, {});
  if (!Object.prototype.hasOwnProperty.call(tokens, token)) return null;

  const data = tokens[token];
  const exp = new Date(data.expires_at);
  if (Number.isNaN(exp.getTime()) || Date.now() > exp.getTime()) {
    delete tokens[token];
    writeJsonSafe(REMEMBER_TOKENS_FILE, tokens);
    return null;
  }

  data.last_used = new Date().toISOString();
  tokens[token] = data;
  writeJsonSafe(REMEMBER_TOKENS_FILE, tokens);
  return data.username;
}

function deleteAllUserTokens(username) {
  const tokens = readJsonSafe(REMEMBER_TOKENS_FILE, {});
  let changed = false;
  for (const [k, v] of Object.entries(tokens)) {
    if (v?.username === username) {
      delete tokens[k];
      changed = true;
    }
  }
  if (changed) writeJsonSafe(REMEMBER_TOKENS_FILE, tokens);
}

function registerUser(username, password, createdBy = null, createdByAdmin = false) {
  initDatabases();
  const users = readJsonSafe(USERS_FILE, {});
  if (Object.prototype.hasOwnProperty.call(users, username)) {
    return { success: false, message: "المستخدم موجود بالفعل" };
  }
  if (String(password).length < 6) {
    return { success: false, message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" };
  }

  const approvedFlag = Boolean(createdByAdmin || isAdmin(createdBy));
  users[username] = {
    password: hashPassword(password),
    created_at: new Date().toISOString(),
    last_login: null,
    theme: "blue",
    is_admin: false,
    approved: approvedFlag,
    created_by_admin: createdByAdmin,
    created_by: createdBy
  };
  writeJsonSafe(USERS_FILE, users);

  const userDir = path.join(USERS_DIR, username);
  fs.mkdirSync(path.join(userDir, "SERVERS"), { recursive: true });
  return {
    success: true,
    approved: approvedFlag,
    message: approvedFlag
      ? "تم إنشاء الحساب واعتماده بنجاح"
      : "تم إنشاء الحساب وهو بانتظار موافقة الأدمن قبل تسجيل الدخول والرفع"
  };
}

function authenticateUser(username, password) {
  initDatabases();
  const users = readJsonSafe(USERS_FILE, {});
  if (!Object.prototype.hasOwnProperty.call(users, username)) {
    return { success: false, message: "المستخدم غير موجود" };
  }
  if (users[username].password !== hashPassword(password)) {
    return { success: false, message: "كلمة المرور غير صحيحة" };
  }
  if (!users[username].is_admin && users[username].approved !== true) {
    return {
      success: false,
      pendingApproval: true,
      message: "حسابك بانتظار موافقة الأدمن (@Y_20_20) قبل السماح بتسجيل الدخول"
    };
  }
  users[username].last_login = new Date().toISOString();
  writeJsonSafe(USERS_FILE, users);
  return { success: true, message: "تم تسجيل الدخول بنجاح" };
}

function getUserServersDir(username) {
  const safeUser = sanitizeFolderName(username, "ibn");
  if (!safeUser) return null;
  const dir = resolveInside(USERS_DIR, safeUser, "SERVERS");
  if (!dir) return null;
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function ensureMeta(username, folder, suffixCode = "300") {
  const serversDir = getUserServersDir(username);
  const safeFolder = sanitizeFolderName(folder, "ibn");
  if (!serversDir || !safeFolder) return null;

  const serverPath = resolveInside(serversDir, safeFolder);
  if (!serverPath) return null;
  fs.mkdirSync(serverPath, { recursive: true });

  const metaPath = path.join(serverPath, "meta.json");
  if (!fs.existsSync(metaPath)) {
    const token = generateMixedTokenFromSeed(`${username}-${safeFolder}`, suffixCode);
    const urls = buildRenderSessionUrls(token, safeFolder, suffixCode);
    writeJsonSafe(metaPath, {
      display_name: safeFolder,
      startup_file: "",
      session_token: token,
      suffix_code: suffixCode,
      public_url: urls.appUrl,
      formatted_url: urls.sessionUrl,
      server_url: urls.serverUrl,
      subdomain_url: `https://${token}.${BASE_DOMAIN}`
    });
  }
  return metaPath;
}

function getLocalIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === "IPv4" && !net.internal) return net.address;
    }
  }
  return "127.0.0.1";
}

function isProcAlive(pid) {
  if (!pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function stopProcessTree(procKey) {
  const entry = runningProcs.get(procKey);
  if (!entry) return;
  try {
    if (entry.pid && isProcAlive(entry.pid)) {
      try {
        process.kill(-entry.pid, "SIGTERM");
      } catch {
        entry.child.kill("SIGTERM");
      }
    }
  } catch {}
  try {
    entry.logStream?.end();
  } catch {}
  runningProcs.delete(procKey);
}

function loadServersList(username) {
  const serversDir = getUserServersDir(username);
  if (!serversDir || !fs.existsSync(serversDir)) return [];

  let folders = [];
  try {
    folders = fs
      .readdirSync(serversDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
  } catch {
    folders = [];
  }

  return folders.map((folder, idx) => {
    const metaPath = ensureMeta(username, folder, idx % 2 === 0 ? "300" : "500");
    const meta = readJsonSafe(metaPath, {});
    const procKey = `${username}_${folder}`;
    const procEntry = runningProcs.get(procKey);
    const running = Boolean(procEntry && isProcAlive(procEntry.pid));

    return {
      id: idx + 1,
      title: meta.display_name || folder,
      folder,
      subtitle: `Node-${idx + 1} · ${running ? "🟢 شغال" : "🔴 واقف"}`,
      startup_file: meta.startup_file || "",
      session_token: meta.session_token || folder,
      suffix_code: meta.suffix_code || "300",
      public_url:
        meta.public_url || `${PUBLIC_BASE_URL}/live/${encodeURIComponent(folder)}/`,
      formatted_url: meta.formatted_url || "",
      server_url: meta.server_url || `${PUBLIC_BASE_URL}/srv/${encodeURIComponent(folder)}`,
      subdomain_url: meta.subdomain_url || "",
      status: running ? "running" : "stopped"
    };
  });
}

function emitServerLog(serverId, line, extra = {}) {
  const srv = db.servers.find((s) => s.id === serverId);
  if (srv) {
    if (!Array.isArray(srv.logs)) srv.logs = [];
    srv.logs.push(line);
    if (srv.logs.length > 600) {
      srv.logs = srv.logs.slice(-600);
    }
    saveDbSync();
  }
  const subs = logSubscribers.get(serverId);
  if (!subs || subs.size === 0) return;
  const payload = JSON.stringify({
    line,
    status: srv ? srv.status : undefined,
    ...extra
  });
  for (const res of subs) {
    try {
      res.write(`data: ${payload}\n\n`);
    } catch (_) {
      subs.delete(res);
    }
  }
}

function stopRunningProcess(serverId, reason = "Stopped by user") {
  const entry = runningProcesses.get(serverId);
  if (!entry) return false;
  try {
    if (entry.child && !entry.child.killed) {
      entry.child.kill("SIGTERM");
    }
  } catch (_) {}
  runningProcesses.delete(serverId);
  const srv = db.servers.find((s) => s.id === serverId);
  if (srv && srv.status !== "banned") {
    srv.status = "stopped";
    srv.ramUsed = 0;
    srv.cpuUsed = "0.0%";
  }
  emitServerLog(serverId, `[SYSTEM] Process terminated (${reason}).`);
  return true;
}

function startServerProcess(srv) {
  if (!srv) return;
  if (srv.status === "banned") {
    throw new Error("هذا الخادم محظور من الإدارة");
  }
  stopRunningProcess(srv.id, "Restarting container");

  const safeFolder = sanitizeFolderName(srv.folder || srv.name, "ehab");
  srv.folder = safeFolder;
  srv.generatedUrl = `${PUBLIC_BASE_URL}/srv/${encodeURIComponent(safeFolder)}`;
  const srvDir = path.join(WORKSPACES_DIR, safeFolder);
  fs.mkdirSync(srvDir, { recursive: true });

  for (const [relFile, content] of Object.entries(srv.files || {})) {
    const { targetPath } = resolveSafeServerFile(safeFolder, relFile);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, String(content ?? ""), "utf8");
  }

  const entryFile = srv.mainFile || "main.py";
  const { targetPath: entryFullPath } = resolveSafeServerFile(safeFolder, entryFile);
  if (!fs.existsSync(entryFullPath)) {
    fs.writeFileSync(entryFullPath, 'print("EHAB VPS Default Entrypoint")\n', "utf8");
  }

  let cmd = PYTHON_BIN;
  let args = ["-u", entryFile];
  const ext = path.extname(entryFile).toLowerCase();
  if (ext === ".js" || ext === ".mjs" || srv.runtime === "nodejs") {
    cmd = process.execPath;
    args = [entryFile];
  } else if (ext === ".php" || srv.runtime === "php") {
    cmd = "php";
    args = [entryFile];
  } else if (ext === ".sh") {
    cmd = "sh";
    args = [entryFile];
  }

  srv.status = "booting";
  srv.ramUsed = 64;
  srv.cpuUsed = "3.4%";
  saveDbSync();
  emitServerLog(srv.id, `[SYSTEM] Starting ${srv.name} (${cmd} ${args.join(" ")})...`);

  const child = spawn(cmd, args, {
    cwd: srvDir,
    env: {
      ...process.env,
      PYTHONUNBUFFERED: "1",
      APP_URL: srv.generatedUrl,
      PUBLIC_BASE_URL,
      PORT: String(3100 + Math.floor(Math.random() * 800))
    },
    stdio: ["ignore", "pipe", "pipe"]
  });

  runningProcesses.set(srv.id, { child, startedAt: Date.now() });

  setTimeout(() => {
    const current = db.servers.find((s) => s.id === srv.id);
    if (current && current.status === "booting" && runningProcesses.has(srv.id)) {
      current.status = "running";
      saveDbSync();
      emitServerLog(
        srv.id,
        `[ONLINE] ${current.name} is active (${current.generatedUrl}) ✅`
      );
    }
  }, 1200);

  child.stdout.on("data", (chunk) => {
    const lines = chunk.toString("utf8").split(/\r?\n/);
    for (const ln of lines) {
      if (ln.trim() !== "") emitServerLog(srv.id, ln);
    }
  });

  child.stderr.on("data", (chunk) => {
    const lines = chunk.toString("utf8").split(/\r?\n/);
    for (const ln of lines) {
      if (ln.trim() !== "") emitServerLog(srv.id, `[ERR] ${ln}`);
    }
  });

  child.on("error", (err) => {
    runningProcesses.delete(srv.id);
    const current = db.servers.find((s) => s.id === srv.id);
    if (current && current.status !== "banned") {
      current.status = "stopped";
      current.ramUsed = 0;
      current.cpuUsed = "0.0%";
      saveDbSync();
    }
    emitServerLog(srv.id, `[ERR] Failed to launch runtime "${cmd}": ${err.message}`);
  });

  child.on("exit", (code, signal) => {
    runningProcesses.delete(srv.id);
    const current = db.servers.find((s) => s.id === srv.id);
    if (current && current.status !== "banned") {
      current.status = "stopped";
      current.ramUsed = 0;
      current.cpuUsed = "0.0%";
      saveDbSync();
    }
    emitServerLog(
      srv.id,
      `[SYSTEM] Process exited (code=${code ?? "null"}, signal=${signal || "none"}).`
    );
  });
}

function runDependenciesInstall(serverPath, logPath) {
  return new Promise((resolve) => {
    const reqTxt = path.join(serverPath, "requirements.txt");
    const pkgJson = path.join(serverPath, "package.json");

    if (fs.existsSync(reqTxt)) {
      fs.appendFileSync(
        logPath,
        "\n[INSTALL] تثبيت مكاتب Python من requirements.txt...\n",
        "utf-8"
      );
      const pip = spawn(PYTHON_BIN, ["-m", "pip", "install", "-r", "requirements.txt"], {
        cwd: serverPath
      });
      pip.stdout?.on("data", (d) =>
        fs.appendFileSync(logPath, d.toString("utf-8"), "utf-8")
      );
      pip.stderr?.on("data", (d) =>
        fs.appendFileSync(logPath, d.toString("utf-8"), "utf-8")
      );
      pip.on("close", (code) => resolve({ ok: code === 0, code }));
      return;
    }

    if (fs.existsSync(pkgJson)) {
      fs.appendFileSync(
        logPath,
        "\n[INSTALL] تثبيت مكاتب Node.js من package.json...\n",
        "utf-8"
      );
      const npmProc = spawn(NPM_BIN, ["install", "--no-audit", "--no-fund"], {
        cwd: serverPath
      });
      npmProc.stdout?.on("data", (d) =>
        fs.appendFileSync(logPath, d.toString("utf-8"), "utf-8")
      );
      npmProc.stderr?.on("data", (d) =>
        fs.appendFileSync(logPath, d.toString("utf-8"), "utf-8")
      );
      npmProc.on("close", (code) => resolve({ ok: code === 0, code }));
      return;
    }

    fs.appendFileSync(
      logPath,
      "\n[INSTALL] لا يوجد ملف مكاتب إضافي — جاهز للتشغيل المباشر.\n",
      "utf-8"
    );
    resolve({ ok: true, code: 0 });
  });
}

function detectStartupFile(serverPath, preferred = "") {
  const cleanPref = sanitizeFilename(preferred || "");
  if (cleanPref && fs.existsSync(path.join(serverPath, cleanPref))) {
    return cleanPref;
  }
  const candidates = [
    "bot.py",
    "main.py",
    "app.py",
    "index.js",
    "server.js",
    "app.js",
    "index.php",
    "bot.php"
  ];
  for (const c of candidates) {
    if (fs.existsSync(path.join(serverPath, c))) {
      return c;
    }
  }
  return "";
}

async function startUserServerWithInstall(username, folder, serverPath, logPath) {
  const procKey = `${username}_${folder}`;
  const metaPath = ensureMeta(username, folder);
  const meta = readJsonSafe(metaPath, {});

  const suffixCode = meta.suffix_code || (Date.now() % 2 === 0 ? "300" : "500");
  const sessionToken =
    meta.session_token ||
    generateMixedTokenFromSeed(`${username}-${folder}-run`, suffixCode);
  const urls = buildRenderSessionUrls(sessionToken, folder, suffixCode);

  meta.session_token = sessionToken;
  meta.public_url = urls.appUrl;
  meta.formatted_url = urls.sessionUrl;
  meta.server_url = urls.serverUrl;
  writeJsonSafe(metaPath, meta);

  recordDeploymentInDb({
    username,
    folder,
    session_token: sessionToken,
    public_url: urls.appUrl,
    formatted_url: urls.sessionUrl,
    server_url: urls.serverUrl,
    created_at: new Date().toISOString()
  });

  stopProcessTree(procKey);

  fs.appendFileSync(
    logPath,
    `\n${"=".repeat(50)}\n[SYSTEM] بدء التشغيل والمزامنة — ${new Date().toISOString()}\n[SYSTEM] رابط التطبيق: ${urls.appUrl}\n[SYSTEM] رابط السيرفر: ${urls.serverUrl}\n${"=".repeat(50)}\n`,
    "utf-8"
  );

  const installRes = await runDependenciesInstall(serverPath, logPath);
  fs.appendFileSync(
    logPath,
    `[INSTALL] حالة تثبيت المكاتب: ${installRes.ok ? "ناجح" : "تحذير"} (code=${installRes.code})\n`,
    "utf-8"
  );

  const startupFile = detectStartupFile(serverPath, meta.startup_file);
  if (startupFile) {
    const startupPath = resolveInside(serverPath, startupFile);
    if (startupPath && fs.existsSync(startupPath)) {
      const ext = path.extname(startupFile).toLowerCase();
      let cmd = PYTHON_BIN;
      let args = ["-u", startupFile];
      if ([".js", ".mjs", ".cjs"].includes(ext)) {
        cmd = process.execPath;
        args = [startupFile];
      } else if (ext === ".php") {
        cmd = "php";
        args = [startupFile];
      } else if (ext === ".sh") {
        cmd = "sh";
        args = [startupFile];
      }

      const logStream = fs.createWriteStream(logPath, { flags: "a", encoding: "utf-8" });
      const child = spawn(cmd, args, {
        cwd: serverPath,
        detached: process.platform !== "win32",
        env: {
          ...process.env,
          PYTHONUNBUFFERED: "1",
          BOT_APP_URL: urls.appUrl,
          BOT_SERVER_URL: urls.serverUrl,
          PUBLIC_BASE_URL
        },
        stdio: ["ignore", "pipe", "pipe"]
      });
      child.stdout?.pipe(logStream, { end: false });
      child.stderr?.pipe(logStream, { end: false });
      runningProcs.set(procKey, { pid: child.pid, child, logStream });
      fs.appendFileSync(
        logPath,
        `[SYSTEM] تم تشغيل التطبيق/البوت (${startupFile}) ومزامنة الرابط — PID: ${child.pid}\n`,
        "utf-8"
      );
    }
  }

  return {
    success: true,
    message: "تم تثبيت المكاتب وتشغيل التطبيق ومزامنة البوت بنجاح",
    public_url: urls.appUrl,
    formatted_url: urls.sessionUrl,
    server_url: urls.serverUrl,
    session_token: sessionToken
  };
}

const ALLOWED_EXTENSIONS = new Set([
  ".py",
  ".js",
  ".mjs",
  ".cjs",
  ".json",
  ".txt",
  ".md",
  ".env",
  ".sh",
  ".html",
  ".htm",
  ".css",
  ".svg",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".ico",
  ".woff",
  ".woff2",
  ".ttf",
  ".zip",
  ".sqlite",
  ".db",
  ".php"
]);

const uploadMiddleware = multer({
  dest: TEMP_UPLOAD_DIR,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ext || ALLOWED_EXTENSIONS.has(ext)) return cb(null, true);
    cb(new Error(`امتداد الملف غير مسموح به: ${ext}`));
  }
});

function safeExtractZip(zipPath, destDir) {
  const zip = new AdmZip(zipPath);
  const resolvedDest = path.resolve(destDir);
  for (const entry of zip.getEntries()) {
    const targetPath = path.resolve(resolvedDest, entry.entryName);
    if (targetPath !== resolvedDest && !targetPath.startsWith(resolvedDest + path.sep)) {
      throw new Error(`محاولة اختراق مسار داخل أرشيف ZIP: ${entry.entryName}`);
    }
    if (!entry.isDirectory) {
      const ext = path.extname(entry.entryName).toLowerCase();
      if (ext === ".zip" || (ext && !ALLOWED_EXTENSIONS.has(ext))) {
        throw new Error(`ملف غير مسموح داخل الأرشيف: ${entry.entryName}`);
      }
    }
  }
  zip.extractAllTo(resolvedDest, true);
}

function findProjectByToken(tokenOrFolder) {
  if (!tokenOrFolder || !fs.existsSync(USERS_DIR)) return null;
  const users = fs
    .readdirSync(USERS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory());
  for (const u of users) {
    const serversDir = path.join(USERS_DIR, u.name, "SERVERS");
    if (!fs.existsSync(serversDir)) continue;
    const folders = fs
      .readdirSync(serversDir, { withFileTypes: true })
      .filter((d) => d.isDirectory());
    for (const f of folders) {
      const folderPath = path.join(serversDir, f.name);
      const meta = readJsonSafe(path.join(folderPath, "meta.json"), {});
      if (f.name === tokenOrFolder || meta.session_token === tokenOrFolder) {
        return { username: u.name, folder: f.name, folderPath, meta };
      }
    }
  }
  return null;
}

function extractBearerToken(req) {
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  if (req.query && typeof req.query.token === "string") {
    return req.query.token.trim();
  }
  const cookieHeader = req.headers.cookie || "";
  const match = cookieHeader.match(/(?:^|;\s*)ehab_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

function canAccessServer(user, srv) {
  if (!user || !srv) return false;
  return user.role === "admin" || srv.owner === user.username;
}

function getUserLimit(user) {
  const base = user.role === "admin" || user.plan === "pro" ? 50 : 15;
  return base + Number(user.extraSlots || 0);
}

// ==================== تهيئة Express والـ Middleware ====================
const app = express();
app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);
app.use(cors());
app.use(express.json({ limit: "25mb" }));
app.use(cookieParser());
app.use(
  session({
    name: "ibn_al_yemen.sid",
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      maxAge: 30 * 24 * 60 * 60 * 1000
    }
  })
);

let mainServiceHost = "localhost";
try {
  mainServiceHost = new URL(PUBLIC_BASE_URL).hostname.toLowerCase();
} catch (_) {}

app.use((req, res, next) => {
  if (
    req.path === "/" ||
    req.path.startsWith("/live") ||
    req.path.startsWith("/srv") ||
    req.path.startsWith("/sites") ||
    req.path.startsWith("/api") ||
    req.path === "/login" ||
    req.path === "/dashboard" ||
    req.path === "/admin" ||
    req.path === "/servers" ||
    req.path === "/add" ||
    req.path.startsWith("/server") ||
    req.path.startsWith("/files")
  ) {
    return next();
  }

  const host = String(req.headers.host || "").split(":")[0].toLowerCase();
  if (!host || host === mainServiceHost) {
    return next();
  }

  const domainLower = BASE_DOMAIN.toLowerCase();
  const suffix = `.${domainLower}`;
  if (host.endsWith(suffix) && host !== domainLower && domainLower !== "localhost") {
    const subToken = host.slice(0, -suffix.length);
    const match = findProjectByToken(subToken);
    if (match && fs.existsSync(match.folderPath)) {
      return express.static(match.folderPath, {
        index: ["index.html", "index.htm"]
      })(req, res, next);
    }
    return res
      .status(404)
      .send("<h1>404 — هذا النطاق غير مرتبط بأي مشروع</h1>");
  }
  next();
});

app.use("/sites", express.static(SITES_DIR, { index: ["index.html", "index.htm"] }));

app.use("/live/:token", (req, res, next) => {
  const rawToken = String(req.params.token || "").replace(/-(300|500)$/, "");
  const safeToken = sanitizeFolderName(rawToken, "ibn");
  const match = findProjectByToken(safeToken) || findProjectByToken(req.params.token);
  if (!match || !fs.existsSync(match.folderPath)) {
    return res.status(404).send("<h1>404 — الرابط الحي غير موجود</h1>");
  }

  const indexHtmlPath = path.join(match.folderPath, "index.html");
  if (!fs.existsSync(indexHtmlPath)) {
    const files = fs
      .readdirSync(match.folderPath)
      .filter((f) => !["meta.json", "server.log"].includes(f));
    const items = files
      .map((f) => `<li><a href="./${encodeURIComponent(f)}">${f}</a></li>`)
      .join("");
    return res.send(
      `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>${match.meta.display_name || match.folder} — ابن اليمن</title></head><body style="font-family:sans-serif;background:#090d16;color:#f8fafc;padding:2rem"><h2>استضافة ابن اليمن — ${match.meta.display_name || match.folder}</h2><p>الرابط الأساسي: ${match.meta.public_url || PUBLIC_BASE_URL}</p><ul>${items}</ul></body></html>`
    );
  }

  return express.static(match.folderPath, {
    index: ["index.html", "index.htm"]
  })(req, res, next);
});

app.use(async (req, _res, next) => {
  if (!req.session?.username) {
    const token = req.cookies?.remember_token;
    if (token) {
      const username = validateRememberToken(token);
      if (username) {
        const allowed = await isUserApprovedForUploadOrLogin(username);
        if (allowed) {
          req.session.username = username;
          req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;
        }
      }
    }
  }

  const bearerToken = extractBearerToken(req);
  const bearerSession = verifySessionToken(bearerToken);
  if (bearerSession && db.users?.[bearerSession.username]) {
    const u = db.users[bearerSession.username];
    const approved = u.role === "admin" || u.approved === true;
    if (!u.banned && approved) {
      req.user = u;
      req.token = bearerToken;
      if (!req.session?.username) {
        req.session.username = u.username;
      }
    }
  } else if (req.session?.username && db.users?.[req.session.username]) {
    const u = db.users[req.session.username];
    const approved = u.role === "admin" || u.approved === true;
    if (!u.banned && approved) {
      req.user = u;
    }
  }
  next();
});

async function requireAuth(req, res, next) {
  const uName = req.user?.username || req.session?.username;
  if (!uName && !req.user) {
    return res.status(401).json({
      success: false,
      message: "غير مصرح",
      error: "يرجى تسجيل الدخول والحصول على موافقة الأدمن أولاً"
    });
  }
  const approved = await isUserApprovedForUploadOrLogin(uName || req.user?.username);
  if (!approved) {
    return res.status(403).json({
      success: false,
      pendingApproval: true,
      message: "حسابك بانتظار موافقة الأدمن (@Y_20_20)",
      error: "غير مصرح قبل موافقة الأدمن"
    });
  }
  next();
}

function requireAdmin(req, res, next) {
  const uName = req.user?.username || req.session?.username;
  const adminFlag = req.user?.role === "admin" || isAdmin(uName);
  if (!uName || !adminFlag) {
    return res.status(403).json({
      success: false,
      message: "غير مصرح",
      error: "صلاحيات الأدمن مطلوبة"
    });
  }
  next();
}

function sendUnifiedIndex(res) {
  const unifiedHtml = path.join(BASE_DIR, "index.html");
  if (fs.existsSync(unifiedHtml)) {
    return res.sendFile(unifiedHtml);
  }
  return res.type("application/json").json({
    success: true,
    platform: "ابن اليمن — Ibn Al-Yemen & EHAB VPS Unified Service",
    bot: `@${BOT_USERNAME} (${BOT_ID})`,
    admin: `@${ADMIN_USERNAME_HANDLE} (${ADMIN_ID})`,
    storageCapacityGB: STORAGE_CAPACITY_GB,
    status: "online",
    publicUrl: PUBLIC_BASE_URL
  });
}

app.get("/", (_req, res) => sendUnifiedIndex(res));
app.get("/login", (_req, res) => sendUnifiedIndex(res));
app.get("/dashboard", (_req, res) => sendUnifiedIndex(res));
app.get("/admin", (_req, res) => sendUnifiedIndex(res));

app.use(express.static(PUBLIC_DIR));

// ==================== الصحة والمصادقة والموافقة من الأدمن ====================
app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    status: "ok",
    botId: BOT_ID,
    botUsername: BOT_USERNAME,
    adminId: ADMIN_ID,
    adminHandle: ADMIN_USERNAME_HANDLE,
    storageCapacityGB: STORAGE_CAPACITY_GB,
    publicUrl: PUBLIC_BASE_URL,
    uptimeSeconds: Math.floor(process.uptime()),
    serversCount: db.servers.length,
    runningProcesses: runningProcesses.size,
    activeChildProcesses: runningProcs.size
  });
});

app.post("/api/register", async (req, res) => {
  const body = req.body || {};
  if (body.email !== undefined) {
    const username = String(body.username || "").trim();
    const email = String(body.email || "").trim();
    const password = String(body.password || "");

    if (!/^[A-Za-z0-9_.]{3,24}$/.test(username)) {
      return res.status(400).json({
        success: false,
        error: "اسم المستخدم يجب أن يكون بين 3 و 24 حرفاً أو رقماً"
      });
    }
    if (!email.includes("@") || !email.includes(".")) {
      return res
        .status(400)
        .json({ success: false, error: "البريد الإلكتروني غير صالح" });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: "كلمة المرور يجب أن تكون 6 أحرف على الأقل"
      });
    }
    if (
      Object.keys(db.users).some(
        (k) => k.toLowerCase() === username.toLowerCase()
      )
    ) {
      return res
        .status(409)
        .json({ success: false, error: "اسم المستخدم مسجل مسبقاً" });
    }

    db.users[username] = {
      username,
      email,
      passwordHash: hashPassword(password, null),
      role: "user",
      plan: "free",
      approved: false,
      banned: false,
      balance: 2.0,
      extraSlots: 0,
      extraBackups: 5,
      claimsCount: 0,
      proExpires: null,
      createdAt: new Date().toISOString(),
      aiProviders: { OpenAI: false, Gemini: true, Claude: false, DeepSeek: false },
      githubConnected: false
    };
    saveDbSync();
    registerUser(username, password, "self-register", false);

    try {
      await bot.sendMessage(
        ADMIN_ID,
        `🔔 <b>طلب تسجيل حساب جديد في الموقع/اللوحة:</b>\n\n👤 اسم المستخدم: <code>${escapeHtml(username)}</code>\n📧 البريد: <code>${escapeHtml(email)}</code>\n⏳ الحالة: بانتظار موافقة الأدمن قبل تسجيل الدخول والرفع.`,
        {
          parse_mode: "HTML",
          reply_markup: {
            inline_keyboard: [
              [
                { text: "✅ موافقة على الحساب", callback_data: `web_approve_${username}` },
                { text: "❌ رفض الحساب", callback_data: `web_reject_${username}` },
              ],
            ],
          },
        }
      );
    } catch (_) {}

    return res.status(201).json({
      success: true,
      approved: false,
      pendingApproval: true,
      message: "تم إرسال طلب التسجيل بنجاح وهو بانتظار موافقة الأدمن (@Y_20_20) قبل تسجيل الدخول والرفع",
      username,
      email,
      role: "user",
      is_admin: false,
      plan: "free",
      balance: 2.0
    });
  }

  return requireAdmin(req, res, () => {
    const username = String(body.username || "").trim();
    const password = String(body.password || "").trim();
    if (!username || !password) {
      return res.json({
        success: false,
        message: "اسم المستخدم وكلمة المرور مطلوبان"
      });
    }
    return res.json(registerUser(username, password, req.session.username, true));
  });
});

app.post("/api/login", async (req, res) => {
  const username = String((req.body && req.body.username) || "").trim();
  const password = String((req.body && req.body.password) || "");
  const rememberMe = Boolean(req.body && req.body.remember_me);
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      error: "اسم المستخدم وكلمة المرور مطلوبان",
      message: "اسم المستخدم وكلمة المرور مطلوبان"
    });
  }

  const dbUser = Object.values(db.users).find(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );
  if (dbUser) {
    if (!verifyPassword(password, dbUser.passwordHash)) {
      return res.status(401).json({
        success: false,
        error: "اسم المستخدم أو كلمة المرور غير صحيحة",
        message: "كلمة المرور غير صحيحة"
      });
    }
    if (dbUser.banned) {
      return res.status(403).json({
        success: false,
        error: "هذا الحساب محظور من الإدارة",
        message: "هذا الحساب محظور من الإدارة"
      });
    }
    if (dbUser.role !== "admin" && dbUser.approved !== true) {
      return res.status(403).json({
        success: false,
        pendingApproval: true,
        error: "لا يمكن تسجيل الدخول إلا بعد موافقة الأدمن (@Y_20_20)",
        message: "حسابك بانتظار موافقة الأدمن قبل تسجيل الدخول"
      });
    }
    const token = createSessionToken(dbUser);
    req.session.username = dbUser.username;
    req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;
    if (rememberMe) {
      const rToken = createRememberToken(dbUser.username);
      res.cookie("remember_token", rToken, {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: "lax",
        secure: isHttps
      });
    }
    res.cookie("ehab_token", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000
    });
    return res.json({
      success: true,
      message: "تم تسجيل الدخول بنجاح",
      token,
      username: dbUser.username,
      email: dbUser.email,
      role: dbUser.role,
      is_admin: dbUser.role === "admin",
      plan: dbUser.plan,
      balance: Number(dbUser.balance || 0)
    });
  }

  const result = authenticateUser(username, password);
  if (!result.success) {
    return res.status(result.pendingApproval ? 403 : 200).json({
      success: false,
      pendingApproval: Boolean(result.pendingApproval),
      message: result.message,
      error: result.message
    });
  }

  req.session.username = username;
  req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;

  if (rememberMe) {
    const token = createRememberToken(username);
    res.cookie("remember_token", token, {
      maxAge: 30 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps
    });
  }

  return res.json({
    success: true,
    message: result.message,
    username,
    is_admin: isAdmin(username)
  });
});

app.post("/api/logout", (req, res) => {
  const username = req.session?.username || req.user?.username;
  if (username) {
    for (const key of Array.from(runningProcs.keys())) {
      if (key.startsWith(`${username}_`)) stopProcessTree(key);
    }
    deleteAllUserTokens(username);
  }
  if (req.token) activeSessions.delete(req.token);
  req.session?.destroy(() => {});
  res.clearCookie("remember_token");
  res.clearCookie("ehab_token");
  return res.json({ success: true, message: "تم تسجيل الخروج" });
});

app.get("/api/current_user", (req, res) => {
  const username = req.session?.username || req.user?.username;
  if (!username) return res.json({ success: false, authenticated: false });
  const u = req.user || db.users?.[username];
  return res.json({
    success: true,
    authenticated: true,
    username,
    email: u?.email,
    role: u?.role || (isAdmin(username) ? "admin" : "user"),
    is_admin: Boolean(u?.role === "admin" || isAdmin(username)),
    plan: u?.plan || "free",
    balance: Number(u?.balance || 0),
    has_remember_token: Boolean(req.cookies?.remember_token)
  });
});

// ==================== مسارات ابن اليمن ====================
app.get("/servers", requireAuth, (req, res) => {
  const uName = req.session?.username || req.user?.username;
  return res.json({ success: true, servers: loadServersList(uName) });
});

app.post("/add", requireAuth, async (req, res) => {
  const uName = req.session?.username || req.user?.username;
  const name = String(req.body?.name || "").trim();
  const folder = sanitizeFolderName(name, "ibn");
  if (!folder) {
    return res.status(400).json({ success: false, message: "اسم السيرفر غير صالح" });
  }

  const serversDir = getUserServersDir(uName);
  const target = resolveInside(serversDir, folder);
  if (!target) {
    return res.status(400).json({ success: false, message: "مسار غير صالح" });
  }
  if (fs.existsSync(target)) {
    return res.status(409).json({ success: false, message: "السيرفر موجود بالفعل" });
  }

  const suffixCode =
    String(req.body?.suffix || "").trim() || (Date.now() % 2 === 0 ? "300" : "500");
  fs.mkdirSync(target, { recursive: true });
  const metaPath = ensureMeta(uName, folder, suffixCode);
  const meta = readJsonSafe(metaPath, {});
  const logPath = path.join(target, "server.log");

  fs.writeFileSync(
    logPath,
    `[SYSTEM] استضافة ابن اليمن — Ibn Al-Yemen (سعة 100,000 GB)\n[SYSTEM] تم إنشاء السيرفر: ${name}\n[SYSTEM] رابط التطبيق: ${meta.public_url}\n`,
    "utf-8"
  );

  if (req.body?.autoStart !== false) {
    await startUserServerWithInstall(uName, folder, target, logPath);
  }

  return res.json({
    success: true,
    server: readJsonSafe(metaPath, meta),
    servers: loadServersList(uName)
  });
});

app.get("/server/stats/:folder", requireAuth, async (req, res) => {
  const uName = req.session?.username || req.user?.username;
  const folder = sanitizeFolderName(req.params.folder, "ibn");
  const serversDir = getUserServersDir(uName);
  const serverPath = resolveInside(serversDir, folder);
  if (!serverPath) {
    return res.status(403).json({ success: false, message: "مسار غير صالح" });
  }

  const procKey = `${uName}_${folder}`;
  const procEntry = runningProcs.get(procKey);
  let running = false;
  let cpu = "0%";
  let mem = "0 MB";

  if (procEntry && isProcAlive(procEntry.pid)) {
    running = true;
    try {
      const stats = await pidusage(procEntry.pid);
      cpu = `${Number(stats.cpu || 0).toFixed(1)}%`;
      mem = `${((stats.memory || 0) / 1024 / 1024).toFixed(2)} MB`;
    } catch {}
  }

  const logPath = path.join(serverPath, "server.log");
  let logs = "";
  if (fs.existsSync(logPath)) {
    try {
      logs = fs.readFileSync(logPath, "utf-8");
      if (logs.length > 50000) {
        logs = logs.slice(-50000) + "\n[SYSTEM] تم اقتطاع السجل...\n";
      }
    } catch {
      logs = "[خطأ في قراءة السجل]";
    }
  }

  return res.json({
    status: running ? "🟢 شغال" : "🔴 واقف",
    cpu,
    mem,
    capacityGB: STORAGE_CAPACITY_GB,
    logs,
    ip: getLocalIp()
  });
});

app.post("/server/action/:folder/:act", requireAuth, async (req, res) => {
  const uName = req.session?.username || req.user?.username;
  const folder = sanitizeFolderName(req.params.folder, "ibn");
  const act = String(req.params.act || "");
  const serversDir = getUserServersDir(uName);
  const serverPath = resolveInside(serversDir, folder);

  if (!serverPath || !fs.existsSync(serverPath)) {
    return res.status(404).json({ success: false, message: "السيرفر غير موجود" });
  }

  const logPath = path.join(serverPath, "server.log");
  const procKey = `${uName}_${folder}`;

  if (act === "stop") {
    stopProcessTree(procKey);
    fs.appendFileSync(
      logPath,
      `\n[SYSTEM] تم إيقاف السيرفر — ${new Date().toISOString()}\n`,
      "utf-8"
    );
    return res.json({ success: true, message: "تم إيقاف السيرفر" });
  }
  if (act === "start" || act === "restart" || act === "sync") {
    const result = await startUserServerWithInstall(uName, folder, serverPath, logPath);
    return res.json(result);
  }
  return res.json({ success: false, message: "إجراء غير معروف" });
});

app.get("/files/list/:folder", requireAuth, (req, res) => {
  const uName = req.session?.username || req.user?.username;
  const folder = sanitizeFolderName(req.params.folder, "ibn");
  const serversDir = getUserServersDir(uName);
  const serverPath = resolveInside(serversDir, folder);
  if (!serverPath || !fs.existsSync(serverPath)) return res.json([]);

  const files = [];
  for (const name of fs.readdirSync(serverPath)) {
    if (name === "meta.json" || name === "server.log") continue;
    const full = path.join(serverPath, name);
    const stat = fs.statSync(full);
    if (!stat.isFile()) continue;

    let sizeStr = `${stat.size} B`;
    if (stat.size >= 1024 * 1024) {
      sizeStr = `${(stat.size / 1024 / 1024).toFixed(2)} MB`;
    } else if (stat.size >= 1024) {
      sizeStr = `${(stat.size / 1024).toFixed(2)} KB`;
    }

    const ext = path.extname(name).toLowerCase().replace(".", "");
    let icon = "📄";
    if (ext === "py") icon = "🐍";
    else if (ext === "php") icon = "🐘";
    else if (["txt", "md"].includes(ext)) icon = "📝";
    else if (ext === "json") icon = "🔧";
    else if (["html", "htm", "css", "js"].includes(ext)) icon = "🌐";
    else if (ext === "zip") icon = "📦";

    files.push({ name, size: sizeStr, icon });
  }

  files.sort((a, b) => a.name.localeCompare(b.name));
  return res.json(files);
});

app.post(
  "/files/upload/:folder",
  requireAuth,
  uploadMiddleware.array("files[]", 100),
  async (req, res) => {
    const uName = req.session?.username || req.user?.username;
    const folder = sanitizeFolderName(req.params.folder, "ibn");
    const serversDir = getUserServersDir(uName);
    const targetDir = resolveInside(serversDir, folder);
    if (!targetDir) {
      return res.status(403).json({ success: false, message: "مسار غير صالح" });
    }
    fs.mkdirSync(targetDir, { recursive: true });

    const logPath = path.join(targetDir, "server.log");
    const results = [];

    try {
      for (const file of req.files || []) {
        const safeName = sanitizeFilename(file.originalname);
        if (!safeName) {
          fs.unlinkSync(file.path);
          continue;
        }

        if (path.extname(safeName).toLowerCase() === ".zip") {
          safeExtractZip(file.path, targetDir);
          fs.unlinkSync(file.path);
          fs.appendFileSync(
            logPath,
            `\n[UPLOAD] تم فك ضغط الأرشيف: ${safeName}\n`,
            "utf-8"
          );
          results.push({ name: safeName, size: "ZIP Extracted" });
        } else {
          const destFile = path.join(targetDir, safeName);
          const rawCode = fs.readFileSync(file.path, "utf8");
          const [isSafe] = scan_code_security(rawCode);
          if (!isSafe && [".py", ".js", ".php", ".sh"].includes(path.extname(safeName).toLowerCase())) {
            fs.unlinkSync(file.path);
            throw new Error(`تم حظر الملف ${safeName} لأسباب أمنية`);
          }
          fs.renameSync(file.path, destFile);
          const kb = (fs.statSync(destFile).size / 1024).toFixed(2);
          fs.appendFileSync(
            logPath,
            `\n[UPLOAD] تم رفع الملف: ${safeName}\n`,
            "utf-8"
          );
          results.push({ name: safeName, size: `${kb} KB` });
        }
      }

      const uploadCount = readJsonSafe(HOSTING_DB_FILE, { deployments: [] })
        .deployments.length;
      const suffixCode = uploadCount % 2 === 0 ? "300" : "500";
      const sessionToken = generateMixedTokenFromSeed(
        `${uName}-${folder}-upload`,
        suffixCode
      );
      const urls = buildRenderSessionUrls(sessionToken, folder, suffixCode);

      const metaPath = ensureMeta(uName, folder, suffixCode);
      const meta = readJsonSafe(metaPath, {});
      meta.session_token = sessionToken;
      meta.suffix_code = suffixCode;
      meta.public_url = urls.appUrl;
      meta.formatted_url = urls.sessionUrl;
      meta.server_url = urls.serverUrl;
      writeJsonSafe(metaPath, meta);

      recordDeploymentInDb({
        username: uName,
        folder,
        session_token: sessionToken,
        public_url: urls.appUrl,
        formatted_url: urls.sessionUrl,
        server_url: urls.serverUrl,
        created_at: new Date().toISOString()
      });

      let launchInfo = null;
      if (req.body?.autoRun !== "false") {
        launchInfo = await startUserServerWithInstall(
          uName,
          folder,
          targetDir,
          logPath
        );
      }

      return res.json({
        success: true,
        message: `تم رفع ${results.length} ملف وربط التطبيق وتشغيل البوت تلقائياً`,
        uploaded_files: results,
        session_token: sessionToken,
        public_url: urls.appUrl,
        formatted_url: urls.sessionUrl,
        server_url: urls.serverUrl,
        bot_synced: Boolean(launchInfo?.success)
      });
    } catch (err) {
      for (const file of req.files || []) {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      }
      return res.status(400).json({ success: false, message: err.message });
    }
  }
);

app.post("/files/install/:folder", requireAuth, async (req, res) => {
  const uName = req.session?.username || req.user?.username;
  const folder = sanitizeFolderName(req.params.folder, "ibn");
  const serversDir = getUserServersDir(uName);
  const serverPath = resolveInside(serversDir, folder);
  if (!serverPath) return res.status(403).json({ success: false });

  const logPath = path.join(serverPath, "server.log");
  const result = await runDependenciesInstall(serverPath, logPath);
  return res.json({
    success: result.ok,
    message: result.ok
      ? "تم تثبيت المكاتب بنجاح"
      : "حدث خطأ أثناء تثبيت بعض المكاتب"
  });
});

// ==================== مسار مزامنة البوتات والتطبيقات ====================
app.post("/api/bots/sync", requireAuth, async (req, res) => {
  const uName = req.user?.username || req.session?.username;
  const currentUser = req.user || {
    username: uName,
    role: isAdmin(uName) ? "admin" : "user"
  };

  const syncedApps = [];
  const targetServers =
    currentUser.role === "admin"
      ? db.servers
      : db.servers.filter((s) => s.owner === currentUser.username);

  for (const srv of targetServers) {
    srv.generatedUrl = `${PUBLIC_BASE_URL}/srv/${encodeURIComponent(srv.folder)}`;
    startServerProcess(srv);
    syncedApps.push({
      id: srv.id,
      name: srv.name,
      folder: srv.folder,
      url: srv.generatedUrl,
      status: "running"
    });
  }

  const userServers = loadServersList(currentUser.username);
  for (const uSrv of userServers) {
    const serversDir = getUserServersDir(currentUser.username);
    const serverPath = resolveInside(serversDir, uSrv.folder);
    if (serverPath && fs.existsSync(serverPath)) {
      const logPath = path.join(serverPath, "server.log");
      const started = await startUserServerWithInstall(
        currentUser.username,
        uSrv.folder,
        serverPath,
        logPath
      );
      syncedApps.push({
        folder: uSrv.folder,
        url: started.public_url,
        serverUrl: started.server_url,
        status: "running"
      });
    }
  }

  saveDbSync();
  return res.json({
    success: true,
    baseUrl: PUBLIC_BASE_URL,
    syncedCount: syncedApps.length,
    apps: syncedApps
  });
});

// ==================== مسارات السيرفرات والملفات والكونسول ====================
app.get("/api/servers", requireAuth, (req, res) => {
  const currentUser = req.user || {
    username: req.session.username,
    role: isAdmin(req.session.username) ? "admin" : "user"
  };
  const list =
    currentUser.role === "admin"
      ? db.servers
      : db.servers.filter((s) => s.owner === currentUser.username);
  res.json({ success: true, servers: list });
});

app.post("/api/servers", requireAuth, (req, res) => {
  const uName = req.user?.username || req.session?.username;
  const u = req.user ||
    db.users[uName] || {
      username: uName,
      role: isAdmin(uName) ? "admin" : "user",
      plan: "free",
      extraSlots: 0
    };
  const userServers = db.servers.filter((s) => s.owner === u.username);
  const limit = getUserLimit(u);
  if (u.role !== "admin" && userServers.length >= limit) {
    return res.status(400).json({
      success: false,
      error: `تم بلوغ الحد الأقصى للخوادم (${limit})`
    });
  }

  const body = req.body || {};
  const runtime = String(body.runtime || "python").toLowerCase();
  const defaultMain =
    runtime === "nodejs"
      ? "index.js"
      : runtime === "php"
        ? "index.php"
        : "main.py";
  const mainFile =
    String(body.mainFile || body.startup_file || defaultMain).trim() || defaultMain;
  const name = String(body.name || `${runtime}-server`).trim();
  const folder = sanitizeFolderName(body.folder || name, "ehab");
  const id = `srv-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const generatedUrl = `${PUBLIC_BASE_URL}/srv/${encodeURIComponent(folder)}`;

  const starterCode =
    typeof body.code === "string" && body.code.length > 0
      ? body.code
      : runtime === "nodejs"
        ? `console.log("EHAB VPS Node.js Server ${name} Started!");\nsetInterval(() => console.log("[ALIVE] ${name}"), 30000);\n`
        : runtime === "php"
          ? `<?php\necho "EHAB VPS PHP Server ${name} Started!\\n";\n`
          : `import time\nprint("EHAB VPS Python Server ${name} Started!", flush=True)\ntime.sleep(3)\nprint("[DONE] Initial check completed ✅", flush=True)\n`;

  const srv = {
    id,
    folder,
    name,
    owner: u.username,
    runtime,
    desc: String(body.desc || `${runtime} server`).trim(),
    status: "stopped",
    bootSeconds: 4,
    mainFile,
    node: "eu-frankfurt-01.ehabvps.net",
    sshUser: folder,
    ramUsed: 0,
    ramLimit: u.plan === "pro" ? 4096 : 2048,
    diskUsed: 100,
    diskLimit: STORAGE_CAPACITY_MB,
    cpuUsed: "0.0%",
    cpuLimit: u.plan === "pro" ? "80%" : "50%",
    latencyMs: "18ms",
    netIn: "0.0 MB",
    netOut: "0.0 MB",
    domain: `${folder}.ehabvps.app`,
    generatedUrl,
    files: {
      [mainFile]: starterCode
    },
    logs: [
      `[SYSTEM] Created server "${name}" in workspace "${folder}" (100,000 GB)`,
      `[HOST] Endpoint URL: ${generatedUrl}`
    ],
    backups: []
  };

  db.servers.push(srv);
  saveDbSync();

  try {
    const { targetPath } = resolveSafeServerFile(folder, mainFile);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, starterCode, "utf8");
    if (body.autoStart !== false) {
      startServerProcess(srv);
    }
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }

  return res.status(201).json({ success: true, server: srv });
});

app.post("/api/servers/:id/control", requireAuth, (req, res) => {
  const srv = db.servers.find((s) => s.id === req.params.id);
  if (!srv) {
    return res.status(404).json({ success: false, error: "الخادم غير موجود" });
  }
  const currentUser = req.user || {
    username: req.session.username,
    role: isAdmin(req.session.username) ? "admin" : "user"
  };
  if (!canAccessServer(currentUser, srv)) {
    return res
      .status(403)
      .json({ success: false, error: "غير مصرح لك بالتحكم بهذا الخادم" });
  }

  const action = String((req.body && req.body.action) || "").toLowerCase();
  try {
    if (action === "start" || action === "restart") {
      startServerProcess(srv);
    } else if (action === "stop") {
      stopRunningProcess(srv.id, "Stopped via panel");
      saveDbSync();
    } else if (action === "ban") {
      if (currentUser.role !== "admin") {
        return res
          .status(403)
          .json({ success: false, error: "حظر الخوادم متاح للأدمن فقط" });
      }
      stopRunningProcess(srv.id, "Banned by admin");
      srv.status = "banned";
      saveDbSync();
      emitServerLog(srv.id, "[ADMIN] Server banned.");
    } else if (action === "unban") {
      if (currentUser.role !== "admin") {
        return res
          .status(403)
          .json({ success: false, error: "فك الحظر متاح للأدمن فقط" });
      }
      srv.status = "stopped";
      saveDbSync();
      emitServerLog(srv.id, "[ADMIN] Server unbanned.");
    } else {
      return res.status(400).json({ success: false, error: "إجراء غير معروف" });
    }
    return res.json({ success: true, status: srv.status, server: srv });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

app.delete("/api/servers/:id", requireAuth, async (req, res) => {
  const idx = db.servers.findIndex((s) => s.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, error: "الخادم غير موجود" });
  }
  const srv = db.servers[idx];
  const currentUser = req.user || {
    username: req.session.username,
    role: isAdmin(req.session.username) ? "admin" : "user"
  };
  if (!canAccessServer(currentUser, srv)) {
    return res
      .status(403)
      .json({ success: false, error: "غير مصرح لك بحذف هذا الخادم" });
  }

  stopRunningProcess(srv.id, "Server deleted");
  db.servers.splice(idx, 1);
  saveDbSync();

  try {
    const safeFolder = sanitizeFolderName(srv.folder || srv.name, "ehab");
    const srvDir = path.resolve(WORKSPACES_DIR, safeFolder);
    if (srvDir.startsWith(WORKSPACES_DIR + path.sep)) {
      await fsp.rm(srvDir, { recursive: true, force: true });
    }
  } catch (_) {}

  return res.json({ success: true });
});

app.get("/api/servers/:id/logs/stream", requireAuth, (req, res) => {
  const srv = db.servers.find((s) => s.id === req.params.id);
  if (!srv) return res.status(404).end();
  const currentUser = req.user || {
    username: req.session.username,
    role: isAdmin(req.session.username) ? "admin" : "user"
  };
  if (!canAccessServer(currentUser, srv)) return res.status(403).end();

  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive"
  });

  if (!logSubscribers.has(srv.id)) {
    logSubscribers.set(srv.id, new Set());
  }
  logSubscribers.get(srv.id).add(res);

  res.write(
    `data: ${JSON.stringify({ line: "[STREAM] Connected to live console.", status: srv.status })}\n\n`
  );

  const keepAlive = setInterval(() => {
    try {
      res.write(": keepalive\n\n");
    } catch (_) {}
  }, 20000);

  req.on("close", () => {
    clearInterval(keepAlive);
    const set = logSubscribers.get(srv.id);
    if (set) set.delete(res);
  });
});

app.post("/api/servers/:id/files", requireAuth, async (req, res) => {
  const srv = db.servers.find((s) => s.id === req.params.id);
  if (!srv) {
    return res.status(404).json({ success: false, error: "الخادم غير موجود" });
  }
  const currentUser = req.user || {
    username: req.session.username,
    role: isAdmin(req.session.username) ? "admin" : "user"
  };
  if (!canAccessServer(currentUser, srv)) {
    return res
      .status(403)
      .json({ success: false, error: "غير مصرح لك بتعديل ملفات هذا الخادم" });
  }

  const filePath = String(
    (req.body && (req.body.path || req.body.filePath)) || ""
  ).trim();
  const content = String((req.body && req.body.content) ?? "");
  try {
    const { targetPath, normalizedRel } = resolveSafeServerFile(
      srv.folder,
      filePath
    );
    await fsp.mkdir(path.dirname(targetPath), { recursive: true });
    await fsp.writeFile(targetPath, content, "utf8");

    srv.files = srv.files || {};
    srv.files[normalizedRel] = content;
    if (req.body && (req.body.setAsMain || req.body.startup_file)) {
      srv.mainFile = String(req.body.startup_file || normalizedRel);
    }
    saveDbSync();
    if (req.body?.autoRestart !== false) {
      startServerProcess(srv);
    }
    return res.json({ success: true, path: normalizedRel, mainFile: srv.mainFile });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

app.post("/api/servers/:id/files/delete", requireAuth, async (req, res) => {
  const srv = db.servers.find((s) => s.id === req.params.id);
  if (!srv) {
    return res.status(404).json({ success: false, error: "الخادم غير موجود" });
  }
  const currentUser = req.user || {
    username: req.session.username,
    role: isAdmin(req.session.username) ? "admin" : "user"
  };
  if (!canAccessServer(currentUser, srv)) {
    return res
      .status(403)
      .json({ success: false, error: "غير مصرح لك بحذف ملفات هذا الخادم" });
  }

  const filePath = String((req.body && req.body.path) || "").trim();
  try {
    const { targetPath, normalizedRel } = resolveSafeServerFile(
      srv.folder,
      filePath
    );
    await fsp.rm(targetPath, { force: true });
    if (srv.files && srv.files[normalizedRel] !== undefined) {
      delete srv.files[normalizedRel];
    }
    saveDbSync();
    return res.json({ success: true, path: normalizedRel });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

app.post("/api/servers/:id/command", requireAuth, (req, res) => {
  const srv = db.servers.find((s) => s.id === req.params.id);
  if (!srv) {
    return res.status(404).json({ success: false, error: "الخادم غير موجود" });
  }
  const currentUser = req.user || {
    username: req.session.username,
    role: isAdmin(req.session.username) ? "admin" : "user"
  };
  if (!canAccessServer(currentUser, srv)) {
    return res
      .status(403)
      .json({ success: false, error: "غير مصرح لك بتنفيذ أوامر على هذا الخادم" });
  }

  const cmdRaw = String((req.body && req.body.command) || "").trim();
  if (!cmdRaw) {
    return res.status(400).json({ success: false, error: "الأمر فارغ" });
  }

  if (
    /[;&|`$><]|\b(rm|sudo|su|shutdown|reboot|kill|pkill|chmod|chown|mkfs|dd|curl|wget|nc|bash -c|sh -c)\b/i.test(
      cmdRaw
    )
  ) {
    const msg = "[ERR] Command blocked by security policy.";
    emitServerLog(srv.id, msg);
    return res.status(403).json({ success: false, error: msg, output: msg });
  }

  const parts = cmdRaw.split(/\s+/);
  const bin = parts[0];
  const args = parts.slice(1);
  const allowedBins = new Set([
    "ls",
    "pwd",
    "echo",
    "cat",
    "node",
    "python3",
    "php",
    "npm",
    "pip"
  ]);
  if (!allowedBins.has(bin)) {
    const msg = `[ERR] Command "${bin}" is not permitted in sandbox console.`;
    emitServerLog(srv.id, msg);
    return res.status(400).json({ success: false, error: msg, output: msg });
  }

  const srvDir = path.resolve(
    WORKSPACES_DIR,
    sanitizeFolderName(srv.folder || srv.name, "ehab")
  );
  fs.mkdirSync(srvDir, { recursive: true });

  const child = spawn(bin, args, {
    cwd: srvDir,
    env: { PATH: process.env.PATH, HOME: srvDir },
    timeout: 8000
  });

  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (d) => {
    stdout += d.toString("utf8");
  });
  child.stderr.on("data", (d) => {
    stderr += d.toString("utf8");
  });
  child.on("close", (code) => {
    const combined = (stdout || stderr || `(exit code ${code})`).trim();
    for (const ln of combined.split(/\r?\n/)) {
      if (ln.trim()) emitServerLog(srv.id, ln);
    }
    if (!res.headersSent) {
      res.json({ success: true, code, output: combined });
    }
  });
  child.on("error", (err) => {
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: err.message, output: err.message });
    }
  });
});

app.get("/api/servers/:id/download", requireAuth, (req, res) => {
  const srv = db.servers.find((s) => s.id === req.params.id);
  if (!srv) {
    return res.status(404).json({ success: false, error: "الخادم غير موجود" });
  }
  const currentUser = req.user || {
    username: req.session.username,
    role: isAdmin(req.session.username) ? "admin" : "user"
  };
  if (!canAccessServer(currentUser, srv)) {
    return res
      .status(403)
      .json({ success: false, error: "غير مصرح لك بتحميل هذا الخادم" });
  }

  const srvDir = path.resolve(
    WORKSPACES_DIR,
    sanitizeFolderName(srv.folder || srv.name, "ehab")
  );
  fs.mkdirSync(srvDir, { recursive: true });

  res.attachment(`${sanitizeFolderName(srv.name, "ehab")}.zip`);
  const archive = archiver("zip", { zlib: { level: 9 } });
  archive.on("error", (err) => {
    if (!res.headersSent) res.status(500).json({ success: false, error: err.message });
  });
  archive.pipe(res);
  archive.directory(srvDir, false);
  archive.finalize();
});

// ==================== الخدمات والفوترة والدعم والمطالبات ====================
app.post("/api/services/activate", requireAuth, (req, res) => {
  const uName = req.user?.username || req.session?.username;
  const u = req.user || db.users[uName];
  if (!u) {
    return res.status(404).json({ success: false, error: "المستخدم غير موجود" });
  }
  const isFree = Boolean(req.body && req.body.free);
  const price = isFree ? 0 : Number((req.body && req.body.price) || 0);
  if (!isFree && price > 0) {
    if (Number(u.balance || 0) < price) {
      return res.status(400).json({ success: false, error: "الرصيد غير كافٍ" });
    }
    u.balance = Number((Number(u.balance || 0) - price).toFixed(2));
    db.invoices.unshift({
      id: `INV-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toISOString().slice(0, 10),
      item: String((req.body && req.body.title) || "خدمة مدفوعة"),
      amount: `€${price.toFixed(2)}`,
      status: "مدفوعة"
    });
    saveDbSync();
  }
  return res.json({ success: true, balance: Number(u.balance || 0) });
});

app.post("/api/billing/upgrade", requireAuth, (req, res) => {
  const uName = req.user?.username || req.session?.username;
  const u = req.user || db.users[uName];
  if (!u) {
    return res.status(404).json({ success: false, error: "المستخدم غير موجود" });
  }
  const plan = String((req.body && req.body.plan) || "pro").toLowerCase();
  const cycle = String((req.body && req.body.cycle) || "Monthly");
  const basePrice = plan === "core" ? 1.49 : 2.99;
  const cost = Number(
    (cycle === "Yearly" ? basePrice * 12 * 0.9 : basePrice).toFixed(2)
  );

  if (Number(u.balance || 0) < cost) {
    return res
      .status(400)
      .json({ success: false, error: `الرصيد غير كافٍ (€${cost.toFixed(2)})` });
  }
  u.balance = Number((Number(u.balance || 0) - cost).toFixed(2));
  u.plan = plan;
  u.proExpires = new Date(
    Date.now() + (cycle === "Yearly" ? 365 : 30) * 86400000
  )
    .toISOString()
    .slice(0, 10);
  db.invoices.unshift({
    id: `INV-PLAN-${Math.floor(100000 + Math.random() * 900000)}`,
    date: new Date().toISOString().slice(0, 10),
    item: `اشتراك ${plan} (${cycle})`,
    amount: `€${cost.toFixed(2)}`,
    status: "مدفوعة"
  });
  saveDbSync();
  return res.json({ success: true, plan: u.plan, balance: Number(u.balance || 0) });
});

app.post("/api/claims/slot", requireAuth, (req, res) => {
  const uName = req.user?.username || req.session?.username;
  const u = req.user || db.users[uName];
  if (!u) {
    return res.status(404).json({ success: false, error: "المستخدم غير موجود" });
  }
  if (Number(u.claimsCount || 0) >= 2) {
    return res
      .status(400)
      .json({ success: false, error: "تم استنفاد المطالبات المجانية" });
  }
  u.claimsCount = Number(u.claimsCount || 0) + 1;
  u.extraSlots = Number(u.extraSlots || 0) + 1;
  saveDbSync();
  return res.json({
    success: true,
    extraSlots: u.extraSlots,
    claimsCount: u.claimsCount
  });
});

app.post("/api/support/ticket", requireAuth, (req, res) => {
  const uName = req.user?.username || req.session?.username;
  const subject = String((req.body && req.body.subject) || "").trim();
  const priority = String((req.body && req.body.priority) || "normal").trim();
  const message = String((req.body && req.body.message) || "").trim();
  if (!subject || !message) {
    return res
      .status(400)
      .json({ success: false, error: "العنوان والرسالة مطلوبان" });
  }
  const ticket = {
    id: `TKT-${Math.floor(100000 + Math.random() * 900000)}`,
    user: uName,
    subject,
    priority,
    message,
    status: "open",
    date: new Date().toISOString().slice(0, 10)
  };
  db.tickets.unshift(ticket);
  saveDbSync();
  return res.status(201).json({ success: true, ticket });
});

// ==================== مسارات الأدمن الموحدة ====================
app.get("/api/admin/users", requireAuth, requireAdmin, (req, res) => {
  const wantsDbUsers =
    req.query?.source === "db" || req.headers["x-admin-source"] === "db";
  if (wantsDbUsers) {
    const safeUsers = Object.values(db.users).map(
      ({ passwordHash, ...rest }) => rest
    );
    return res.json({ success: true, users: safeUsers });
  }
  const users = readJsonSafe(USERS_FILE, {});
  const userList = Object.entries(users)
    .filter(([u]) => u !== ADMIN_USERNAME)
    .map(([username, data]) => ({
      username,
      approved: Boolean(data.approved),
      created_at: data.created_at,
      last_login: data.last_login,
      created_by: data.created_by || "system"
    }));
  return res.json({ success: true, users: userList });
});

app.post("/api/admin/approve-user", requireAuth, requireAdmin, async (req, res) => {
  const target = String(req.body?.username || req.body?.userId || "").trim();
  if (!target) {
    return res.status(400).json({ success: false, message: "المستخدم مطلوب" });
  }
  if (/^\d+$/.test(target)) {
    await setUserApproval(Number(target), true);
  }
  const usersJson = read_json(USERS_DB);
  if (usersJson[target]) {
    usersJson[target].approved = true;
    write_json(USERS_DB, usersJson);
  }
  const fileUsers = readJsonSafe(USERS_FILE, {});
  if (fileUsers[target]) {
    fileUsers[target].approved = true;
    writeJsonSafe(USERS_FILE, fileUsers);
  }
  if (db.users[target]) {
    db.users[target].approved = true;
    saveDbSync();
  }
  return res.json({ success: true, message: "تمت الموافقة على المستخدم بنجاح" });
});

app.post("/api/admin/delete-user", requireAdmin, (req, res) => {
  const usernameToDelete = String(req.body?.username || "").trim();
  if (!usernameToDelete || usernameToDelete === ADMIN_USERNAME) {
    return res.json({ success: false, message: "لا يمكن حذف هذا المستخدم" });
  }

  const users = readJsonSafe(USERS_FILE, {});
  if (!Object.prototype.hasOwnProperty.call(users, usernameToDelete)) {
    return res.json({ success: false, message: "المستخدم غير موجود" });
  }

  for (const key of Array.from(runningProcs.keys())) {
    if (key.startsWith(`${usernameToDelete}_`)) stopProcessTree(key);
  }

  delete users[usernameToDelete];
  writeJsonSafe(USERS_FILE, users);

  const userDir = resolveInside(
    USERS_DIR,
    sanitizeFolderName(usernameToDelete, "ibn")
  );
  if (userDir && fs.existsSync(userDir)) {
    fs.rmSync(userDir, { recursive: true, force: true });
  }

  deleteAllUserTokens(usernameToDelete);
  return res.json({ success: true, message: "تم حذف المستخدم" });
});

// ==================== مسار المعاينة المباشرة لمجلد الخادم وملفاته ====================
app.use("/srv/:folder", (req, res, next) => {
  const safeFolder = sanitizeFolderName(req.params.folder, "ehab");
  const srvDir = path.resolve(WORKSPACES_DIR, safeFolder);
  if (!srvDir.startsWith(WORKSPACES_DIR + path.sep) || !fs.existsSync(srvDir)) {
    return res.status(404).send("<h1>404 — Server Endpoint Not Found</h1>");
  }

  if (req.path && req.path !== "/") {
    return express.static(srvDir)(req, res, (err) => {
      if (err) return next(err);
      return res.status(404).send("<h1>404 — File Not Found</h1>");
    });
  }

  const srv = db.servers.find((s) => s.folder === safeFolder);
  const indexHtml = path.join(srvDir, "index.html");
  if (fs.existsSync(indexHtml)) {
    return res.sendFile(indexHtml);
  }
  return res.type("application/json").json({
    platform: "EHAB VPS",
    folder: safeFolder,
    serverName: srv ? srv.name : safeFolder,
    endpointUrl: `${PUBLIC_BASE_URL}/srv/${encodeURIComponent(safeFolder)}`,
    storageCapacityGB: STORAGE_CAPACITY_GB,
    status: srv ? srv.status : "active",
    timestamp: new Date().toISOString()
  });
});

// ==================== دوال التنسيق والرسائل والأزرار للبوت ====================
function _esc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function _esc_h(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeHtml(text) {
  return _esc_h(text);
}

function esc(text) {
  return _esc(text);
}

function sanitizeHtmlForTelegram(text, maxLen = 4000) {
  const escaped = escapeHtml(text);
  return escaped.length > maxLen ? escaped.slice(0, maxLen) : escaped;
}

function e(key, fallback = "") {
  return E[key] || fallback;
}

function gen_id(length = 8) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars[crypto.randomInt(0, chars.length)];
  }
  return out;
}

function file_token(fileName) {
  return crypto
    .createHash("md5")
    .update(String(fileName || ""), "utf8")
    .digest("hex")
    .slice(0, 12);
}

function _dir_size(targetPath, limit = 50000) {
  let total = 0;
  let count = 0;
  const stack = [targetPath];
  while (stack.length > 0 && count < limit) {
    const current = stack.pop();
    try {
      const entries = fs.readdirSync(current, { withFileTypes: true });
      for (const ent of entries) {
        count++;
        if (ent.isSymbolicLink()) continue;
        const full = path.join(current, ent.name);
        if (ent.isDirectory()) {
          stack.push(full);
        } else if (ent.isFile()) {
          try {
            total += fs.statSync(full).size;
          } catch (_) {}
        }
      }
    } catch (_) {}
  }
  return total;
}

function _gb(bytes) {
  return (Number(bytes || 0) / 1024 ** 3).toFixed(1);
}

function _mb(bytes) {
  return (Number(bytes || 0) / 1024 ** 2).toFixed(0);
}

async function _get_ipinfo() {
  if (ipinfoCache.data && Date.now() - ipinfoCache.t < 600000) {
    return ipinfoCache.data;
  }
  let data = null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch("[http://ip-api.com/json/?fields=status,country,regionName,city,isp,query](http://ip-api.com/json/?fields=status,country,regionName,city,isp,query)", {
      signal: controller.signal,
    });
    clearTimeout(timer);
    const json = await res.json();
    if (json && json.status === "success") data = json;
  } catch (_) {}

  if (!data) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      const res = await fetch("[https://api.ipify.org](https://api.ipify.org)", { signal: controller.signal });
      clearTimeout(timer);
      const ip = (await res.text()).trim();
      data = { query: ip };
    } catch (_) {
      data = {};
    }
  }
  ipinfoCache = { t: Date.now(), data };
  return data;
}

function day_name() {
  const ds = ["الأحد", "الأثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  return ds[new Date().getDay()];
}

function month_name() {
  const months = [
    "فارغ",
    "يناير",
    "فبراير",
    "مارس",
    "ابريل",
    "مايو",
    "يونيو",
    "يوليو",
    "اغسطس",
    "سبتمبر",
    "اكتوبر",
    "نوفمبر",
    "ديسمبر",
  ];
  return months[new Date().getMonth() + 1];
}

function get_date_strings() {
  const now = new Date();
  const pad2 = (n) => String(n).padStart(2, "0");
  const hh24 = pad2(now.getHours());
  const mm = pad2(now.getMinutes());
  const ss = pad2(now.getSeconds());
  const tim1 = `${hh24}:${mm}:${ss}`;
  const e_ar = now.getHours() >= 12 ? "مسائاً" : "صباحاً";
  const y = now.getFullYear();
  const m = pad2(now.getMonth() + 1);
  const d = pad2(now.getDate());
  const dy = day_name();
  const mh = month_name();
  return [`${dy} ${d} ${mh} ${y} | ${tim1} ${e_ar}`, `${d}-${m}-${y} | ${tim1} ${e_ar}`];
}

function deco(_title, content, _first = "مستخدم") {
  return `<blockquote><b>${content}</b></blockquote>\n\n`;
}

function _style_prefix(style) {
  const mapping = {
    success: "🟢 ",
    danger: "🔴 ",
    primary: "🔵 ",
    warning: "🟡 ",
  };
  return mapping[style] || "";
}

function btn(text, callback_data = null, url = null, style = null, _iconCustomEmojiId = null) {
  const item = { text: String(text) };
  if (style) {
    const prefix = _style_prefix(style);
    if (prefix && !item.text.startsWith("🟢") && !item.text.startsWith("🔴") && !item.text.startsWith("🔵") && !item.text.startsWith("🟡")) {
      item.text = `${prefix}${item.text}`;
    }
  }
  if (callback_data !== null && callback_data !== undefined) {
    item.callback_data = String(callback_data).slice(0, 64);
  }
  if (url !== null && url !== undefined) {
    item.url = String(url);
  }
  return item;
}

function make_btn(text, callback_data = null, url = null, style = null, icon_custom_emoji_id = null) {
  return btn(text, callback_data, url, style, icon_custom_emoji_id);
}

function create_emoji_btn(text, callback = null, url = null, emoji_id = null, style = "primary") {
  return btn(text, callback, url, style, emoji_id);
}

function build_keyboard(menuStructure) {
  const inline_keyboard = [];
  for (const row of menuStructure) {
    const rowBtns = [];
    for (const b of row) {
      rowBtns.push(
        btn(
          b.text,
          b.callback_data ?? null,
          b.url ?? null,
          b.style ?? "primary",
          b.icon_custom_emoji_id ?? null
        )
      );
    }
    inline_keyboard.push(rowBtns);
  }
  return { inline_keyboard };
}

function makeMarkup(rows, rowWidth = 2) {
  const inline_keyboard = [];
  for (let i = 0; i < rows.length; i += rowWidth) {
    inline_keyboard.push(rows.slice(i, i + rowWidth));
  }
  return { inline_keyboard };
}

function backKeyboard(lang = "ar") {
  const label = lang === "en" ? "🔙 Back" : "🔙 رجوع";
  return makeMarkup([btn(label, "nav_main", null, "primary")], 1);
}

function pendingBotReviewKeyboard(botId) {
  return build_keyboard([
    [
      { text: "✅ موافقة", callback_data: `approve_bot_${botId}`, style: "success" },
      { text: "❌ رفض", callback_data: `reject_bot_${botId}`, style: "danger" },
    ],
  ]);
}

function pendingSiteReviewKeyboard(siteId) {
  return build_keyboard([
    [
      { text: "✅ موافقة", callback_data: `approve_site_${siteId}`, style: "success" },
      { text: "❌ رفض", callback_data: `reject_site_${siteId}`, style: "danger" },
    ],
  ]);
}

// ==================== تهيئة بوت تيليجرام وإدارة الخطوات ====================
const bot = new TelegramBot(BOT_TOKEN, { polling: false });

class StatesGroup {
  constructor(name, stateNames) {
    this.groupName = name;
    for (const s of stateNames) {
      this[s] = `${name}:${s}`;
    }
  }
}

class UploadBotStateClass extends StatesGroup {
  constructor() {
    super("UploadBotState", ["waiting_file", "waiting_token", "waiting_run_file"]);
  }
}

class UploadSiteStateClass extends StatesGroup {
  constructor() {
    super("UploadSiteState", ["waiting_file"]);
  }
}

const UploadBotState = new UploadBotStateClass();
const UploadSiteState = new UploadSiteStateClass();

class SimpleFSMContext {
  constructor(store, userId) {
    this._store = store;
    this._userId = String(userId);
  }

  async getState() {
    return this._store.get(this._userId)?.state || null;
  }

  async setState(stateName) {
    const current = this._store.get(this._userId) || { state: null, data: {} };
    current.state = stateName;
    this._store.set(this._userId, current);
  }

  async updateData(patch = {}) {
    const current = this._store.get(this._userId) || { state: null, data: {} };
    current.data = { ...current.data, ...patch };
    this._store.set(this._userId, current);
  }

  async getData() {
    return { ...(this._store.get(this._userId)?.data || {}) };
  }

  async finish() {
    this._store.set(this._userId, { state: null, data: {} });
  }
}

function registerNextStepHandler(chatId, handlerFn) {
  nextStepHandlers.set(String(chatId), handlerFn);
}

function consumeNextStepHandler(chatId, msg) {
  const key = String(chatId);
  const fn = nextStepHandlers.get(key);
  if (fn) {
    nextStepHandlers.delete(key);
    fn(msg);
    return true;
  }
  return false;
}

function configureBotCommands() {
  bot
    .setMyCommands([
      { command: "start", description: "القائمة الرئيسية 🏡" },
      { command: "admin", description: "لوحة التحكم ⚙️" },
      { command: "help", description: "المساعدة 📖" },
    ])
    .catch((err) => logger.error("set_my_commands error:", err.message));
}

async function delete_last_message(chatId) {
  if (Object.prototype.hasOwnProperty.call(last_bot_messages, chatId)) {
    try {
      await bot.deleteMessage(chatId, last_bot_messages[chatId]);
    } catch (_) {}
  }
}

function save_message(chatId, msgId) {
  last_bot_messages[chatId] = msgId;
}

async function send_msg(chatId, text, markup = null, effectId = FIRE_EFFECT_ID) {
  await delete_last_message(chatId);
  const settings = get_settings();
  const opts = { parse_mode: "HTML" };
  if (markup) opts.reply_markup = markup;
  if (effectId) opts.message_effect_id = effectId;

  try {
    let msg;
    if (settings.bot_image) {
      msg = await bot.sendPhoto(chatId, settings.bot_image, { ...opts, caption: text });
    } else {
      msg = await bot.sendMessage(chatId, text, opts);
    }
    save_message(chatId, msg.message_id);
    return msg;
  } catch (_) {
    const msg = await bot.sendMessage(chatId, text, opts);
    save_message(chatId, msg.message_id);
    return msg;
  }
}

async function edit_msg(call, text, markup) {
  const chatId = call.message.chat.id;
  const msgId = call.message.message_id;
  const trimmed = String(text).slice(0, 4096);
  try {
    if (call.message.photo && call.message.photo.length > 0) {
      await bot.editMessageCaption(trimmed, {
        chat_id: chatId,
        message_id: msgId,
        parse_mode: "HTML",
        reply_markup: markup,
      });
    } else {
      await bot.editMessageText(trimmed, {
        chat_id: chatId,
        message_id: msgId,
        parse_mode: "HTML",
        reply_markup: markup,
      });
    }
    save_message(chatId, msgId);
  } catch (_) {
    try {
      await bot.deleteMessage(chatId, msgId);
    } catch (_) {}
    await send_msg(chatId, trimmed, markup, FIRE_EFFECT_ID);
  }
}

async function del_msg(chatId, ...msgIds) {
  for (const mId of msgIds) {
    try {
      await bot.deleteMessage(chatId, mId);
    } catch (_) {}
  }
}

async function check_sub(userId) {
  if (is_admin(userId)) return true;
  const settings = get_settings();
  const channels = settings.channels || [];
  if (!channels.length) return true;
  try {
    for (const ch of channels) {
      const member = await bot.getChatMember(ch.username, userId);
      if (["left", "kicked"].includes(member.status)) {
        return false;
      }
    }
    return true;
  } catch (_) {
    return true;
  }
}

function set_cancel(uid, state = true) {
  cancel_states[uid] = state;
}

function is_cancelled(uid) {
  return Boolean(cancel_states[uid]);
}

function clear_cancel(uid) {
  if (Object.prototype.hasOwnProperty.call(cancel_states, uid)) {
    delete cancel_states[uid];
  }
}

function get_thumb() {
  const settings = get_settings();
  if (settings.file_thumb && fs.existsSync(settings.file_thumb)) {
    return settings.file_thumb;
  }
  return null;
}

async function locked_msg(chatId) {
  const text = "🔒 <b>البوت مغلق حالياً للصيانة</b>\n\nتم إيقاف الخدمة مؤقتاً بأمر من الإدارة.";
  const markup = makeMarkup([btn("👨‍💻 تواصل مع المطور", null, `tg://user?id=${ADMIN_ID}`, "primary")], 1);
  await send_msg(chatId, deco("🔒 البوت مغلق", text), markup, FIRE_EFFECT_ID);
}

// ==================== إدارة العمليات والتشغيل المحلي و Docker ====================
function start_script(fid) {
  const files = read_json(FILES_DB);
  if (!files[fid]) return false;
  const fileInfo = files[fid];
  const userId = fileInfo.user_id;
  if (!verify_file_access(fid, userId)) return false;

  const encryptedContent = load_encrypted_file(fid);
  if (!encryptedContent) return false;

  const ext = path.extname(fileInfo.file_name || "main.py").toLowerCase() || ".py";
  const envDir = path.join(ENV_DIR, fid);
  fs.mkdirSync(envDir, { recursive: true });
  const envFilePath = path.join(envDir, `${fid}${ext}`);

  if (active_processes[fid] && active_processes[fid].exitCode === null) {
    return true;
  }

  try {
    fs.writeFileSync(envFilePath, encryptedContent, "utf8");
  } catch (_) {
    return false;
  }

  const logPath = path.join(LOGS_DIR, `${fid}.log`);
  try {
    const logStream = fs.createWriteStream(logPath, { flags: "a", encoding: "utf8" });
    let cmd = PYTHON_BIN;
    let args = ["-u", envFilePath];
    if (ext === ".js") {
      cmd = process.execPath;
      args = [envFilePath];
    } else if (ext === ".php") {
      cmd = "php";
      args = [envFilePath];
    }

    const proc = spawn(cmd, args, {
      cwd: envDir,
      stdio: ["pipe", "pipe", "pipe"],
      detached: process.platform !== "win32",
      env: {
        ...process.env,
        PYTHONUNBUFFERED: "1",
        PYTHONPATH: `${envDir}${path.delimiter}${DEPS_CACHE_DIR}`,
      },
    });

    proc.stdout.pipe(logStream, { end: false });
    proc.stderr.pipe(logStream, { end: false });

    proc.on("exit", () => {
      try {
        logStream.end();
      } catch (_) {}
    });

    active_processes[fid] = proc;
    bot_scripts[fid] = {
      process: proc,
      file_name: fileInfo.file_name,
      owner_id: userId,
    };
    running_processes[fileInfo.file_name || fid] = proc;
    RUNNING_BOT_PROCESSES.set(Number(fid), proc);
    return true;
  } catch (_) {
    return false;
  }
}

function stop_script(fid) {
  if (Object.prototype.hasOwnProperty.call(active_processes, fid)) {
    const proc = active_processes[fid];
    try {
      if (process.platform !== "win32" && proc.pid) {
        process.kill(-proc.pid, "SIGKILL");
      } else {
        proc.kill("SIGKILL");
      }
    } catch (_) {
      try {
        proc.kill();
      } catch (_) {}
    }
    delete active_processes[fid];
    RUNNING_BOT_PROCESSES.delete(Number(fid));
    if (bot_scripts[fid]) {
      const fname = bot_scripts[fid].file_name;
      if (fname && running_processes[fname]) {
        delete running_processes[fname];
      }
      delete bot_scripts[fid];
    }
    return true;
  }
  return false;
}

function write_proc(fid, cmd) {
  if (active_processes[fid] && active_processes[fid].exitCode === null) {
    try {
      const proc = active_processes[fid];
      if (proc.stdin && !proc.stdin.destroyed) {
        proc.stdin.write(`${cmd}\n`);
        return true;
      }
    } catch (_) {}
  }
  return false;
}

function create_zip(filesList, zipName) {
  const zipPath = path.join(BASE_DIR, zipName);
  const validFiles = filesList.filter((p) => fs.existsSync(p));
  if (process.platform === "win32") {
    const escapedList = validFiles.map((f) => `'${f.replace(/'/g, "''")}'`).join(",");
    execFileSync(
      "powershell",
      ["-NoProfile", "-Command", `Compress-Archive -Path ${escapedList} -DestinationPath '${zipPath.replace(/'/g, "''")}' -Force`],
      { stdio: "ignore" }
    );
  } else {
    execFileSync("zip", ["-j", zipPath, ...validFiles], { stdio: "ignore" });
  }
  return zipPath;
}

// ==================== القوائم ولوحات التحكم للبوت ====================
function main_kb(uid) {
  const structure = [
    [{ text: "رفع ملفات", callback_data: "nav_upload", style: "success" }],
    [{ text: "💻 حالة ونظام السيرفر", callback_data: "admin_system_status", style: "primary" }],
    [{ text: "📜 الشروط والتعليمات", callback_data: "ehab_5_e", style: "danger" }],
    [
      { text: "ملفاتي", callback_data: "nav_files", style: "primary" },
      { text: "المتجر", callback_data: "nav_store", style: "primary" },
    ],
    [
      { text: "محفظتي", callback_data: "nav_wallet", style: "primary" },
      { text: "حسابي", callback_data: "nav_stats", style: "primary" },
    ],
    [
      { text: "تثبيت مكتبة", callback_data: "nav_lib", style: "primary" },
      { text: "التعليمات", callback_data: "nav_help", style: "primary" },
    ],
  ];
  if (is_user_pro(uid)) {
    structure.push([{ text: "🔧 لوحة Pro", callback_data: "nav_pro", style: "success" }]);
  }
  structure.push([{ text: "👨‍💻 تواصل مع المطور", url: DEV_TELEGRAM, style: "primary" }]);
  if (is_admin(uid)) {
    structure.push([{ text: "⚙️ لوحة الإدارة", callback_data: "nav_admin", style: "danger" }]);
  }
  return build_keyboard(structure);
}

function pro_panel_kb(_uid) {
  return makeMarkup(
    [
      btn("📥 تحميل جميع الملفات", "pro_download_all", null, "success"),
      btn("🔍 فحص تلقائي", "pro_auto_fix", null, "primary"),
      btn("▶️ تشغيل تجريبي", "pro_test_run", null, "primary"),
      btn("🛒 بيع في المتجر", "pro_sell", null, "primary"),
      btn("⎙● رجـــــوع ●⎙", "nav_main", null, "primary"),
    ],
    2
  );
}

function cancel_kb(data = "cancel") {
  return makeMarkup([btn("❌ إلغاء", data, null, "danger")], 1);
}

function back_kb(data = "nav_main") {
  return makeMarkup([btn("⎙● رجـــــوع ●⎙", data, null, "primary")], 1);
}

function lib_menu() {
  return makeMarkup(
    [
      btn("📥 تثبيت مكتبة", "install_lib", null, "success"),
      btn("📤 إزالة مكتبة", "remove_lib", null, "danger"),
      btn("📋 قائمة المكتبات", "list_libs", null, "primary"),
      btn("🔙 رجوع", "nav_main", null, "primary"),
    ],
    2
  );
}

function getMainWelcomeText(chatId, firstNameRaw, userObj) {
  return (
    `<b>▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱</b>\n` +
    `<b>   🌟 أهلاً بك عزيزي  ⦗ ${esc(firstNameRaw)} ⦘ 🌟   </b>\n` +
    `<b>▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱</b>\n\n` +
    `<b>💌 ︙ ايدي المستخدم : <code>${chatId}</code></b>\n` +
    `<b>💰 ︙ رصيدك المالي : <tg-spoiler>${userObj.balance ?? 0.0}</tg-spoiler> ₽</b>\n` +
    `<b>💎 ︙ نقاطك : <code>${userObj.points ?? 0}</code></b>\n` +
    `<b>💾 ︙ سعة الاستضافة : <code>${STORAGE_CAPACITY_GB.toLocaleString()} GB</code></b>\n` +
    `<b>🚀 ︙ سرعة الاستضافة : فائقة </b>\n\n` +
    `<b>💻 ︙ تحكم الآن بكافة الأقسام عبر الأزرار أدناه 👇</b>`
  );
}

// ==================== نظام السيرفر ====================
async function handle_admin_system(call) {
  const uid = call.from.id;
  if (!is_admin(uid)) {
    return bot.answerCallbackQuery(call.id, { text: "❌ صلاحيات مشرف فقط!", show_alert: true });
  }

  const cpus = os.cpus() || [];
  const physical = cpus.length || 1;
  const logical = os.cpus().length || 1;
  const freq_s = cpus[0] && cpus[0].speed ? `${cpus[0].speed} MHz` : "—";
  const load = typeof os.loadavg === "function"
    ? os.loadavg().map((x) => x.toFixed(2)).join(" / ")
    : "—";

  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = Math.max(0, totalMem - freeMem);
  const memPercent = totalMem > 0 ? ((usedMem / totalMem) * 100).toFixed(1) : "0.0";

  const usersSize = _dir_size(UPLOAD_DIR);
  const rssBytes = process.memoryUsage().rss;
  const ip = await _get_ipinfo();
  const place = [ip.country, ip.regionName, ip.city].filter(Boolean).join(" - ") || "غير متاح";
  const uptimeSec = Math.floor(process.uptime());
  const hh = String(Math.floor(uptimeSec / 3600)).padStart(2, "0");
  const mm = String(Math.floor((uptimeSec % 3600) / 60)).padStart(2, "0");
  const ss = String(uptimeSec % 60).padStart(2, "0");

  const activeCount = Object.values(active_processes).filter((p) => p && p.exitCode === null).length;

  const text =
    `<blockquote>💻 <b>معلومات النظام والسيرفر</b></blockquote>\n\n` +
    `<blockquote>` +
    `🌍 <b>الموقع:</b> ${_esc(place)}\n` +
    `🌐 <b>IP:</b> <code>${_esc(String(ip.query || "غير متاح"))}</code>\n` +
    `🏢 <b>المزود:</b> ${_esc(String(ip.isp || "—"))}` +
    `</blockquote>\n\n` +
    `<blockquote>` +
    `🧠 <b>CPU:</b> ${freq_s}\n` +
    `⚙️ <b>Cores:</b> ${physical} فعلي / ${logical} منطقي\n` +
    `📈 <b>Load:</b> ${load}` +
    `</blockquote>\n\n` +
    `<blockquote>` +
    `💾 <b>RAM:</b> ${_gb(usedMem)}/${_gb(totalMem)} GB (${memPercent}%)\n` +
    `✅ <b>متاح:</b> ${_gb(freeMem)} GB\n` +
    `💽 <b>سعة التخزين:</b> ${STORAGE_CAPACITY_GB.toLocaleString()} GB` +
    `</blockquote>\n\n` +
    `<blockquote>` +
    `📁 <b>ملفات المستخدمين:</b> ${_mb(usersSize)} MB` +
    `</blockquote>\n\n` +
    `<blockquote>` +
    `🤖 <b>البوت:</b> ${_mb(rssBytes)} MB\n` +
    `▶️ <b>سكربتات شغالة:</b> ${activeCount}\n` +
    `⏱ <b>تشغيل البوت:</b> ${hh}:${mm}:${ss}\n` +
    `🖥 <b>OS:</b> ${os.type()} ${os.release()} | Node ${process.version}` +
    `</blockquote>`;

  const kb = makeMarkup(
    [
      btn("🧹 تنظيف الرامات", "sys_clean_ram", null, "success"),
      btn("🗑 تنظيف المؤقتات", "sys_clean_tmp", null, "success"),
      btn("📜 تنظيف اللوجات", "sys_clean_logs", null, "primary"),
      btn("📈 استهلاك الرامات (Top)", "sys_top", null, "primary"),
      btn("⎙● رجـــــوع ●⎙", "nav_admin", null, "danger"),
    ],
    2
  );

  try {
    await edit_msg(call, text, kb);
  } catch (_) {
    await send_msg(call.message.chat.id, text, kb);
  }
}

async function handle_sys_clean_ram(call) {
  if (!is_admin(call.from.id)) {
    return bot.answerCallbackQuery(call.id, { text: "❌ صلاحيات مشرف فقط!", show_alert: true });
  }
  if (global.gc) {
    global.gc();
  }
  await bot.answerCallbackQuery(call.id, { text: "✅ تم تنظيف الرامات بنجاح!", show_alert: true });
  await handle_admin_system(call);
}

async function handle_sys_clean_tmp(call) {
  if (!is_admin(call.from.id)) {
    return bot.answerCallbackQuery(call.id, { text: "❌ صلاحيات مشرف فقط!", show_alert: true });
  }
  let freed = 0;
  let count = 0;
  const cutoff = Date.now() - 3600 * 1000;
  const tmpdir = os.tmpdir();
  try {
    for (const name of fs.readdirSync(tmpdir)) {
      const p = path.join(tmpdir, name);
      try {
        const st = fs.lstatSync(p);
        if (st.isSymbolicLink() || st.mtimeMs > cutoff) continue;
        const size = st.isDirectory() ? _dir_size(p) : st.size;
        fs.rmSync(p, { recursive: true, force: true });
        freed += size;
        count++;
      } catch (_) {}
    }
  } catch (_) {}

  await bot.answerCallbackQuery(call.id, {
    text: `🗑 تم تحرير ${_mb(freed)} MB (${count} عنصر) بنجاح!`,
    show_alert: true,
  });
  await handle_admin_system(call);
}

async function handle_sys_clean_logs(call) {
  if (!is_admin(call.from.id)) {
    return bot.answerCallbackQuery(call.id, { text: "❌ صلاحيات مشرف فقط!", show_alert: true });
  }
  const running = new Set();
  for (const info of Object.values(bot_scripts)) {
    running.add(`${info.owner_id}:${path.parse(info.file_name || "").name}`);
  }
  let freed = 0;
  let count = 0;
  const limit = MAX_LOG_SIZE_KB * 1024;
  try {
    for (const uidDir of fs.readdirSync(UPLOAD_DIR)) {
      const folder = path.join(UPLOAD_DIR, uidDir);
      try {
        if (!fs.statSync(folder).isDirectory()) continue;
        for (const name of fs.readdirSync(folder)) {
          if (!name.endsWith(".log")) continue;
          const p = path.join(folder, name);
          if (running.has(`${uidDir}:${name.slice(0, -4)}`)) continue;
          const size = fs.statSync(p).size;
          if (size > limit) {
            fs.unlinkSync(p);
            freed += size;
            count++;
          }
        }
      } catch (_) {}
    }
  } catch (_) {}

  await bot.answerCallbackQuery(call.id, {
    text: `📜 تم تنظيف ${count} ملف لوج (${_mb(freed)} MB) بنجاح!`,
    show_alert: true,
  });
  await handle_admin_system(call);
}

async function handle_sys_top(call) {
  if (!is_admin(call.from.id)) {
    return bot.answerCallbackQuery(call.id, { text: "❌ صلاحيات مشرف فقط!", show_alert: true });
  }
  const mem = process.memoryUsage();
  const rows = [
    `🤖 البوت نفسه (PID ${process.pid}) — <b>${_mb(mem.rss)} MB</b> (Heap: ${_mb(mem.heapUsed)} MB)`,
  ];
  for (const [fid, proc] of Object.entries(active_processes)) {
    if (proc && proc.exitCode === null) {
      const info = bot_scripts[fid] || {};
      rows.push(`📄 ${_esc(info.file_name || fid)} (PID ${proc.pid}) — <code>${info.owner_id || ""}</code>`);
    }
  }
  const text = `📈 <b>أكبر استهلاك للرامات:</b>\n\n${rows.join("\n")}`;
  const kb = makeMarkup([btn("⎙● رجـــــوع ●⎙", "admin_system_status", null, "danger")], 1);
  await edit_msg(call, text, kb);
}

// ==================== معالج /start و /admin (تنبيه الأدمن مرة واحدة فقط) ====================
bot.onText(/^\/(start|admin)(?:@\w+)?(?:\s.*)?$/, async (msg) => {
  try {
    const uid = msg.from.id;
    const chatId = msg.chat.id;
    if (is_bot_locked() && !is_admin(uid)) {
      try {
        await bot.deleteMessage(chatId, msg.message_id);
      } catch (_) {}
      await locked_msg(chatId);
      return;
    }

    const users = read_json(USERS_DB);
    clear_cancel(uid);
    const firstNameRaw = msg.from.first_name || "مستخدم";

    if (!Object.prototype.hasOwnProperty.call(users, String(uid))) {
      users[String(uid)] = {
        username: msg.from.username || null,
        first_name: firstNameRaw,
        last_name: msg.from.last_name || null,
        points: 0,
        balance: 0.0,
        approved: is_admin(uid) ? true : false,
        join_date: new Date().toISOString().slice(0, 10),
        is_banned: 0,
        expiry: null,
        notifications: true,
      };
      write_json(USERS_DB, users);
      await getUser(uid);

      try {
        const fullNameEsc = esc(`${firstNameRaw} ${msg.from.last_name || ""}`.trim());
        const unameEsc = esc(msg.from.username || "لا يوجد");
        const [day2] = get_date_strings();
        const cap =
          `➖ <b>تم دخول شخص جديد الى البوت 👤•</b>\n` +
          `➖ <b>إسم الشخص:</b> <a href="tg://user?id=${uid}">${fullNameEsc}</a> 📝•\n` +
          `➖ <b>الحالة :</b> تم التحقق وليس روبوت ✅️ •\n` +
          `➖ <b>ايديه :</b> <code>${uid}</code> 🆔️•\n` +
          `➖ <b>معرف حسابه :</b> @${unameEsc} 📮•\n\n` +
          `        🔰\n` +
          `➖➖➖➖➖➖\n` +
          `📆 - ${day2}`;
        const notifyMarkup = build_keyboard([
          [{ text: "👤 كشف العضو", url: `tg://openmessage?user_id=${uid}`, style: "primary" }],
        ]);
        await bot.sendMessage(ADMIN_ID, cap, {
          parse_mode: "HTML",
          reply_markup: notifyMarkup,
          message_effect_id: FIRE_EFFECT_ID,
        });
      } catch (_) {}
    }

    const freshUsers = read_json(USERS_DB);
    if ((freshUsers[String(uid)]?.is_banned ?? 0) === 1) {
      return bot.sendMessage(
        chatId,
        deco("🚫 محظور", "عذراً، تم حظرك نهائياً من استخدام البوت.", firstNameRaw),
        { parse_mode: "HTML", message_effect_id: FIRE_EFFECT_ID }
      );
    }

    if (!(await check_sub(uid))) {
      return sub_msg(chatId);
    }

    try {
      await bot.deleteMessage(chatId, msg.message_id);
    } catch (_) {}

    const u = freshUsers[String(uid)] || {};
    const text = getMainWelcomeText(chatId, firstNameRaw, u);
    await send_msg(chatId, deco("🏠 القائمة الرئيسية", text, firstNameRaw), main_kb(uid), FIRE_EFFECT_ID);
  } catch (err) {
    console.error("Start Error:", err);
  }
});

async function sub_msg(chatId) {
  const settings = get_settings();
  const channels = settings.channels || [];
  if (!channels.length) return;
  const rows = [];
  for (const ch of channels) {
    const chUsername = String(ch.username || "").replace(/^@/, "");
    rows.push(btn(`📢 ${ch.name}`, null, `[https://t.me/$](https://t.me/$){chUsername}`, "primary"));
  }
  rows.push(btn("✅ تحقق من الاشتراك", "check_sub", null, "success"));
  const text = "🔔 <b>اشتراك إجباري مطلوب</b>\n\nيجب عليك الاشتراك في القنوات التالية لاستخدام البوت:";
  await send_msg(chatId, deco("🔔 اشتراك مطلوب", text), makeMarkup(rows, 1), FIRE_EFFECT_ID);
}

// ==================== موجه الاستدعاءات الموحد للبوت ====================
bot.on("callback_query", async (call) => {
  try {
    const uid = call.from.id;
    const cid = call.message.chat.id;
    const data = call.data || "";
    const users = read_json(USERS_DB);
    const firstNameRaw = call.from.first_name || "مستخدم";

    if (data.startsWith("web_approve_") && is_admin(uid)) {
      const targetUser = data.slice("web_approve_".length);
      if (db.users[targetUser]) {
        db.users[targetUser].approved = true;
        saveDbSync();
      }
      const fileUsers = readJsonSafe(USERS_FILE, {});
      if (fileUsers[targetUser]) {
        fileUsers[targetUser].approved = true;
        writeJsonSafe(USERS_FILE, fileUsers);
      }
      await bot.answerCallbackQuery(call.id, { text: `✅ تمت الموافقة على الحساب: ${targetUser}`, show_alert: true });
      return;
    }

    if (data.startsWith("web_reject_") && is_admin(uid)) {
      const targetUser = data.slice("web_reject_".length);
      if (db.users[targetUser]) {
        db.users[targetUser].approved = false;
        saveDbSync();
      }
      const fileUsers = readJsonSafe(USERS_FILE, {});
      if (fileUsers[targetUser]) {
        fileUsers[targetUser].approved = false;
        writeJsonSafe(USERS_FILE, fileUsers);
      }
      await bot.answerCallbackQuery(call.id, { text: `❌ تم رفض الحساب: ${targetUser}`, show_alert: true });
      return;
    }

    if (data.startsWith("approve_bot_") && is_admin(uid)) {
      const botId = Number(data.slice("approve_bot_".length));
      const bRow = await getBotById(botId);
      if (!bRow) return bot.answerCallbackQuery(call.id, { text: "❌ البوت غير موجود!", show_alert: true });
      await approveBot(botId, `Approved by ${uid}`);
      await setUserApproval(bRow.user_id, true);
      if (users[String(bRow.user_id)]) {
        users[String(bRow.user_id)].approved = true;
        write_json(USERS_DB, users);
      }
      try {
        await bot.sendMessage(bRow.user_id, `✅ تمت الموافقة على بوتك <code>${escapeHtml(bRow.file_name)}</code> وحسابك بنجاح!`, { parse_mode: "HTML" });
      } catch (_) {}
      await bot.answerCallbackQuery(call.id, { text: "✅ تمت الموافقة على البوت والمستخدم!", show_alert: true });
      return;
    }

    if (data.startsWith("reject_bot_") && is_admin(uid)) {
      const botId = Number(data.slice("reject_bot_".length));
      const bRow = await getBotById(botId);
      if (!bRow) return bot.answerCallbackQuery(call.id, { text: "❌ البوت غير موجود!", show_alert: true });
      await rejectBot(botId, `Rejected by ${uid}`);
      try {
        await bot.sendMessage(bRow.user_id, `❌ تم رفض ملف البوت <code>${escapeHtml(bRow.file_name)}</code> من الإدارة.`, { parse_mode: "HTML" });
      } catch (_) {}
      await bot.answerCallbackQuery(call.id, { text: "❌ تم رفض البوت.", show_alert: true });
      return;
    }

    if (data.startsWith("approve_site_") && is_admin(uid)) {
      const siteId = Number(data.slice("approve_site_".length));
      const sRow = await getSiteById(siteId);
      if (!sRow) return bot.answerCallbackQuery(call.id, { text: "❌ الموقع غير موجود!", show_alert: true });
      await approveSite(siteId, `Approved by ${uid}`);
      await setUserApproval(sRow.user_id, true);
      if (users[String(sRow.user_id)]) {
        users[String(sRow.user_id)].approved = true;
        write_json(USERS_DB, users);
      }
      try {
        await bot.sendMessage(
          sRow.user_id,
          `✅ تمت الموافقة على موقعك <code>${escapeHtml(sRow.file_name)}</code>!\n🔗 الرابط: ${escapeHtml(sRow.site_url || "")}`,
          { parse_mode: "HTML" }
        );
      } catch (_) {}
      await bot.answerCallbackQuery(call.id, { text: "✅ تمت الموافقة على الموقع والمستخدم!", show_alert: true });
      return;
    }

    if (data.startsWith("reject_site_") && is_admin(uid)) {
      const siteId = Number(data.slice("reject_site_".length));
      const sRow = await getSiteById(siteId);
      if (!sRow) return bot.answerCallbackQuery(call.id, { text: "❌ الموقع غير موجود!", show_alert: true });
      await rejectSite(siteId, `Rejected by ${uid}`);
      try {
        await bot.sendMessage(sRow.user_id, `❌ تم رفض ملف الموقع <code>${escapeHtml(sRow.file_name)}</code> من الإدارة.`, { parse_mode: "HTML" });
      } catch (_) {}
      await bot.answerCallbackQuery(call.id, { text: "❌ تم رفض الموقع.", show_alert: true });
      return;
    }

    if (is_bot_locked() && !is_admin(uid)) {
      await bot.answerCallbackQuery(call.id, { text: "🔒 البوت مغلق حالياً للصيانة!", show_alert: true });
      await locked_msg(cid);
      return;
    }

    if (users[String(uid)] && users[String(uid)].is_banned === 1) {
      return bot.answerCallbackQuery(call.id, { text: "🚫 أنت محظور نهائياً من استخدام البوت!", show_alert: true });
    }

    if (["cancel", "user_home", "nav_main", "back_main", "main_menu"].includes(data)) {
      set_cancel(uid, true);
      await bot.answerCallbackQuery(call.id, { text: "✅ تم العودة للقائمة الرئيسية." });
      const u = users[String(uid)] || {};
      const text = getMainWelcomeText(cid, firstNameRaw, u);
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      await send_msg(cid, deco("🏠 القائمة الرئيسية", text, firstNameRaw), main_kb(uid), FIRE_EFFECT_ID);
      return;
    }

    if (data === "lib_menu") {
      await bot.editMessageText("📦 <b>قائمة المكتبات</b>\nاختر الخيار المناسب:", {
        chat_id: cid,
        message_id: call.message.message_id,
        parse_mode: "HTML",
        reply_markup: lib_menu(),
      });
      return;
    }

    if (data === "install_lib") {
      await bot.sendMessage(
        cid,
        "📥 <b>تثبيت مكتبة</b>\n\nأرسل اسم المكتبة:\nمثال: <code>telebot numpy pandas</code>",
        { parse_mode: "HTML" }
      );
      registerNextStepHandler(cid, (replyMsg) => install_lib_step(replyMsg));
      return;
    }

    if (data === "remove_lib") {
      await bot.sendMessage(cid, "📤 <b>إزالة مكتبة</b>\n\nأرسل اسم المكتبة لإزالتها:", {
        parse_mode: "HTML",
      });
      registerNextStepHandler(cid, (replyMsg) => remove_lib_step(replyMsg));
      return;
    }

    if (data === "list_libs") {
      execFile(PYTHON_BIN, ["-m", "pip", "list"], { timeout: 30000 }, async (_err, stdout) => {
        if (_err) {
          return bot.sendMessage(cid, "❌ تعذر جلب قائمة المكتبات");
        }
        const libs = String(stdout || "").slice(0, 3000);
        await bot.sendMessage(cid, `📋 <b>المكتبات المثبتة:</b>\n<pre><code>${_esc(libs)}</code></pre>`, {
          parse_mode: "HTML",
        });
      });
      return;
    }

    if (data === "list_files") {
      const pyFiles = fs.readdirSync(UPLOAD_FOLDER).filter((f) => /\.(py|php|js|html|htm)$/i.test(f));
      if (pyFiles.length > 0) {
        let txt = "📂 <b>ملفاتك:</b>\n\n";
        for (const f of pyFiles) {
          const status = Object.prototype.hasOwnProperty.call(running_processes, f) ? "🟢 نشط" : "🔴 متوقف";
          const sizeKb = (fs.statSync(path.join(UPLOAD_FOLDER, f)).size / 1024).toFixed(1);
          txt += `• <code>${_esc(f)}</code>\n  📊 ${sizeKb}KB | ${status}\n\n`;
        }
        await bot.sendMessage(cid, txt, { parse_mode: "HTML" });
      } else {
        await bot.sendMessage(cid, "📭 لا توجد ملفات لديك");
      }
      return;
    }

    if (data === "scan_file") {
      await bot.sendMessage(cid, "🔍 <b>فحص ملف</b>\n\nأرسل اسم الملف لفحصه:", { parse_mode: "HTML" });
      registerNextStepHandler(cid, (replyMsg) => scan_file_step(replyMsg));
      return;
    }

    if (data === "admin_system_status") return handle_admin_system(call);
    if (data === "sys_clean_ram") return handle_sys_clean_ram(call);
    if (data === "sys_clean_tmp") return handle_sys_clean_tmp(call);
    if (data === "sys_clean_logs") return handle_sys_clean_logs(call);
    if (data === "sys_top") return handle_sys_top(call);

    if (data === "cancel_admin") {
      set_cancel(uid, true);
      delete admin_steps[uid];
      await bot.answerCallbackQuery(call.id, { text: "✅ تم إلغاء العملية والعودة للإدارة." });
      await admin_panel(call);
      return;
    }

    if (data === "check_sub") {
      if (await check_sub(uid)) {
        await bot.answerCallbackQuery(call.id, { text: "✅ تم التحقق بنجاح!" });
        const u = users[String(uid)] || {};
        const text = getMainWelcomeText(cid, firstNameRaw, u);
        try {
          await bot.deleteMessage(cid, call.message.message_id);
        } catch (_) {}
        await send_msg(cid, deco("🏠 القائمة الرئيسية", text, firstNameRaw), main_kb(uid), FIRE_EFFECT_ID);
      } else {
        await bot.answerCallbackQuery(call.id, {
          text: "❌ لم تقم بالاشتراك في كافة القنوات!",
          show_alert: true,
        });
      }
      return;
    }

    if (!(await check_sub(uid)) && !is_admin(uid)) {
      await bot.answerCallbackQuery(call.id, { text: "❌ يجب الاشتراك في القنوات أولاً!", show_alert: true });
      return;
    }

    clear_cancel(uid);

    if (data === "ehab_5_e") {
      const termsText =
        `📜 <b>الشروط والتعليمات الكاملة لاستخدام الاستضافة والبوت</b>\n\n` +
        `<b>🤖 ما هو البوت وما يقدمه؟</b>\n` +
        `نظام سحابي متكامل وفائق السرعة بسعة <b>100,000 جيجابايت</b> لرفع وتشغيل ملفات Python و PHP و JS و HTML.\n\n` +
        `<b>📋 المميزات الرئيسية:</b>\n` +
        `1. <b>موافقة الإدارة الإجبارية:</b> لا يتم تفعيل أو رفع أو تشغيل أي مستخدم أو ملف إلا بعد موافقة الأدمن (@Y_20_20).\n` +
        `2. <b>حماية متقدمة:</b> فحص أمني شامل وتشفير AES-256 وحماية ضد الاختراق.\n` +
        `3. <b>قاعدة الرصيد:</b> لا يُخصم رصيدك إلا عند الاعتماد والتشغيل الفعلي، ويُعاد تلقائياً عند الفشل.`;

      const kb = makeMarkup([btn("🔙 رجوع للقائمة الرئيسية", "nav_main", null, "primary")], 1);
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      await send_msg(cid, deco("📜 الشروط والتعليمات", termsText, firstNameRaw), kb, FIRE_EFFECT_ID);
      return;
    }

    if (data === "nav_pro") {
      if (!is_user_pro(uid)) {
        return bot.answerCallbackQuery(call.id, {
          text: "❌ هذه اللوحة مخصصة لمشتركي VIP فقط!",
          show_alert: true,
        });
      }
      const text = "🔧 <b>لوحة VIP المميزة والحصرية</b>\n\nاستمتع بكافة المزايا والأدوات المتقدمة لتطوير وإدارة ملفاتك.";
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      await send_msg(cid, deco("🔧 لوحة Pro", text, firstNameRaw), pro_panel_kb(uid), FIRE_EFFECT_ID);
      return;
    }

    if (data === "pro_download_all") {
      if (!is_user_pro(uid)) {
        return bot.answerCallbackQuery(call.id, { text: "❌ لمشتركي VIP فقط!", show_alert: true });
      }
      const files = read_json(FILES_DB);
      const uFiles = Object.entries(files).filter(
        ([, f]) => Number(f.user_id) === Number(uid) && f.status === "active"
      );
      if (!uFiles.length) {
        return bot.answerCallbackQuery(call.id, { text: "📂 لا توجد ملفات نشطة لديك!", show_alert: true });
      }
      const decryptedFiles = [];
      for (const [fid] of uFiles) {
        if (verify_file_access(fid, uid)) {
          const content = load_encrypted_file(fid);
          if (content) {
            const tempPath = path.join(BASE_DIR, `temp_${fid}_${gen_id(4)}.py`);
            fs.writeFileSync(tempPath, content, "utf8");
            decryptedFiles.push(tempPath);
          }
        }
      }
      if (decryptedFiles.length > 0) {
        const zipName = `files_${uid}_${gen_id(4)}.zip`;
        const zipPath = create_zip(decryptedFiles, zipName);
        try {
          await bot.sendDocument(cid, zipPath, {
            caption: "📦 جميع ملفاتك البرمجية في أرشيف مضغوط واحد:",
            message_effect_id: FIRE_EFFECT_ID,
          });
          for (const tp of decryptedFiles) {
            try {
              fs.unlinkSync(tp);
            } catch (_) {}
          }
          fs.unlinkSync(zipPath);
        } catch (_) {
          await bot.answerCallbackQuery(call.id, {
            text: "❌ حدث خطأ أثناء إنشاء الأرشيف!",
            show_alert: true,
          });
        }
      } else {
        await bot.answerCallbackQuery(call.id, {
          text: "❌ لم يتم العثور على ملفات للتحميل!",
          show_alert: true,
        });
      }
      return;
    }

    if (["pro_auto_fix", "pro_test_run", "pro_sell"].includes(data)) {
      if (!is_user_pro(uid)) {
        return bot.answerCallbackQuery(call.id, { text: "❌ لمشتركي VIP فقط!", show_alert: true });
      }
      return bot.answerCallbackQuery(call.id, {
        text: "ℹ️ اختر ملفك من قسم (ملفاتي) لتشغيله أو فحصه أو إصلاحه.",
        show_alert: true,
      });
    }

    if (data === "nav_wallet") {
      const u = users[String(uid)] || {};
      const vip = is_user_pro(uid);
      let exp = "لا يوجد";
      if (vip) {
        const eVal = u.expiry;
        if (eVal === "LIFETIME" || eVal === 0 || eVal === "0") exp = "دائم ♾";
        else if (eVal) exp = String(eVal);
      }
      const text =
        `💰 رصيدك الحالي: <code>${u.points ?? 0}</code> نقطة | 💵 الرصيد المالي: <code>${u.balance ?? 0.0}</code> ₽\n` +
        `💎 الرتبة: ${vip ? "VIP 👑" : "مجاني 🆓"}\n` +
        `⏰ صلاحية VIP: ${exp}\n\n` +
        `💡 قاعدة الرصيد: لا يُخصم رصيدك أثناء التعليق والمراجعة؛ يُخصم فقط عند الاعتماد والتشغيل أو الاستلام، ويُسترجع تلقائياً عند فشل التشغيل.`;
      const kb = makeMarkup([btn("⎙● رجـــــوع ●⎙", "nav_main", null, "primary")], 1);
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      await send_msg(cid, deco("💼 محفظتي", text, firstNameRaw), kb, FIRE_EFFECT_ID);
      return;
    }

    if (data === "nav_help") {
      const text =
        "📖 <b>دليل الاستخدام الشامل</b>\n\n" +
        "1. <b>رفع الملفات:</b> يدعم البوت ملفات Python (.py) و PHP (.php) و JavaScript (.js) و HTML (.html/.htm).\n" +
        "2. <b>موافقة الأدمن:</b> يتم مراجعة واعتماد الملفات والمستخدمين من الأدمن (@Y_20_20).\n" +
        "3. <b>الإدارة والتيرمنال:</b> تحكم في التشغيل والإيقاف والتوكن والسجلات من قسم ملفاتي.";
      const kb = makeMarkup(
        [
          btn("👨‍💻 تواصل مع المطور", null, `tg://user?id=${ADMIN_ID}`, "primary"),
          btn("⎙● رجـــــوع ●⎙", "nav_main", null, "primary"),
        ],
        1
      );
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      await send_msg(cid, deco("📖 التعليمات", text, firstNameRaw), kb, FIRE_EFFECT_ID);
      return;
    }

    if (data === "nav_upload") {
      const u = users[String(uid)] || {};
      const stSettings = get_settings();
      const requiredPrice = stSettings.python_upload_price ?? 1.0;
      if ((u.points ?? 0) < requiredPrice && !is_user_pro(uid)) {
        return bot.answerCallbackQuery(call.id, {
          text: `❌ رصيدك لا يكفي لرفع ملف! السعر المطلوب: ${requiredPrice} نقطة.`,
          show_alert: true,
        });
      }
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      const m = await send_msg(
        cid,
        deco(
          "📤 إرسال الملف",
          `📥 أرسل ملفك (.py / .php / .js / .html / .htm):\n\n<i>⚠️ تنبيه: يتم تعليق الملف ومراجعته ولا يُفعّل إلا بعد موافقة الأدمن.</i>`,
          firstNameRaw
        ),
        cancel_kb(),
        FIRE_EFFECT_ID
      );
      save_message(cid, m.message_id);
      registerNextStepHandler(cid, (replyMsg) => upload_step(replyMsg, m.message_id));
      return;
    }

    if (data === "nav_files") {
      const files = read_json(FILES_DB);
      const uFiles = Object.entries(files).filter(([, f]) => Number(f.user_id) === Number(uid));
      if (!uFiles.length) {
        return bot.answerCallbackQuery(call.id, {
          text: "📂 لا توجد ملفات مرفوعة لديك حالياً!",
          show_alert: true,
        });
      }
      const rows = [];
      let activeCount = 0;
      for (const [fid, f] of uFiles) {
        let icon;
        if (f.status === "pending") {
          icon = "⏳ قيد المراجعة";
        } else {
          const running = Boolean(active_processes[fid] && active_processes[fid].exitCode === null);
          if (running && f.status === "active") activeCount++;
          icon = running ? "🟢 يعمل" : "🔴 متوقف";
        }
        const ft = f.type === "pro" ? "💎" : "🆓";
        rows.push(btn(`${icon} | ${ft} ${String(f.file_name || "?").slice(0, 25)}`, `manage_${fid}`, null, "primary"));
      }
      if (is_user_pro(uid)) {
        rows.push(btn("📦 تحميل كافة الملفات (ZIP)", "pro_download_all", null, "success"));
      }
      rows.push(btn("🔙 القائمة الرئيسية 🔙", "nav_main", null, "danger"));

      const text = `📊 إجمالي ملفاتك: ${uFiles.length}\n🟢 يعمل الآن: ${activeCount}`;
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      await send_msg(cid, deco("📁 ملفاتي", text, firstNameRaw), makeMarkup(rows, 1), FIRE_EFFECT_ID);
      return;
    }

    if (data.startsWith("manage_")) return file_panel(call, data.split("_", 2)[1]);
    if (data.startsWith("toggle_")) return toggle_file(call, data.split("_", 2)[1]);

    if (data.startsWith("delc_")) {
      const fid = data.split("_", 2)[1];
      const kb = makeMarkup(
        [
          btn("✅ نعم، احذف", `del_${fid}`, null, "danger"),
          btn("⎙● رجـــــوع ●⎙", `manage_${fid}`, null, "primary"),
        ],
        2
      );
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      await send_msg(cid, deco("🗑️ تأكيد الحذف", "هل أنت متأكد من رغبتك في حذف هذا الملف نهائياً؟", firstNameRaw), kb, FIRE_EFFECT_ID);
      return;
    }

    if (data.startsWith("del_")) return delete_file(call, data.split("_", 2)[1]);
    if (data.startsWith("dl_")) return download_file(call, data.split("_", 2)[1]);
    if (data.startsWith("term_") || data.startsWith("rterm_")) {
      return terminal(call, data.split("_", 2)[1]);
    }

    if (data.startsWith("inp_")) {
      const fid = data.split("_", 2)[1];
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      const m = await send_msg(
        cid,
        deco("⌨️ إدخال أمر", "اكتب الأمر أو النص المراد إرساله للسكريبت:", firstNameRaw),
        cancel_kb(`term_${fid}`),
        FIRE_EFFECT_ID
      );
      save_message(cid, m.message_id);
      registerNextStepHandler(cid, (replyMsg) => input_step(replyMsg, fid, m.message_id));
      return;
    }

    if (data.startsWith("chtoken_")) {
      const fid = data.split("_", 2)[1];
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      const m = await send_msg(
        cid,
        deco("🔑 تغيير التوكن", "أرسل التوكن الجديد للروبوت:", firstNameRaw),
        cancel_kb(`manage_${fid}`),
        FIRE_EFFECT_ID
      );
      save_message(cid, m.message_id);
      registerNextStepHandler(cid, (replyMsg) => token_step(replyMsg, fid, m.message_id));
      return;
    }

    if (data.startsWith("tokinfo_")) return token_info(call, data.split("_", 2)[1]);
    if (data.startsWith("fai_")) return cb_ai_repair_request(call);
    if (data.startsWith("faic_")) return cb_ai_repair_confirm(call);

    if (data.startsWith("faix_")) {
      await bot.answerCallbackQuery(call.id, { text: "❌ تم إلغاء طلب الإصلاح بواسطة الذكاء الاصطناعي." });
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      return;
    }

    if (data.startsWith("flogs_")) {
      const parts = data.split("_");
      if (parts.length >= 3) {
        const [, ownerId, tok] = parts;
        const files = read_json(FILES_DB);
        const matchedFid = Object.keys(files).find(
          (fid) => String(files[fid].user_id) === String(ownerId) && file_token(files[fid].file_name || "") === tok
        );
        if (matchedFid) {
          await terminal(call, matchedFid);
        } else {
          await bot.answerCallbackQuery(call.id, { text: "📄 راجع سجل التشغيل من قسم ملفاتي.", show_alert: true });
        }
      }
      return;
    }

    if (data.startsWith("frestart_")) {
      const parts = data.split("_");
      if (parts.length >= 3) {
        const [, ownerId, tok] = parts;
        const files = read_json(FILES_DB);
        const matchedFid = Object.keys(files).find(
          (fid) => String(files[fid].user_id) === String(ownerId) && file_token(files[fid].file_name || "") === tok
        );
        if (matchedFid) {
          stop_script(matchedFid);
          const okRun = start_script(matchedFid);
          await bot.answerCallbackQuery(call.id, {
            text: okRun ? "🔄 تمت إعادة التشغيل بنجاح!" : "❌ تعذّر إعادة التشغيل!",
            show_alert: true,
          });
        } else {
          await bot.answerCallbackQuery(call.id, { text: "❌ لم يتم العثور على الملف!", show_alert: true });
        }
      }
      return;
    }

    if (data === "nav_store") return store_view(call);
    if (data.startsWith("buy_")) return buy_confirm(call, data.split("_", 2)[1]);
    if (data.startsWith("ebuy_")) return buy_exec(call, data.split("_", 2)[1]);

    if (data === "nav_lib") {
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      const m = await send_msg(
        cid,
        deco("🛠 إدارة المكتبات", "اختر من قائمة المكتبات أو أرسل اسم المكتبة البرمجية لتثبيتها عبر pip:", firstNameRaw),
        lib_menu(),
        FIRE_EFFECT_ID
      );
      save_message(cid, m.message_id);
      registerNextStepHandler(cid, (replyMsg) => lib_step(replyMsg, m.message_id));
      return;
    }

    if (data === "nav_stats") {
      const files = read_json(FILES_DB);
      const u = users[String(uid)] || {};
      const uFiles = Object.values(files).filter((f) => Number(f.user_id) === Number(uid));
      const running = Object.entries(files).filter(
        ([fid, f]) => Number(f.user_id) === Number(uid) && active_processes[fid] && active_processes[fid].exitCode === null
      ).length;
      const vip = is_user_pro(uid);
      let exp = "لا يوجد";
      if (vip) {
        const eVal = u.expiry;
        if (eVal === "LIFETIME" || eVal === 0 || eVal === "0") {
          exp = "دائم ♾";
        } else if (eVal) {
          const ed = new Date(String(eVal).replace(" ", "T"));
          if (!Number.isNaN(ed.getTime())) {
            const remDays = Math.floor((ed.getTime() - Date.now()) / (1000 * 3600 * 24));
            exp = `${remDays} يوم متبقي`;
          } else {
            exp = String(eVal);
          }
        }
      }

      const text =
        `🆔 الآيدي: <code>${uid}</code>\n` +
        `🔗 المعرف: @${esc(u.username || "لا يوجد")}\n` +
        `📅 الانضمام: ${u.join_date || "اليوم"}\n\n` +
        `💎 الرتبة: ${vip ? "VIP 👑" : "مجاني 🆓"}\n` +
        `⏰ صلاحية VIP: ${exp}\n` +
        `💰 رصيد النقاط: <code>${u.points ?? 0}</code>\n\n` +
        `📁 ملفاتك: ${uFiles.length}\n` +
        `🟢 قيد التشغيل: ${running}`;

      const kb = makeMarkup(
        [
          btn("💼 محفظتي", "nav_wallet", null, "primary"),
          btn("⎙● رجـــــوع ●⎙", "nav_main", null, "primary"),
        ],
        1
      );
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      await send_msg(cid, deco("📊 حسابي", text, firstNameRaw), kb, FIRE_EFFECT_ID);
      return;
    }

    // ==================== مسارات الإدارة ====================
    if (data === "nav_admin" && is_admin(uid)) return admin_panel(call);
    if (data === "adm_users" && is_admin(uid)) return users_panel(call, 0);
    if (data.startsWith("userpage_") && is_admin(uid)) {
      return users_panel(call, Number(data.split("_", 2)[1] || 0));
    }
    if (data.startsWith("uctrl_") && is_admin(uid)) return user_panel(call, data.split("_", 2)[1]);
    if (data.startsWith("ban_") && is_admin(uid)) return ban_toggle(call, data.split("_", 2)[1]);

    if (data.startsWith("pro_") && is_admin(uid)) {
      const tuid = data.split("_", 2)[1];
      if (is_user_pro(Number(tuid))) {
        return pro_remove(call, tuid);
      }
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      const m = await send_msg(
        cid,
        deco("💎 منح VIP", "أرسل عدد الأيام (اكتب 0 للحصول على VIP دائم):", firstNameRaw),
        cancel_kb("cancel_admin"),
        FIRE_EFFECT_ID
      );
      save_message(cid, m.message_id);
      registerNextStepHandler(cid, (replyMsg) => pro_grant_step(replyMsg, tuid, m.message_id));
      return;
    }

    if (data === "adm_related_files" && is_admin(uid)) return pending_list(call);
    if (data.startsWith("vpend_") && is_admin(uid)) return admin_view_pending_file(call, data.split("_", 2)[1]);
    if (data.startsWith("vdl_") && is_admin(uid)) return admin_download_pending_file(call, data.split("_", 2)[1]);
    if (data.startsWith("vapprove_") && is_admin(uid)) return admin_approve_file(call, data.split("_", 2)[1]);
    if (data.startsWith("vdel_") && is_admin(uid)) return admin_delete_pending_file(call, data.split("_", 2)[1]);
    if (data === "adm_bot_manager" && is_admin(uid)) return bot_manager_panel(call);

    if (data.startsWith("botact_") && is_admin(uid)) {
      const parts = data.split("_");
      return handle_bot_action(call, parts[1], parts.slice(2).join("_"));
    }

    if (data === "adm_stats" && is_admin(uid)) return admin_stats_view(call);

    if (data === "adm_add_balance" && is_admin(uid)) {
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      const m = await send_msg(
        cid,
        deco("➕ إضافة رصيد", "أرسل آيدي المستخدم المراد إضافة الرصيد إليه:", firstNameRaw),
        cancel_kb("cancel_admin"),
        FIRE_EFFECT_ID
      );
      save_message(cid, m.message_id);
      registerNextStepHandler(cid, (replyMsg) => admin_add_balance_id_step(replyMsg, m.message_id));
      return;
    }

    if (data === "adm_deduct_balance" && is_admin(uid)) {
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      const m = await send_msg(
        cid,
        deco("➖ خصم رصيد", "أرسل آيدي المستخدم المراد خصم الرصيد منه:", firstNameRaw),
        cancel_kb("cancel_admin"),
        FIRE_EFFECT_ID
      );
      save_message(cid, m.message_id);
      registerNextStepHandler(cid, (replyMsg) => admin_deduct_balance_id_step(replyMsg, m.message_id));
      return;
    }

    if (data === "adm_ban_id" && is_admin(uid)) {
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      const m = await send_msg(
        cid,
        deco("🚫 حظر آيدي", "أرسل الآيدي (ID) المراد حظره نهائياً من استخدام البوت:", firstNameRaw),
        cancel_kb("cancel_admin"),
        FIRE_EFFECT_ID
      );
      save_message(cid, m.message_id);
      registerNextStepHandler(cid, (replyMsg) => admin_ban_id_step(replyMsg, m.message_id));
      return;
    }

    if (data === "adm_unban_id" && is_admin(uid)) {
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      const m = await send_msg(
        cid,
        deco("✅ إلغاء حظر آيدي", "أرسل الآيدي (ID) المراد فك الحظر عنه وإعادة تفعيل حسابه:", firstNameRaw),
        cancel_kb("cancel_admin"),
        FIRE_EFFECT_ID
      );
      save_message(cid, m.message_id);
      registerNextStepHandler(cid, (replyMsg) => admin_unban_id_step(replyMsg, m.message_id));
      return;
    }

    if (data === "adm_restart_all" && is_admin(uid)) {
      let restartedCount = 0;
      const files = read_json(FILES_DB);
      for (const [fid, fInfo] of Object.entries(files)) {
        if (fInfo.status === "active") {
          stop_script(fid);
          if (start_script(fid)) restartedCount++;
        }
      }
      await bot.answerCallbackQuery(call.id, {
        text: `🔄 تمت إعادة تشغيل جميع البوتات والملفات النشطة بنجاح (${restartedCount} بوت)!`,
        show_alert: true,
      });
      return admin_panel(call);
    }

    if (data === "adm_stop_all" && is_admin(uid)) {
      const stoppedCount = Object.keys(active_processes).length;
      for (const fid of Object.keys(active_processes)) {
        stop_script(fid);
      }
      await bot.answerCallbackQuery(call.id, {
        text: `⏹ تم إيقاف جميع البوتات والعمليات النشطة بنجاح (${stoppedCount} بوت)!`,
        show_alert: true,
      });
      return admin_panel(call);
    }

    if (data === "adm_sub_count" && is_admin(uid)) {
      return bot.answerCallbackQuery(call.id, {
        text: `👥 عدد المشتركين الإجمالي في البوت: ${Object.keys(users).length} مشترك`,
        show_alert: true,
      });
    }

    if (data === "adm_broadcast" && is_admin(uid)) {
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      const m = await send_msg(
        cid,
        deco("📢 إذاعة عامة", "أرسل الرسالة (نصوص، صور، ملفات) لإذاعتها لكافة المستخدمين:", firstNameRaw),
        cancel_kb("cancel_admin"),
        FIRE_EFFECT_ID
      );
      save_message(cid, m.message_id);
      registerNextStepHandler(cid, (replyMsg) => broadcast_step(replyMsg, m.message_id));
      return;
    }

    if (data === "adm_channels_broadcast" && is_admin(uid)) {
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      const m = await send_msg(
        cid,
        deco("📢 إذاعة للقنوات", "أرسل الرسالة للإذاعة في قنوات الاشتراك الإجباري:", firstNameRaw),
        cancel_kb("cancel_admin"),
        FIRE_EFFECT_ID
      );
      save_message(cid, m.message_id);
      registerNextStepHandler(cid, (replyMsg) => channels_broadcast_step(replyMsg, m.message_id));
      return;
    }

    if (data === "admin_maintenance_on" && is_admin(uid)) {
      const settings = get_settings();
      settings.bot_locked = true;
      save_settings(settings);
      await bot.answerCallbackQuery(call.id, {
        text: "🔒 تم تفعيل وضع الصيانة بنجاح وإغلاق البوت أمام المستخدمين!",
        show_alert: true,
      });
      return admin_panel(call);
    }

    if (data === "admin_maintenance_off" && is_admin(uid)) {
      const settings = get_settings();
      settings.bot_locked = false;
      save_settings(settings);
      await bot.answerCallbackQuery(call.id, {
        text: "🔓 تم إلغاء وضع الصيانة بنجاح وعمل البوت بكامل طاقته!",
        show_alert: true,
      });
      return admin_panel(call);
    }

    if (data === "adm_clean" && is_admin(uid)) {
      let cleanedCount = 0;
      try {
        for (const f of fs.readdirSync(LOGS_DIR)) {
          const p = path.join(LOGS_DIR, f);
          if (fs.statSync(p).isFile() && f !== "host.log") {
            fs.unlinkSync(p);
            cleanedCount++;
          }
        }
        for (const d of fs.readdirSync(ENV_DIR)) {
          const p = path.join(ENV_DIR, d);
          if (fs.statSync(p).isDirectory() && !Object.prototype.hasOwnProperty.call(active_processes, d)) {
            fs.rmSync(p, { recursive: true, force: true });
            cleanedCount++;
          }
        }
        for (const f of fs.readdirSync(DOWNLOAD_DIR)) {
          const p = path.join(DOWNLOAD_DIR, f);
          if (fs.statSync(p).isFile()) {
            fs.unlinkSync(p);
            cleanedCount++;
          }
        }
      } catch (err) {
        console.error("Clean error:", err);
      }
      await bot.answerCallbackQuery(call.id, {
        text: `🧹 تم تنظيف (${cleanedCount}) عنصر مؤقت مع الحفاظ على البيانات والملفات المشفرة.`,
        show_alert: true,
      });
      return admin_panel(call);
    }

    if (data === "adm_speedup" && is_admin(uid)) {
      if (global.gc) global.gc();
      await bot.answerCallbackQuery(call.id, {
        text: "🚀 تم تسريع البوت وتحسين استجابة المعالجات بنجاح!",
        show_alert: true,
      });
      return admin_panel(call);
    }

    if (data === "adm_admins" && is_admin(uid)) return admins_panel(call);

    if (data === "add_admin" && is_main_admin(uid)) {
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      const m = await send_msg(
        cid,
        deco("➕ إضافة أدمن", "أرسل آيدي المستخدم الجديد:", firstNameRaw),
        cancel_kb("cancel_admin"),
        FIRE_EFFECT_ID
      );
      save_message(cid, m.message_id);
      registerNextStepHandler(cid, (replyMsg) => add_admin_step(replyMsg, m.message_id));
      return;
    }

    if (data.startsWith("rmadmin_") && is_admin(uid)) {
      const aid = Number(data.split("_", 2)[1]);
      if (aid === ADMIN_ID) {
        return bot.answerCallbackQuery(call.id, {
          text: "❌ لا يمكن إزالة المالك الرئيسي!",
          show_alert: true,
        });
      }
      if (remove_admin(aid)) {
        await bot.answerCallbackQuery(call.id, { text: "✅ تم إزالة الأدمن بنجاح." });
        return admins_panel(call);
      }
    }

    if (data === "adm_channels" && is_admin(uid)) return channels_panel(call);

    if (data === "add_channel" && is_admin(uid)) {
      try {
        await bot.deleteMessage(cid, call.message.message_id);
      } catch (_) {}
      const m = await send_msg(
        cid,
        deco("📢 إضافة قناة", "أرسل معرف القناة (مثال: @ChannelName):", firstNameRaw),
        cancel_kb("cancel_admin"),
        FIRE_EFFECT_ID
      );
      save_message(cid, m.message_id);
      registerNextStepHandler(cid, (replyMsg) => add_channel_step(replyMsg, m.message_id));
      return;
    }

    if (data.startsWith("delch_") && is_admin(uid)) {
      return del_channel(call, Number(data.split("_", 2)[1]));
    }
  } catch (err) {
    console.error("Callback Error:", err);
  }
});

bot.on("message", async (msg) => {
  try {
    if (!msg || !msg.chat) return;
    if (consumeNextStepHandler(msg.chat.id, msg)) {
      return;
    }
  } catch (err) {
    console.error("Next step error:", err);
  }
});

// ==================== دوال الخطوات والإدارة والملفات والمتجر ====================
async function pro_grant_step(msg, tuid, promptId) {
  const uid = msg.from.id;
  if (is_cancelled(uid)) return clear_cancel(uid);
  await del_msg(msg.chat.id, promptId, msg.message_id);
  const firstNameRaw = msg.from.first_name || "مستخدم";

  if (!msg.text || !/^\d+$/.test(msg.text.trim())) {
    return send_msg(msg.chat.id, deco("❌ خطأ", "أدخل عدد أيام صحيح!", firstNameRaw), back_kb("nav_admin"), FIRE_EFFECT_ID);
  }

  const days = Number(msg.text.trim());
  const users = read_json(USERS_DB);
  const k = String(tuid);
  if (users[k]) {
    if (days === 0) {
      users[k].expiry = "LIFETIME";
    } else {
      const expDate = new Date(Date.now() + days * 24 * 3600 * 1000);
      const pad2 = (n) => String(n).padStart(2, "0");
      users[k].expiry = `${expDate.getFullYear()}-${pad2(expDate.getMonth() + 1)}-${pad2(expDate.getDate())} ${pad2(expDate.getHours())}:${pad2(expDate.getMinutes())}:${pad2(expDate.getSeconds())}`;
    }
    write_json(USERS_DB, users);
    try {
      await bot.sendMessage(
        Number(tuid),
        deco("💎 تم تفعيل VIP", `مبروك! تم تفعيل اشتراك VIP لحسابك لمدة ${days === 0 ? "دائم ♾" : `${days} يوم`}.`),
        { parse_mode: "HTML", message_effect_id: FIRE_EFFECT_ID }
      );
    } catch (_) {}
    await send_msg(
      msg.chat.id,
      deco("✅ تم بنجاح", `تم منح رتبة VIP للمستخدم <code>${tuid}</code> بنجاح.`, firstNameRaw),
      back_kb("nav_admin"),
      FIRE_EFFECT_ID
    );
  } else {
    await send_msg(
      msg.chat.id,
      deco("❌ خطأ", "المستخدم غير موجود في قاعدة البيانات!", firstNameRaw),
      back_kb("nav_admin"),
      FIRE_EFFECT_ID
    );
  }
}

function _get_ai_repair_file(call) {
  const parts = (call.data || "").split("_");
  if (parts.length >= 3) {
    const [, ownerId, token] = parts;
    const files = read_json(FILES_DB);
    for (const [fid, f] of Object.entries(files)) {
      if (String(f.user_id) === String(ownerId) && file_token(f.file_name || "") === token) {
        return [ownerId, f.file_name, fid];
      }
    }
  }
  return null;
}

async function cb_ai_repair_request(call) {
  const parsed = _get_ai_repair_file(call);
  if (!parsed) {
    return bot.answerCallbackQuery(call.id, {
      text: "❌ الملف غير موجود أو انتهت صلاحيته!",
      show_alert: true,
    });
  }
  const [ownerId, fileName] = parsed;
  const token = file_token(fileName);
  const markup = build_keyboard([
    [
      { text: "أوافق وأكمل", callback_data: `faic_${ownerId}_${token}`, style: "success" },
      { text: "إلغاء", callback_data: `faix_${ownerId}_${token}`, style: "danger" },
    ],
  ]);

  await bot.sendMessage(
    call.message.chat.id,
    `<blockquote><b>إصلاح وتعديل الملف بـ AI</b></blockquote>\n\n` +
      `<blockquote>لو كملت، هيتبعت محتوى <code>${escapeHtml(fileName)}</code> إلى خدمة ` +
      `<code>ptero.pro</code> الخارجية لتحليله. الخدمة خارجية وممكن تتغير أو تتوقف. ` +
      `الملف الأصلي مش هيتغيّر ومش هيشتغل تلقائيًا؛ هتستلم نسخة تراجعها بنفسك.</blockquote>\n\n` +
      `<blockquote>اضغط موافقة لو حابب تكمل.</blockquote>`,
    {
      parse_mode: "HTML",
      reply_markup: markup,
      message_effect_id: FIRE_EFFECT_ID,
    }
  );
  await bot.answerCallbackQuery(call.id);
}

async function cb_ai_repair_confirm(call) {
  const parsed = _get_ai_repair_file(call);
  if (!parsed) {
    return bot.answerCallbackQuery(call.id, {
      text: "❌ حدث خطأ، لم يتم العثور على الملف!",
      show_alert: true,
    });
  }
  const [, fileName, fid] = parsed;
  const content = load_encrypted_file(fid);
  if (!content) {
    return bot.answerCallbackQuery(call.id, {
      text: "❌ تعذر قراءة محتوى الملف!",
      show_alert: true,
    });
  }

  await bot.answerCallbackQuery(call.id, { text: "⏳ جاري إرسال الكود للذكاء الاصطناعي للمعالجة..." });
  const msgWait = await send_msg(
    call.message.chat.id,
    deco(
      "🤖 جاري الإصلاح",
      "⏳ يتم الآن تحليل الكود وإصلاح المشاكل عبر محرك الذكاء الاصطناعي المتطور...",
      call.from.first_name || "مستخدم"
    ),
    null,
    FIRE_EFFECT_ID
  );

  try {
    const fixedCode = await repair_source(
      content,
      "قم بفحص وإصلاح هذا السكريبت وتصحيح أي أخطاء برمجية أو مسارات خاطئة فيه",
      fileName
    );
    if (!fixedCode) {
      await bot.editMessageText("❌ لم يتم استلام رد صالح من خدمة الذكاء الاصطناعي.", {
        chat_id: call.message.chat.id,
        message_id: msgWait.message_id,
        parse_mode: "HTML",
      });
      return;
    }

    const fixedFilename = `fixed_${fileName}`;
    const fixedPath = path.join(DOWNLOAD_DIR, fixedFilename);
    fs.writeFileSync(fixedPath, fixedCode, "utf8");

    await bot.sendDocument(call.message.chat.id, fixedPath, {
      caption: `🛠 النسخة المصححة والمعدلة لملف: ${fileName}`,
      message_effect_id: FIRE_EFFECT_ID,
    });

    try {
      fs.unlinkSync(fixedPath);
      await bot.deleteMessage(call.message.chat.id, msgWait.message_id);
    } catch (_) {}
  } catch (err) {
    console.error("AI Repair Error:", err);
    await bot.answerCallbackQuery(call.id, {
      text: "❌ حدث خطأ أثناء عملية المعالجة بالذكاء الاصطناعي!",
      show_alert: true,
    });
  }
}

async function upload_step(msg, promptId) {
  const uid = msg.from.id;
  if (is_cancelled(uid)) return clear_cancel(uid);
  await del_msg(msg.chat.id, promptId, msg.message_id);
  const firstNameRaw = msg.from.first_name || "مستخدم";

  if (!msg.document) {
    return send_msg(msg.chat.id, deco("❌ خطأ", "يجب إرسال ملف مستند (.py / .php / .js / .html / .htm)!", firstNameRaw), back_kb("nav_main"), FIRE_EFFECT_ID);
  }

  const fname = msg.document.file_name || "";
  const ext = path.extname(fname).toLowerCase();
  if (![".py", ".php", ".js", ".html", ".htm"].includes(ext)) {
    return send_msg(msg.chat.id, deco("❌ خطأ", "يُسمح فقط بملفات Python (.py) و PHP (.php) و JS (.js) و HTML (.html/.htm)!", firstNameRaw), back_kb("nav_main"), FIRE_EFFECT_ID);
  }

  const stSettings = get_settings();
  const requiredPrice = stSettings.python_upload_price ?? 1.0;
  const users = read_json(USERS_DB);
  const uObj = users[String(uid)] || { points: 0, balance: 0 };

  if ((uObj.points ?? 0) < requiredPrice && !is_user_pro(uid)) {
    return send_msg(
      msg.chat.id,
      deco("❌ خطأ", `رصيدك الحالي (${uObj.points ?? 0}) لا يكفي لرفع ملف! السعر المطلوب: ${requiredPrice} نقطة.`, firstNameRaw),
      back_kb("nav_main"),
      FIRE_EFFECT_ID
    );
  }

  const waitMsg = await send_msg(msg.chat.id, deco("⏳ فحص وتشفيـر", "جاري تحميل وفحص وتشفير الملف وحفظه للمراجعة...", firstNameRaw), null, FIRE_EFFECT_ID);
  const fid = gen_id();
  const rawFilePath = path.join(BASE_DIR, `${fid}_${sanitizeFilename(fname)}`);
  const downloadedPath = await bot.downloadFile(msg.document.file_id, path.dirname(rawFilePath));
  if (downloadedPath !== rawFilePath) {
    fs.renameSync(downloadedPath, rawFilePath);
  }

  const content = fs.readFileSync(rawFilePath, "utf8");
  try {
    fs.unlinkSync(rawFilePath);
  } catch (_) {}

  const [isSafe, reason] = scan_code_security(content);
  if (!isSafe) {
    await del_msg(msg.chat.id, waitMsg.message_id);
    return send_msg(msg.chat.id, deco("🛑 حظر أمني", reason, firstNameRaw), back_kb("nav_main"), FIRE_EFFECT_ID);
  }

  const vtOk = await scan_with_virustotal(content, fname);
  if (!vtOk) {
    await del_msg(msg.chat.id, waitMsg.message_id);
    return send_msg(msg.chat.id, deco("🛑 حظر VirusTotal", "تم رفض الملف لوجود برمجيات ضارة أو مشبوهة في الفحص!", firstNameRaw), back_kb("nav_main"), FIRE_EFFECT_ID);
  }

  const fileType = ext === ".js" ? "javascript" : ext === ".php" ? "php" : ext.startsWith(".ht") ? "html" : "python";
  const metadataBlock = generatePixelEncodingBlock(uid, fid, fileType);
  const finalContent = metadataBlock + content;

  if (!save_encrypted_file(fid, finalContent, uid)) {
    await del_msg(msg.chat.id, waitMsg.message_id);
    return send_msg(msg.chat.id, deco("❌ خطأ", "حدث خطأ أثناء تشفير الملف!", firstNameRaw), back_kb("nav_main"), FIRE_EFFECT_ID);
  }

  const files = read_json(FILES_DB);
  files[fid] = {
    user_id: uid,
    file_name: fname,
    file_type: fileType,
    status: "pending",
    type: is_user_pro(uid) ? "pro" : "free",
    price_paid: is_user_pro(uid) ? 0 : requiredPrice,
    upload_date: new Date().toISOString().slice(0, 19).replace("T", " "),
  };
  write_json(FILES_DB, files);

  await addBot(uid, fname, path.join(ENCRYPTED_DIR, `${fid}.enc`), fileType, null);
  await addFileLog(uid, fname, "uploaded_pending_admin_approval");

  await del_msg(msg.chat.id, waitMsg.message_id);

  try {
    await bot.sendMessage(
      ADMIN_ID,
      `📥 <b>ملف جديد بانتظار الموافقة:</b>\n\n` +
        `👤 المستخدم: <code>${uid}</code>\n` +
        `📄 الملف: <code>${escapeHtml(fname)}</code>\n` +
        `🧩 النوع: <code>${fileType}</code>\n` +
        `🆔 المعرف: <code>${fid}</code>`,
      {
        parse_mode: "HTML",
        reply_markup: build_keyboard([
          [
            { text: "✅ موافقة وتفعيل", callback_data: `vapprove_${fid}`, style: "success" },
            { text: "❌ حذف ورفض", callback_data: `vdel_${fid}`, style: "danger" },
          ],
        ]),
      }
    );
  } catch (_) {}

  await send_msg(
    msg.chat.id,
    deco(
      "⏳ قيد مراجعة الأدمن",
      `تم استلام وفحص وتشفير الملف <code>${escapeHtml(fname)}</code> بنجاح!\n` +
        `لن يتم تفعيله أو تشغيله أو خصم الرصيد إلا بعد موافقة الأدمن (@Y_20_20).`,
      firstNameRaw
    ),
    back_kb("nav_main"),
    FIRE_EFFECT_ID
  );
}

async function file_panel(call, fid) {
  const files = read_json(FILES_DB);
  const f = files[fid];
  if (!f) {
    return bot.answerCallbackQuery(call.id, { text: "❌ الملف غير موجود!", show_alert: true });
  }
  const running = Boolean(active_processes[fid] && active_processes[fid].exitCode === null);
  const statusLabel = f.status === "pending" ? "⏳ بانتظار موافقة الأدمن" : running ? "🟢 يعمل" : "🔴 متوقف";
  const text =
    `📄 الملف: <code>${escapeHtml(f.file_name)}</code>\n` +
    `🧩 النوع: <code>${f.file_type || "python"}</code>\n` +
    `📊 الحالة: <b>${statusLabel}</b>\n` +
    `📅 تاريخ الرفع: <code>${f.upload_date || "—"}</code>`;

  const kb = makeMarkup(
    [
      btn(running ? "⏹ إيقاف" : "▶️ تشغيل", `toggle_${fid}`, null, running ? "danger" : "success"),
      btn("💻 التيرمنال والسجل", `term_${fid}`, null, "primary"),
      btn("🔑 تغيير التوكن", `chtoken_${fid}`, null, "primary"),
      btn("📥 تحميل الملف", `dl_${fid}`, null, "primary"),
      btn("🗑️ حذف الملف", `delc_${fid}`, null, "danger"),
      btn("🔙 ملفاتي", "nav_files", null, "primary"),
    ],
    2
  );

  try {
    await bot.deleteMessage(call.message.chat.id, call.message.message_id);
  } catch (_) {}
  await send_msg(call.message.chat.id, deco("⚙️ إدارة الملف", text, call.from.first_name || "مستخدم"), kb, FIRE_EFFECT_ID);
}

async function toggle_file(call, fid) {
  const files = read_json(FILES_DB);
  const f = files[fid];
  if (!f) {
    return bot.answerCallbackQuery(call.id, { text: "❌ الملف غير موجود!", show_alert: true });
  }
  if (f.status !== "active" && !is_admin(call.from.id)) {
    return bot.answerCallbackQuery(call.id, {
      text: "⏳ الملف بانتظار موافقة الأدمن (@Y_20_20) قبل التشغيل!",
      show_alert: true,
    });
  }

  const running = Boolean(active_processes[fid] && active_processes[fid].exitCode === null);
  if (running) {
    stop_script(fid);
    await bot.answerCallbackQuery(call.id, { text: "⏹ تم إيقاف الملف بنجاح!" });
  } else {
    const ok = start_script(fid);
    await bot.answerCallbackQuery(call.id, {
      text: ok ? "▶️ تم تشغيل الملف بنجاح!" : "❌ تعذر تشغيل الملف!",
      show_alert: !ok,
    });
  }
  return file_panel(call, fid);
}

async function delete_file(call, fid) {
  stop_script(fid);
  const files = read_json(FILES_DB);
  if (files[fid]) {
    delete files[fid];
    write_json(FILES_DB, files);
  }
  const encPath = path.join(ENCRYPTED_DIR, `${fid}.enc`);
  if (fs.existsSync(encPath)) {
    try {
      fs.unlinkSync(encPath);
    } catch (_) {}
  }
  await bot.answerCallbackQuery(call.id, { text: "🗑️ تم حذف الملف بنجاح!" });
  const u = read_json(USERS_DB)[String(call.from.id)] || {};
  try {
    await bot.deleteMessage(call.message.chat.id, call.message.message_id);
  } catch (_) {}
  await send_msg(
    call.message.chat.id,
    deco("🏠 القائمة الرئيسية", getMainWelcomeText(call.message.chat.id, call.from.first_name || "مستخدم", u)),
    main_kb(call.from.id),
    FIRE_EFFECT_ID
  );
}

async function download_file(call, fid) {
  if (!verify_file_access(fid, call.from.id)) {
    return bot.answerCallbackQuery(call.id, { text: "❌ غير مصرح لك بتحميل هذا الملف!", show_alert: true });
  }
  const files = read_json(FILES_DB);
  const f = files[fid];
  const content = load_encrypted_file(fid);
  if (!f || !content) {
    return bot.answerCallbackQuery(call.id, { text: "❌ الملف غير متاح!", show_alert: true });
  }
  const tempPath = path.join(DOWNLOAD_DIR, sanitizeFilename(f.file_name || `${fid}.py`));
  fs.writeFileSync(tempPath, content, "utf8");
  await bot.sendDocument(call.message.chat.id, tempPath, {
    caption: `📥 ملفك: ${f.file_name}`,
    message_effect_id: FIRE_EFFECT_ID,
  });
  try {
    fs.unlinkSync(tempPath);
  } catch (_) {}
  await bot.answerCallbackQuery(call.id, { text: "✅ تم إرسال الملف!" });
}

async function terminal(call, fid) {
  const files = read_json(FILES_DB);
  const f = files[fid];
  if (!f) {
    return bot.answerCallbackQuery(call.id, { text: "❌ الملف غير موجود!", show_alert: true });
  }
  const logPath = path.join(LOGS_DIR, `${fid}.log`);
  let logsText = "لا توجد سجلات بعد.";
  if (fs.existsSync(logPath)) {
    const raw = fs.readFileSync(logPath, "utf8");
    logsText = raw.slice(-2500) || logsText;
  }
  const text =
    `💻 <b>التيرمنال وسجل التشغيل:</b> <code>${escapeHtml(f.file_name)}</code>\n\n` +
    `<pre><code>${_esc(logsText)}</code></pre>`;
  const kb = makeMarkup(
    [
      btn("⌨️ إرسال أمر", `inp_${fid}`, null, "success"),
      btn("🔄 تحديث", `rterm_${fid}`, null, "primary"),
      btn("🔙 إدارة الملف", `manage_${fid}`, null, "danger"),
    ],
    2
  );
  try {
    await bot.deleteMessage(call.message.chat.id, call.message.message_id);
  } catch (_) {}
  await send_msg(call.message.chat.id, text, kb, FIRE_EFFECT_ID);
}

async function input_step(msg, fid, promptId) {
  await del_msg(msg.chat.id, promptId, msg.message_id);
  const cmd = String(msg.text || "").trim();
  const sent = write_proc(fid, cmd);
  const kb = makeMarkup([btn("🔙 العودة للتيرمنال", `term_${fid}`, null, "primary")], 1);
  await send_msg(
    msg.chat.id,
    deco("⌨️ نتيجة الإرسال", sent ? `تم إرسال الأمر: <code>${escapeHtml(cmd)}</code>` : "⚠️ العملية غير نشطة حالياً."),
    kb,
    FIRE_EFFECT_ID
  );
}

async function token_step(msg, fid, promptId) {
  await del_msg(msg.chat.id, promptId, msg.message_id);
  const newToken = String(msg.text || "").trim();
  if (!newToken) {
    return send_msg(msg.chat.id, deco("❌ خطأ", "التوكن لا يمكن أن يكون فارغاً!"), back_kb(`manage_${fid}`), FIRE_EFFECT_ID);
  }
  const files = read_json(FILES_DB);
  const f = files[fid];
  const content = load_encrypted_file(fid);
  if (f && content) {
    const [patched] = patchTokenInSource(content, newToken);
    save_encrypted_file(fid, patched, f.user_id);
    f.bot_token = newToken;
    write_json(FILES_DB, files);
  }
  const kb = makeMarkup([btn("🔙 إدارة الملف", `manage_${fid}`, null, "primary")], 1);
  await send_msg(msg.chat.id, deco("✅ تم التحديث", "تم تحديث التوكن داخل الملف بنجاح."), kb, FIRE_EFFECT_ID);
}

async function token_info(call, fid) {
  const files = read_json(FILES_DB);
  const f = files[fid];
  await bot.answerCallbackQuery(call.id, {
    text: f?.bot_token ? `🔑 التوكن المسجل: ${f.bot_token}` : "ℹ️ لا يوجد توكن مسجل مسبقاً.",
    show_alert: true,
  });
}

async function store_view(call) {
  const store = read_json(STORE_DB);
  const items = Object.entries(store);
  if (!items.length) {
    return bot.answerCallbackQuery(call.id, { text: "🛒 المتجر فارغ حالياً!", show_alert: true });
  }
  const rows = items.map(([sid, item]) =>
    btn(`🛒 ${item.title || sid} — ${item.price || 0} نقطة`, `buy_${sid}`, null, "primary")
  );
  rows.push(btn("🔙 رجوع", "nav_main", null, "danger"));
  try {
    await bot.deleteMessage(call.message.chat.id, call.message.message_id);
  } catch (_) {}
  await send_msg(call.message.chat.id, deco("🛒 المتجر البرمجي", "اختر السكريبت أو الأداة المطلوبة:"), makeMarkup(rows, 1), FIRE_EFFECT_ID);
}

async function buy_confirm(call, sid) {
  const store = read_json(STORE_DB);
  const item = store[sid];
  if (!item) {
    return bot.answerCallbackQuery(call.id, { text: "❌ العنصر غير موجود!", show_alert: true });
  }
  const kb = makeMarkup(
    [
      btn("✅ تأكيد الشراء", `ebuy_${sid}`, null, "success"),
      btn("🔙 رجوع للمتجر", "nav_store", null, "danger"),
    ],
    2
  );
  try {
    await bot.deleteMessage(call.message.chat.id, call.message.message_id);
  } catch (_) {}
  await send_msg(
    call.message.chat.id,
    deco("🛍️ تأكيد الشراء", `العنصر: <b>${escapeHtml(item.title || sid)}</b>\nالسعر: <code>${item.price || 0}</code> نقطة`),
    kb,
    FIRE_EFFECT_ID
  );
}

async function buy_exec(call, sid) {
  const store = read_json(STORE_DB);
  const item = store[sid];
  if (!item) {
    return bot.answerCallbackQuery(call.id, { text: "❌ العنصر غير موجود!", show_alert: true });
  }
  const price = Number(item.price || 0);
  const users = read_json(USERS_DB);
  const u = users[String(call.from.id)] || { points: 0 };
  if ((u.points ?? 0) < price && !is_user_pro(call.from.id)) {
    return bot.answerCallbackQuery(call.id, { text: "❌ رصيد النقاط غير كافٍ!", show_alert: true });
  }
  if (!is_user_pro(call.from.id)) {
    u.points = Number(u.points || 0) - price;
    users[String(call.from.id)] = u;
    write_json(USERS_DB, users);
  }
  record_purchase_tx(call.from.id, item.title || sid, price, "paid");
  await bot.answerCallbackQuery(call.id, { text: "✅ تم الشراء بنجاح!", show_alert: true });
  return store_view(call);
}

async function install_lib_step(msg) {
  const libs = String(msg.text || "").trim().split(/\s+/).filter(Boolean);
  if (!libs.length) return bot.sendMessage(msg.chat.id, "❌ أدخل اسم مكتبة واحدة على الأقل.");
  execFile(PYTHON_BIN, ["-m", "pip", "install", "--target", DEPS_CACHE_DIR, ...libs], { timeout: 60000 }, async (err, stdout, stderr) => {
    await bot.sendMessage(
      msg.chat.id,
      err
        ? `❌ فشل التثبيت:\n<pre><code>${_esc(stderr || err.message)}</code></pre>`
        : `✅ تم التثبيت بنجاح:\n<pre><code>${_esc(stdout || libs.join(", "))}</code></pre>`,
      { parse_mode: "HTML" }
    );
  });
}

async function remove_lib_step(msg) {
  const libs = String(msg.text || "").trim().split(/\s+/).filter(Boolean);
  if (!libs.length) return bot.sendMessage(msg.chat.id, "❌ أدخل اسم المكتبة.");
  execFile(PYTHON_BIN, ["-m", "pip", "uninstall", "-y", ...libs], { timeout: 60000 }, async (err, stdout) => {
    await bot.sendMessage(
      msg.chat.id,
      err ? `❌ تعذر الإزالة: ${_esc(err.message)}` : `✅ تمت الإزالة:\n<pre><code>${_esc(stdout)}</code></pre>`,
      { parse_mode: "HTML" }
    );
  });
}

async function scan_file_step(msg) {
  const targetName = sanitizeFilename(msg.text || "");
  const fullPath = path.join(UPLOAD_FOLDER, targetName);
  if (!targetName || !fs.existsSync(fullPath)) {
    return bot.sendMessage(msg.chat.id, "❌ الملف غير موجود.");
  }
  const content = fs.readFileSync(fullPath, "utf8");
  const res = security_scan_content(content);
  await bot.sendMessage(
    msg.chat.id,
    `🔍 نتيجة فحص <code>${escapeHtml(targetName)}</code>:\n` +
      `الأمان: ${res.safe ? "✅ آمن" : "⚠️ تحذيرات"}\n` +
      `نسبة الخطورة: <code>${res.risk}</code>`,
    { parse_mode: "HTML" }
  );
}

async function lib_step(msg, promptId) {
  await del_msg(msg.chat.id, promptId, msg.message_id);
  await install_lib_step(msg);
}

// ==================== لوحة الأدمن وإدارة المستخدمين والملفات المعلقة ====================
async function admin_panel(call) {
  const uid = call.from.id;
  if (!is_admin(uid)) {
    return bot.answerCallbackQuery(call.id, { text: "❌ صلاحيات الأدمن فقط!", show_alert: true });
  }
  const users = read_json(USERS_DB);
  const files = read_json(FILES_DB);
  const settings = get_settings();
  const pendingBotsList = await getPendingBots();
  const pendingSitesList = await getPendingSites();

  const text =
    `⚙️ <b>لوحة إدارة النظام والاستضافة</b>\n\n` +
    `👥 إجمالي المستخدمين: <code>${Object.keys(users).length}</code>\n` +
    `📁 إجمالي الملفات: <code>${Object.keys(files).length}</code>\n` +
    `⏳ بوتات معلقة: <code>${pendingBotsList.length}</code> | مواقع معلقة: <code>${pendingSitesList.length}</code>\n` +
    `💾 السعة الكلية: <code>${STORAGE_CAPACITY_GB.toLocaleString()} GB</code>\n` +
    `🔒 وضع الصيانة: <b>${settings.bot_locked ? "مفعّل 🔒" : "معطّل 🔓"}</b>`;

  const kb = makeMarkup(
    [
      btn("⏳ الملفات والموافقات", "adm_related_files", null, "warning"),
      btn("👥 المستخدمون", "adm_users", null, "primary"),
      btn("🤖 إدارة البوتات", "adm_bot_manager", null, "primary"),
      btn("💻 حالة السيرفر", "admin_system_status", null, "primary"),
      btn("➕ إضافة رصيد", "adm_add_balance", null, "success"),
      btn("➖ خصم رصيد", "adm_deduct_balance", null, "danger"),
      btn("🚫 حظر آيدي", "adm_ban_id", null, "danger"),
      btn("✅ فك حظر آيدي", "adm_unban_id", null, "success"),
      btn("🔄 تشغيل الكل", "adm_restart_all", null, "success"),
      btn("⏹ إيقاف الكل", "adm_stop_all", null, "danger"),
      btn("📢 إذاعة عامة", "adm_broadcast", null, "primary"),
      btn("📢 إذاعة للقنوات", "adm_channels_broadcast", null, "primary"),
      btn(settings.bot_locked ? "🔓 فتح البوت" : "🔒 إغلاق البوت", settings.bot_locked ? "admin_maintenance_off" : "admin_maintenance_on", null, "warning"),
      btn("🧹 تنظيف المؤقتات", "adm_clean", null, "primary"),
      btn("🚀 تسريع البوت", "adm_speedup", null, "success"),
      btn("👮 المشرفون", "adm_admins", null, "primary"),
      btn("📢 القنوات", "adm_channels", null, "primary"),
      btn("📊 الإحصائيات", "adm_stats", null, "primary"),
      btn("🔙 القائمة الرئيسية", "nav_main", null, "danger"),
    ],
    2
  );

  try {
    await bot.deleteMessage(call.message.chat.id, call.message.message_id);
  } catch (_) {}
  await send_msg(call.message.chat.id, deco("⚙️ لوحة الإدارة", text, call.from.first_name || "أدمن"), kb, FIRE_EFFECT_ID);
}

async function users_panel(call, page = 0) {
  const users = read_json(USERS_DB);
  const entries = Object.entries(users);
  const pageSize = 8;
  const slice = entries.slice(page * pageSize, page * pageSize + pageSize);
  const rows = slice.map(([idStr, u]) =>
    btn(`${u.approved ? "✅" : "⏳"} ${u.first_name || idStr} (${idStr})`, `uctrl_${idStr}`, null, "primary")
  );
  if ((page + 1) * pageSize < entries.length) {
    rows.push(btn("➡️ التالي", `userpage_${page + 1}`, null, "primary"));
  }
  if (page > 0) {
    rows.push(btn("⬅️ السابق", `userpage_${page - 1}`, null, "primary"));
  }
  rows.push(btn("🔙 لوحة الإدارة", "nav_admin", null, "danger"));
  try {
    await bot.deleteMessage(call.message.chat.id, call.message.message_id);
  } catch (_) {}
  await send_msg(call.message.chat.id, deco("👥 إدارة المستخدمين", `العدد الكلي: ${entries.length}`), makeMarkup(rows, 1), FIRE_EFFECT_ID);
}

async function user_panel(call, tuid) {
  const users = read_json(USERS_DB);
  const u = users[String(tuid)] || {};
  const text =
    `👤 المستخدم: <code>${tuid}</code>\n` +
    `الاسم: <b>${escapeHtml(u.first_name || "مستخدم")}</b>\n` +
    `الموافقة: <b>${u.approved ? "معتمد ✅" : "بانتظار الموافقة ⏳"}</b>\n` +
    `النقاط: <code>${u.points ?? 0}</code>\n` +
    `الحظر: <b>${u.is_banned === 1 ? "محظور 🚫" : "نشط ✅"}</b>`;

  const kb = makeMarkup(
    [
      btn(u.is_banned === 1 ? "✅ فك الحظر" : "🚫 حظر", `ban_${tuid}`, null, "danger"),
      btn(is_user_pro(Number(tuid)) ? "❌ إزالة VIP" : "💎 منح VIP", `pro_${tuid}`, null, "success"),
      btn("🔙 المستخدمون", "adm_users", null, "primary"),
    ],
    2
  );
  try {
    await bot.deleteMessage(call.message.chat.id, call.message.message_id);
  } catch (_) {}
  await send_msg(call.message.chat.id, deco("👤 تحكم بالمستخدم", text), kb, FIRE_EFFECT_ID);
}

async function ban_toggle(call, tuid) {
  const users = read_json(USERS_DB);
  const k = String(tuid);
  if (users[k]) {
    users[k].is_banned = users[k].is_banned === 1 ? 0 : 1;
    write_json(USERS_DB, users);
  }
  await bot.answerCallbackQuery(call.id, { text: "✅ تم تحديث حالة الحظر!" });
  return user_panel(call, tuid);
}

async function pro_remove(call, tuid) {
  const users = read_json(USERS_DB);
  const k = String(tuid);
  if (users[k]) {
    users[k].expiry = null;
    write_json(USERS_DB, users);
  }
  await bot.answerCallbackQuery(call.id, { text: "✅ تم إزالة اشتراك VIP!" });
  return user_panel(call, tuid);
}

async function pending_list(call) {
  const files = read_json(FILES_DB);
  const pendingEntries = Object.entries(files).filter(([, f]) => f.status === "pending");
  const pendingBots = await getPendingBots();
  const pendingSites = await getPendingSites();

  const rows = pendingEntries.map(([fid, f]) =>
    btn(`⏳ ${f.file_name} (uid:${f.user_id})`, `vpend_${fid}`, null, "warning")
  );
  for (const bRow of pendingBots) {
    rows.push(btn(`🤖 بوت #${bRow.id}: ${bRow.file_name}`, `vpend_bot_${bRow.id}`, null, "primary"));
  }
  for (const sRow of pendingSites) {
    rows.push(btn(`🌐 موقع #${sRow.id}: ${sRow.file_name}`, `vpend_site_${sRow.id}`, null, "primary"));
  }
  rows.push(btn("🔙 لوحة الإدارة", "nav_admin", null, "danger"));

  try {
    await bot.deleteMessage(call.message.chat.id, call.message.message_id);
  } catch (_) {}
  await send_msg(
    call.message.chat.id,
    deco("⏳ الملفات والطلبات المعلقة", `عدد العناصر المعلقة: ${rows.length - 1}`),
    makeMarkup(rows, 1),
    FIRE_EFFECT_ID
  );
}

async function admin_view_pending_file(call, fid) {
  if (fid.startsWith("bot_")) {
    const bId = Number(fid.slice(4));
    const bRow = await getBotById(bId);
    if (!bRow) return bot.answerCallbackQuery(call.id, { text: "❌ غير موجود!", show_alert: true });
    const kb = pendingBotReviewKeyboard(bId);
    kb.inline_keyboard.push([btn("🔙 رجوع", "adm_related_files", null, "primary")]);
    return bot.sendMessage(call.message.chat.id, `🤖 طلب بوت #${bId}\nالملف: <code>${escapeHtml(bRow.file_name)}</code>\nالمستخدم: <code>${bRow.user_id}</code>`, { parse_mode: "HTML", reply_markup: kb });
  }
  if (fid.startsWith("site_")) {
    const sId = Number(fid.slice(5));
    const sRow = await getSiteById(sId);
    if (!sRow) return bot.answerCallbackQuery(call.id, { text: "❌ غير موجود!", show_alert: true });
    const kb = pendingSiteReviewKeyboard(sId);
    kb.inline_keyboard.push([btn("🔙 رجوع", "adm_related_files", null, "primary")]);
    return bot.sendMessage(call.message.chat.id, `🌐 طلب موقع #${sId}\nالملف: <code>${escapeHtml(sRow.file_name)}</code>\nالرابط: ${escapeHtml(sRow.site_url || "")}`, { parse_mode: "HTML", reply_markup: kb });
  }

  const files = read_json(FILES_DB);
  const f = files[fid];
  if (!f) return bot.answerCallbackQuery(call.id, { text: "❌ الملف غير موجود!", show_alert: true });
  const text = `📄 الملف: <code>${escapeHtml(f.file_name)}</code>\n👤 المستخدم: <code>${f.user_id}</code>\nالحالة: <code>${f.status}</code>`;
  const kb = makeMarkup(
    [
      btn("✅ موافقة وتفعيل", `vapprove_${fid}`, null, "success"),
      btn("📥 تحميل", `vdl_${fid}`, null, "primary"),
      btn("🗑️ حذف ورفض", `vdel_${fid}`, null, "danger"),
      btn("🔙 رجوع", "adm_related_files", null, "primary"),
    ],
    2
  );
  try {
    await bot.deleteMessage(call.message.chat.id, call.message.message_id);
  } catch (_) {}
  await send_msg(call.message.chat.id, deco("🔍 مراجعة ملف معلق", text), kb, FIRE_EFFECT_ID);
}

async function admin_download_pending_file(call, fid) {
  return download_file(call, fid);
}

async function admin_approve_file(call, fid) {
  const files = read_json(FILES_DB);
  const f = files[fid];
  if (!f) return bot.answerCallbackQuery(call.id, { text: "❌ الملف غير موجود!", show_alert: true });

  const ownerId = f.user_id;
  const users = read_json(USERS_DB);
  const u = users[String(ownerId)] || { points: 0, approved: false };
  const cost = Number(f.price_paid || 0);

  if (!is_user_pro(ownerId) && cost > 0) {
    if ((u.points ?? 0) < cost) {
      return bot.answerCallbackQuery(call.id, { text: "❌ رصيد المستخدم غير كافٍ للخصم!", show_alert: true });
    }
    u.points = Number(u.points || 0) - cost;
  }
  u.approved = true;
  users[String(ownerId)] = u;
  write_json(USERS_DB, users);
  await setUserApproval(ownerId, true);

  f.status = "active";
  write_json(FILES_DB, files);
  start_script(fid);

  try {
    await bot.sendMessage(
      Number(ownerId),
      `✅ تمت الموافقة على حسابك وملفك <code>${escapeHtml(f.file_name)}</code> وتم تفعيله وتشغيله بنجاح!`,
      { parse_mode: "HTML", message_effect_id: FIRE_EFFECT_ID }
    );
  } catch (_) {}

  await bot.answerCallbackQuery(call.id, { text: "✅ تمت الموافقة والتفعيل!", show_alert: true });
  return pending_list(call);
}

async function admin_delete_pending_file(call, fid) {
  const files = read_json(FILES_DB);
  const f = files[fid];
  if (f) {
    refund_on_failure(f.user_id, f.file_name, f.price_paid || 0, "rejected_by_admin");
    delete files[fid];
    write_json(FILES_DB, files);
  }
  const encPath = path.join(ENCRYPTED_DIR, `${fid}.enc`);
  if (fs.existsSync(encPath)) {
    try {
      fs.unlinkSync(encPath);
    } catch (_) {}
  }
  await bot.answerCallbackQuery(call.id, { text: "❌ تم رفض وحذف الملف!" });
  return pending_list(call);
}

async function bot_manager_panel(call) {
  const files = read_json(FILES_DB);
  const entries = Object.entries(files);
  const rows = entries.map(([fid, f]) => {
    const running = Boolean(active_processes[fid] && active_processes[fid].exitCode === null);
    return btn(`${running ? "🟢" : "🔴"} ${f.file_name} (${fid})`, `botact_restart_${fid}`, null, "primary");
  });
  rows.push(btn("🔙 لوحة الإدارة", "nav_admin", null, "danger"));
  try {
    await bot.deleteMessage(call.message.chat.id, call.message.message_id);
  } catch (_) {}
  await send_msg(call.message.chat.id, deco("🤖 مدير البوتات", `إجمالي الملفات: ${entries.length}`), makeMarkup(rows, 1), FIRE_EFFECT_ID);
}

async function handle_bot_action(call, action, fid) {
  if (action === "restart") {
    stop_script(fid);
    const ok = start_script(fid);
    await bot.answerCallbackQuery(call.id, { text: ok ? "🔄 تمت إعادة التشغيل!" : "❌ فشل التشغيل!", show_alert: !ok });
  }
  return bot_manager_panel(call);
}

async function admin_stats_view(call) {
  const users = read_json(USERS_DB);
  const files = read_json(FILES_DB);
  const runningCount = Object.values(active_processes).filter((p) => p && p.exitCode === null).length;
  const text =
    `📊 <b>إحصائيات النظام الشاملة</b>\n\n` +
    `👥 المستخدمون: <code>${Object.keys(users).length}</code>\n` +
    `📁 الملفات: <code>${Object.keys(files).length}</code>\n` +
    `🟢 العمليات النشطة: <code>${runningCount}</code>\n` +
    `💾 سعة الاستضافة: <code>${STORAGE_CAPACITY_GB.toLocaleString()} GB</code>`;
  try {
    await bot.deleteMessage(call.message.chat.id, call.message.message_id);
  } catch (_) {}
  await send_msg(call.message.chat.id, deco("📊 الإحصائيات", text), back_kb("nav_admin"), FIRE_EFFECT_ID);
}

async function admin_add_balance_id_step(msg, promptId) {
  await del_msg(msg.chat.id, promptId, msg.message_id);
  const targetUid = String(msg.text || "").trim();
  const m = await send_msg(msg.chat.id, deco("➕ مبلغ الإضافة", `أرسل عدد النقاط المراد إضافتها للمستخدم <code>${escapeHtml(targetUid)}</code>:`), cancel_kb("cancel_admin"), FIRE_EFFECT_ID);
  registerNextStepHandler(msg.chat.id, async (amtMsg) => {
    await del_msg(amtMsg.chat.id, m.message_id, amtMsg.message_id);
    const pts = Number(amtMsg.text || 0);
    const users = read_json(USERS_DB);
    if (!users[targetUid]) users[targetUid] = { points: 0, balance: 0, approved: true };
    users[targetUid].points = Number(users[targetUid].points || 0) + pts;
    users[targetUid].approved = true;
    write_json(USERS_DB, users);
    await send_msg(amtMsg.chat.id, deco("✅ تم بنجاح", `تم إضافة <code>${pts}</code> نقطة إلى <code>${escapeHtml(targetUid)}</code>.`), back_kb("nav_admin"), FIRE_EFFECT_ID);
  });
}

async function admin_deduct_balance_id_step(msg, promptId) {
  await del_msg(msg.chat.id, promptId, msg.message_id);
  const targetUid = String(msg.text || "").trim();
  const m = await send_msg(msg.chat.id, deco("➖ مبلغ الخصم", `أرسل عدد النقاط المراد خصمها من <code>${escapeHtml(targetUid)}</code>:`), cancel_kb("cancel_admin"), FIRE_EFFECT_ID);
  registerNextStepHandler(msg.chat.id, async (amtMsg) => {
    await del_msg(amtMsg.chat.id, m.message_id, amtMsg.message_id);
    const pts = Number(amtMsg.text || 0);
    const users = read_json(USERS_DB);
    if (users[targetUid]) {
      users[targetUid].points = Math.max(0, Number(users[targetUid].points || 0) - pts);
      write_json(USERS_DB, users);
    }
    await send_msg(amtMsg.chat.id, deco("✅ تم بنجاح", `تم خصم <code>${pts}</code> نقطة من <code>${escapeHtml(targetUid)}</code>.`), back_kb("nav_admin"), FIRE_EFFECT_ID);
  });
}

async function admin_ban_id_step(msg, promptId) {
  await del_msg(msg.chat.id, promptId, msg.message_id);
  const targetUid = String(msg.text || "").trim();
  const users = read_json(USERS_DB);
  if (!users[targetUid]) users[targetUid] = { points: 0 };
  users[targetUid].is_banned = 1;
  write_json(USERS_DB, users);
  await send_msg(msg.chat.id, deco("🚫 تم الحظر", `تم حظر المستخدم <code>${escapeHtml(targetUid)}</code>.`), back_kb("nav_admin"), FIRE_EFFECT_ID);
}

async function admin_unban_id_step(msg, promptId) {
  await del_msg(msg.chat.id, promptId, msg.message_id);
  const targetUid = String(msg.text || "").trim();
  const users = read_json(USERS_DB);
  if (users[targetUid]) {
    users[targetUid].is_banned = 0;
    users[targetUid].approved = true;
    write_json(USERS_DB, users);
  }
  await send_msg(msg.chat.id, deco("✅ تم فك الحظر", `تم فك الحظر عن المستخدم <code>${escapeHtml(targetUid)}</code>.`), back_kb("nav_admin"), FIRE_EFFECT_ID);
}

async function broadcast_step(msg, promptId) {
  await del_msg(msg.chat.id, promptId, msg.message_id);
  const users = read_json(USERS_DB);
  let sentCount = 0;
  for (const uidStr of Object.keys(users)) {
    try {
      await bot.copyMessage(Number(uidStr), msg.chat.id, msg.message_id);
      sentCount++;
    } catch (_) {}
  }
  await send_msg(msg.chat.id, deco("📢 تمت الإذاعة", `تم إرسال الرسالة إلى <code>${sentCount}</code> مستخدم.`), back_kb("nav_admin"), FIRE_EFFECT_ID);
}

async function channels_broadcast_step(msg, promptId) {
  await del_msg(msg.chat.id, promptId, msg.message_id);
  const channels = get_settings().channels || [];
  let sentCount = 0;
  for (const ch of channels) {
    try {
      await bot.copyMessage(ch.username, msg.chat.id, msg.message_id);
      sentCount++;
    } catch (_) {}
  }
  await send_msg(msg.chat.id, deco("📢 إذاعة القنوات", `تم النشر في <code>${sentCount}</code> قناة.`), back_kb("nav_admin"), FIRE_EFFECT_ID);
}

async function admins_panel(call) {
  const admins = get_admins();
  const rows = admins.map((aid) =>
    btn(`${aid === ADMIN_ID ? "👑" : "👮"} ${aid}`, aid === ADMIN_ID ? "nav_admin" : `rmadmin_${aid}`, null, "primary")
  );
  rows.push(btn("➕ إضافة أدمن", "add_admin", null, "success"));
  rows.push(btn("🔙 لوحة الإدارة", "nav_admin", null, "danger"));
  try {
    await bot.deleteMessage(call.message.chat.id, call.message.message_id);
  } catch (_) {}
  await send_msg(call.message.chat.id, deco("👮 المشرفون", `عدد المشرفين: ${admins.length}`), makeMarkup(rows, 1), FIRE_EFFECT_ID);
}

async function add_admin_step(msg, promptId) {
  await del_msg(msg.chat.id, promptId, msg.message_id);
  const aid = Number(String(msg.text || "").trim());
  if (!aid) return send_msg(msg.chat.id, deco("❌ خطأ", "أرسل آيدي رقمي صحيح!"), back_kb("nav_admin"), FIRE_EFFECT_ID);
  add_admin(aid);
  await send_msg(msg.chat.id, deco("✅ تمت الإضافة", `تمت إضافة الأدمن <code>${aid}</code>.`), back_kb("nav_admin"), FIRE_EFFECT_ID);
}

async function channels_panel(call) {
  const channels = get_settings().channels || [];
  const rows = channels.map((ch, idx) => btn(`❌ ${ch.name} (${ch.username})`, `delch_${idx}`, null, "danger"));
  rows.push(btn("➕ إضافة قناة", "add_channel", null, "success"));
  rows.push(btn("🔙 لوحة الإدارة", "nav_admin", null, "danger"));
  try {
    await bot.deleteMessage(call.message.chat.id, call.message.message_id);
  } catch (_) {}
  await send_msg(call.message.chat.id, deco("📢 قنوات الاشتراك الإجباري", `عدد القنوات: ${channels.length}`), makeMarkup(rows, 1), FIRE_EFFECT_ID);
}

async function add_channel_step(msg, promptId) {
  await del_msg(msg.chat.id, promptId, msg.message_id);
  const uname = String(msg.text || "").trim();
  if (!uname) return send_msg(msg.chat.id, deco("❌ خطأ", "معرف القناة مطلوب!"), back_kb("nav_admin"), FIRE_EFFECT_ID);
  const settings = get_settings();
  settings.channels = settings.channels || [];
  settings.channels.push({ name: uname.replace(/^@/, ""), username: uname.startsWith("@") ? uname : `@${uname}` });
  save_settings(settings);
  await send_msg(msg.chat.id, deco("✅ تمت الإضافة", `تمت إضافة القناة ${escapeHtml(uname)}.`), back_kb("nav_admin"), FIRE_EFFECT_ID);
}

async function del_channel(call, idx) {
  const settings = get_settings();
  const channels = settings.channels || [];
  if (idx >= 0 && idx < channels.length) {
    channels.splice(idx, 1);
    settings.channels = channels;
    save_settings(settings);
  }
  await bot.answerCallbackQuery(call.id, { text: "✅ تم حذف القناة!" });
  return channels_panel(call);
}

// ==================== معالجة الأخطاء والاستمرارية على Render ====================
app.use((err, _req, res, _next) => {
  return res.status(400).json({
    success: false,
    message: err.message || "خطأ في الطلب",
    error: err.message || "خطأ في الطلب"
  });
});

function startKeepAliveHeartbeat() {
  const intervalMs = Number(process.env.KEEPALIVE_INTERVAL_MS || 10 * 60 * 1000);
  if (intervalMs <= 0) return;

  setInterval(() => {
    const targetUrl = `${PUBLIC_BASE_URL}/api/health`;
    try {
      const parsed = new URL(targetUrl);
      const client = parsed.protocol === "https:" ? https : http;
      const req = client.get(
        {
          hostname: parsed.hostname,
          port: parsed.port || (parsed.protocol === "https:" ? 443 : 80),
          path: `${parsed.pathname}${parsed.search}`,
          timeout: 8000
        },
        (res) => {
          res.resume();
        }
      );
      req.on("timeout", () => req.destroy());
      req.on("error", () => {});
    } catch (_) {}
  }, intervalMs);
}

process.on("uncaughtException", (err) => {
  console.error("[UNCAUGHT_EXCEPTION]", err);
});

process.on("unhandledRejection", (reason) => {
  console.error("[UNHANDLED_REJECTION]", reason);
});

async function bootstrap() {
  await initUploadTables();
  configureBotCommands();
  try {
    await bot.startPolling({
      polling: {
        interval: 1000,
        params: { timeout: 30 },
      },
    });
    logger.info(`Telegram Bot @${BOT_USERNAME} (${BOT_ID}) polling started.`);
  } catch (err) {
    logger.error("Failed to start bot polling:", err.message);
  }

  app.listen(PORT, HOST, () => {
    console.log(
      `ابن اليمن — Ibn Al-Yemen & EHAB VPS running on ${PUBLIC_BASE_URL} (http://${HOST}:${PORT}) | Capacity: ${STORAGE_CAPACITY_GB.toLocaleString()} GB`
    );
    startKeepAliveHeartbeat();
  });
}

bootstrap();
