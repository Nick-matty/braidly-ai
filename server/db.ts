import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import { CATEGORIES, HAIRSTYLES } from '../shared/hairstyles.ts'
import { BRAID_COLORS } from '../shared/options.ts'

const defaultDataDir = process.env.VERCEL ? '/tmp/braidly' : path.join(process.cwd(), 'data')
const dataDir = process.env.DATA_DIR || defaultDataDir
fs.mkdirSync(dataDir, { recursive: true })

export const db = new DatabaseSync(path.join(dataDir, 'braidly.db'))

db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name TEXT,
  consent_at TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_preferences (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  face_shape TEXT,
  lengths TEXT NOT NULL DEFAULT '[]',
  thicknesses TEXT NOT NULL DEFAULT '[]',
  colors TEXT NOT NULL DEFAULT '[]',
  occasions TEXT NOT NULL DEFAULT '[]',
  tastes TEXT NOT NULL DEFAULT '[]',
  parting TEXT,
  finish TEXT,
  styling TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS hairstyle_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  image TEXT NOT NULL,
  blurb TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS hairstyles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES hairstyle_categories(id),
  image TEXT NOT NULL,
  description TEXT NOT NULL,
  payload TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS braid_colors (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  hex TEXT NOT NULL,
  family TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS face_analyses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  image_path TEXT,
  face_shape TEXT NOT NULL,
  confidence REAL,
  summary TEXT,
  observations TEXT NOT NULL DEFAULT '[]',
  source TEXT NOT NULL DEFAULT 'ai',
  consent_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS saved_hairstyles (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  hairstyle_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_id, hairstyle_id)
);

CREATE TABLE IF NOT EXISTS previews (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  analysis_id TEXT REFERENCES face_analyses(id) ON DELETE SET NULL,
  hairstyle_id TEXT NOT NULL,
  color_codes TEXT NOT NULL,
  length TEXT NOT NULL,
  thickness TEXT NOT NULL,
  image_path TEXT,
  status TEXT NOT NULL DEFAULT 'done',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS boards (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS board_items (
  board_id TEXT NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
  hairstyle_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (board_id, hairstyle_id)
);

CREATE INDEX IF NOT EXISTS idx_analyses_user ON face_analyses(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_previews_user ON previews(user_id, created_at DESC);
`)

const now = () => new Date().toISOString()

export function seedCatalogue() {
  const insertCat = db.prepare(
    'INSERT INTO hairstyle_categories (id, name, image, blurb) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name=excluded.name, image=excluded.image, blurb=excluded.blurb',
  )
  for (const c of CATEGORIES) insertCat.run(c.id, c.name, c.image, c.blurb)

  const insertStyle = db.prepare(
    'INSERT INTO hairstyles (id, name, category_id, image, description, payload) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name=excluded.name, category_id=excluded.category_id, image=excluded.image, description=excluded.description, payload=excluded.payload',
  )
  for (const s of HAIRSTYLES) {
    insertStyle.run(s.id, s.name, s.category, s.image, s.description, JSON.stringify(s))
  }

  const insertColor = db.prepare(
    'INSERT INTO braid_colors (code, name, hex, family) VALUES (?, ?, ?, ?) ON CONFLICT(code) DO UPDATE SET name=excluded.name, hex=excluded.hex, family=excluded.family',
  )
  for (const c of BRAID_COLORS) insertColor.run(c.code, c.name, c.hex, c.family)
}

seedCatalogue()

export function createUser(id: string, email: string, hash: string) {
  db.prepare('INSERT INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)').run(id, email, hash, now())
  db.prepare('INSERT INTO user_profiles (user_id, display_name, consent_at, updated_at) VALUES (?, ?, ?, ?)').run(
    id,
    email.split('@')[0],
    null,
    now(),
  )
  db.prepare(
    'INSERT INTO user_preferences (user_id, lengths, thicknesses, colors, occasions, tastes, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
  ).run(id, '[]', '[]', '[]', '[]', '[]', now())
}

export function addBraidColor(code: string, name: string, hex: string, family: string) {
  db.prepare(
    'INSERT INTO braid_colors (code, name, hex, family) VALUES (?, ?, ?, ?) ON CONFLICT(code) DO UPDATE SET name=excluded.name, hex=excluded.hex, family=excluded.family',
  ).run(code, name, hex, family)
}

export const timestamp = now
