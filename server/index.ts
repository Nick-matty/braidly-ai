import express, { type Request, type Response } from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { db, timestamp, addBraidColor } from './db.ts'
import { attachUser, endSession, hashPassword, requireUser, startSession, verifyPassword } from './auth.ts'
import { AiUnavailable, SETUP_MESSAGE, aiStatus, analyseFace, generatePreview } from './ai.ts'
import { HAIRSTYLES, HAIRSTYLE_MAP } from '../shared/hairstyles.ts'
import { BRAID_COLORS, FACE_SHAPES, LENGTHS, THICKNESSES, type FaceShape } from '../shared/options.ts'

const app = express()
const PORT = Number(process.env.PORT || 3000)
const onVercel = Boolean(process.env.VERCEL)
// Vercel gives each function a writable /tmp folder only. Uploads kept there are
// temporary, so a photo needs to be re-uploaded on a later visit.
const uploadRoot =
  process.env.UPLOAD_DIR || path.join(onVercel ? '/tmp/braidly' : process.cwd(), 'uploads')

app.use(express.json({ limit: '20mb' }))
app.use(attachUser)

const ok = (res: Response, data: unknown) => res.json(data)
const fail = (res: Response, status: number, error: string, code?: string) =>
  res.status(status).json({ error, code })

// ---------- AI status ----------
app.get('/api/ai/status', (_req, res) => ok(res, aiStatus()))

// ---------- Auth ----------
app.post('/api/auth/signup', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const password = String(req.body?.password ?? '')
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail(res, 400, 'Enter a valid email address.')
  if (password.length < 8) return fail(res, 400, 'Use at least 8 characters for your password.')

  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
  if (exists) return fail(res, 409, 'An account already uses this email.')

  const id = randomUUID()
  db.prepare('INSERT INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)').run(
    id,
    email,
    hashPassword(password),
    timestamp(),
  )
  db.prepare(
    'INSERT INTO user_profiles (user_id, display_name, consent_at, updated_at) VALUES (?, ?, ?, ?)',
  ).run(id, email.split('@')[0], null, timestamp())
  db.prepare(
    'INSERT INTO user_preferences (user_id, lengths, thicknesses, colors, occasions, tastes, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
  ).run(id, '[]', '[]', '[]', '[]', '[]', timestamp())
  db.prepare('INSERT INTO boards (id, user_id, name, created_at) VALUES (?, ?, ?, ?)').run(
    randomUUID(),
    id,
    'My inspiration',
    timestamp(),
  )

  startSession(id, res)
  ok(res, { user: { id, email } })
})

app.post('/api/auth/login', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const password = String(req.body?.password ?? '')
  const row = db.prepare('SELECT id, email, password_hash FROM users WHERE email = ?').get(email) as
    | { id: string; email: string; password_hash: string }
    | undefined
  if (!row || !verifyPassword(password, row.password_hash)) {
    return fail(res, 401, 'Email or password does not match.')
  }
  startSession(row.id, res)
  ok(res, { user: { id: row.id, email: row.email } })
})

app.post('/api/auth/logout', (req, res) => {
  endSession(req, res)
  ok(res, { ok: true })
})

app.get('/api/me', (req, res) => {
  if (!req.user) return ok(res, { user: null })
  const user = req.user
  const profile = db.prepare('SELECT display_name, consent_at FROM user_profiles WHERE user_id = ?').get(user.id) as
    | { display_name: string; consent_at: string | null }
    | undefined
  const preferences = db.prepare('SELECT * FROM user_preferences WHERE user_id = ?').get(user.id) as
    | Record<string, string>
    | undefined
  const counts = {
    saved: (db.prepare('SELECT COUNT(*) AS c FROM saved_hairstyles WHERE user_id = ?').get(user.id) as { c: number }).c,
    analyses: (db.prepare('SELECT COUNT(*) AS c FROM face_analyses WHERE user_id = ?').get(user.id) as { c: number }).c,
    previews: (db.prepare('SELECT COUNT(*) AS c FROM previews WHERE user_id = ?').get(user.id) as { c: number }).c,
  }
  ok(res, {
    user: { id: user.id, email: user.email },
    profile: profile ?? { display_name: '', consent_at: null },
    preferences: parsePrefs(preferences),
    counts,
  })
})

function parsePrefs(row?: Record<string, string>) {
  if (!row) return null
  const list = (v: string | undefined) => {
    try {
      const parsed = JSON.parse(v ?? '[]')
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return {
    faceShape: row.face_shape || null,
    lengths: list(row.lengths),
    thicknesses: list(row.thicknesses),
    colors: list(row.colors),
    occasions: list(row.occasions),
    tastes: list(row.tastes),
    parting: row.parting || null,
    finish: row.finish || null,
    styling: row.styling || null,
  }
}

app.put('/api/preferences', requireUser, (req, res) => {
  const b = req.body ?? {}
  const arr = (v: unknown) => JSON.stringify(Array.isArray(v) ? v : [])
  db.prepare(
    `INSERT INTO user_preferences (user_id, face_shape, lengths, thicknesses, colors, occasions, tastes, parting, finish, styling, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET face_shape=excluded.face_shape, lengths=excluded.lengths, thicknesses=excluded.thicknesses,
       colors=excluded.colors, occasions=excluded.occasions, tastes=excluded.tastes, parting=excluded.parting,
       finish=excluded.finish, styling=excluded.styling, updated_at=excluded.updated_at`,
  ).run(
    req.user!.id,
    b.faceShape ?? null,
    arr(b.lengths),
    arr(b.thicknesses),
    arr(b.colors),
    arr(b.occasions),
    arr(b.tastes),
    b.parting ?? null,
    b.finish ?? null,
    b.styling ?? null,
    timestamp(),
  )
  const row = db.prepare('SELECT * FROM user_preferences WHERE user_id = ?').get(req.user!.id) as Record<string, string>
  ok(res, { preferences: parsePrefs(row) })
})

app.put('/api/profile', requireUser, (req, res) => {
  const name = String(req.body?.displayName ?? '').trim().slice(0, 60)
  db.prepare('UPDATE user_profiles SET display_name = ?, updated_at = ? WHERE user_id = ?').run(name, timestamp(), req.user!.id)
  ok(res, { displayName: name })
})

app.post('/api/consent', requireUser, (req, res) => {
  if (!req.body?.consent) return fail(res, 400, 'Consent is needed before a photo is analysed.')
  db.prepare('UPDATE user_profiles SET consent_at = ?, updated_at = ? WHERE user_id = ?').run(
    timestamp(),
    timestamp(),
    req.user!.id,
  )
  ok(res, { consentAt: timestamp() })
})

// ---------- Catalogue ----------
app.get('/api/categories', (_req, res) => {
  ok(res, { categories: db.prepare('SELECT * FROM hairstyle_categories').all() })
})

app.get('/api/hairstyles', (req, res) => {
  const q = String(req.query.q ?? '').trim().toLowerCase()
  const category = String(req.query.category ?? '').trim()
  let rows = db.prepare('SELECT * FROM hairstyles').all() as { payload: string }[]
  let styles = rows.map((r) => JSON.parse(r.payload))
  if (category) styles = styles.filter((s) => s.category === category)
  if (q) {
    styles = styles.filter((s) =>
      [s.name, s.description, s.categoryLabel, ...(s.tags ?? [])].join(' ').toLowerCase().includes(q),
    )
  }
  ok(res, { hairstyles: styles })
})

app.get('/api/hairstyles/:id', (req, res) => {
  const row = db.prepare('SELECT payload FROM hairstyles WHERE id = ?').get(req.params.id) as { payload: string } | undefined
  if (!row) return fail(res, 404, 'Hairstyle not found.')
  ok(res, { hairstyle: JSON.parse(row.payload) })
})

app.get('/api/colors', (_req, res) => {
  ok(res, { colors: db.prepare('SELECT * FROM braid_colors').all() })
})

app.post('/api/colors', requireUser, (req, res) => {
  const code = String(req.body?.code ?? '').trim().toUpperCase().slice(0, 12)
  const name = String(req.body?.name ?? '').trim().slice(0, 40)
  const hex = String(req.body?.hex ?? '').trim()
  if (!code || !name || !/^#[0-9a-fA-F]{6}$/.test(hex)) return fail(res, 400, 'Enter a code, a name and a valid colour.')
  const family = ['natural', 'warm', 'bright', 'vivid'].includes(req.body?.family) ? req.body.family : 'vivid'
  addBraidColor(code, name, hex, family)
  ok(res, { color: { code, name, hex, family } })
})

// ---------- Photos ----------
function saveDataUrl(dataUrl: string, userId: string): string {
  const match = /^data:(image\/(jpeg|jpg|png|webp));base64,(.+)$/.exec(dataUrl)
  if (!match) throw new AiUnavailable('upstream', 'Upload a JPEG, PNG or WebP photo.')
  const buffer = Buffer.from(match[3], 'base64')
  if (buffer.length > 12 * 1024 * 1024) throw new AiUnavailable('upstream', 'The photo must be smaller than 12 MB.')
  const dir = path.join(uploadRoot, userId)
  fs.mkdirSync(dir, { recursive: true })
  const ext = match[2] === 'jpeg' ? 'jpg' : match[2]
  const file = path.join(dir, `${randomUUID()}.${ext}`)
  fs.writeFileSync(file, buffer)
  return path.relative(uploadRoot, file)
}

function fileToDataUrl(relativePath: string): string {
  const file = path.join(uploadRoot, relativePath)
  const buffer = fs.readFileSync(file)
  const ext = path.extname(file).slice(1).toLowerCase()
  const mime = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`
  return `data:${mime};base64,${buffer.toString('base64')}`
}

function removeFile(relativePath?: string | null) {
  if (!relativePath) return
  const file = path.join(uploadRoot, relativePath)
  fs.rm(file, { force: true }, () => {})
}

app.get('/api/photo/:kind/:id', requireUser, (req, res) => {
  const { kind, id } = req.params
  let relative: string | null | undefined
  if (kind === 'analysis') {
    const row = db.prepare('SELECT image_path FROM face_analyses WHERE id = ? AND user_id = ?').get(id, req.user!.id) as
      | { image_path: string | null }
      | undefined
    relative = row?.image_path
  } else if (kind === 'preview') {
    const row = db.prepare('SELECT image_path FROM previews WHERE id = ? AND user_id = ?').get(id, req.user!.id) as
      | { image_path: string | null }
      | undefined
    relative = row?.image_path
  }
  if (!relative) return fail(res, 404, 'Photo not found.')
  res.sendFile(path.join(uploadRoot, relative))
})

// ---------- Analyses ----------
app.post('/api/analyses', requireUser, async (req, res) => {
  const userId = req.user!.id
  const manual = req.body?.manualFaceShape as FaceShape | undefined
  const image = req.body?.image as string | undefined
  const consent = Boolean(req.body?.consent)

  if (manual) {
    const valid = FACE_SHAPES.some((s) => s.id === manual)
    if (!valid) return fail(res, 400, 'Choose a face shape from the list.')
    const id = randomUUID()
    db.prepare(
      'INSERT INTO face_analyses (id, user_id, image_path, face_shape, confidence, summary, observations, source, consent_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ).run(
      id,
      userId,
      null,
      manual,
      1,
      'You chose this face shape yourself. Recommendations use it as the starting point.',
      '[]',
      'manual',
      timestamp(),
      timestamp(),
    )
    return ok(res, { analysis: getAnalysis(id, userId) })
  }

  if (!image) return fail(res, 400, 'Add a photo before you start the analysis.')
  if (!consent) return fail(res, 400, 'Consent is needed before a photo is analysed.')

  let imagePath: string
  try {
    imagePath = saveDataUrl(image, userId)
  } catch (err) {
    return fail(res, 400, err instanceof Error ? err.message : 'The photo could not be read.')
  }

  try {
    const result = await analyseFace(image)
    const id = randomUUID()
    db.prepare(
      'INSERT INTO face_analyses (id, user_id, image_path, face_shape, confidence, summary, observations, source, consent_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ).run(
      id,
      userId,
      imagePath,
      result.faceShape,
      result.confidence,
      result.summary,
      JSON.stringify(result.observations),
      'ai',
      timestamp(),
      timestamp(),
    )
    db.prepare('UPDATE user_profiles SET consent_at = ?, updated_at = ? WHERE user_id = ?').run(timestamp(), timestamp(), userId)
    ok(res, { analysis: getAnalysis(id, userId) })
  } catch (err) {
    removeFile(imagePath)
    if (err instanceof AiUnavailable) {
      return fail(res, err.code === 'not_configured' ? 503 : 502, err.message, err.code)
    }
    fail(res, 500, 'The analysis failed. Try again.')
  }
})

function getAnalysis(id: string, userId: string) {
  const row = db.prepare('SELECT * FROM face_analyses WHERE id = ? AND user_id = ?').get(id, userId) as
    | Record<string, unknown>
    | undefined
  if (!row) return null
  let observations: string[] = []
  try {
    observations = JSON.parse(String(row.observations ?? '[]'))
  } catch {
    observations = []
  }
  return {
    id: row.id,
    faceShape: row.face_shape,
    confidence: row.confidence,
    summary: row.summary,
    observations,
    source: row.source,
    hasPhoto: Boolean(row.image_path),
    photoUrl: row.image_path ? `/api/photo/analysis/${row.id}` : null,
    createdAt: row.created_at,
  }
}

app.get('/api/analyses', requireUser, (req, res) => {
  const rows = db
    .prepare('SELECT id FROM face_analyses WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user!.id) as { id: string }[]
  ok(res, { analyses: rows.map((r) => getAnalysis(r.id, req.user!.id)).filter(Boolean) })
})

app.patch('/api/analyses/:id', requireUser, (req, res) => {
  const shape = req.body?.faceShape as FaceShape
  if (!FACE_SHAPES.some((s) => s.id === shape)) return fail(res, 400, 'Choose a face shape from the list.')
  const row = db.prepare('SELECT id FROM face_analyses WHERE id = ? AND user_id = ?').get(req.params.id, req.user!.id)
  if (!row) return fail(res, 404, 'Analysis not found.')
  db.prepare('UPDATE face_analyses SET face_shape = ?, source = ? WHERE id = ? AND user_id = ?').run(
    shape,
    'manual',
    req.params.id,
    req.user!.id,
  )
  ok(res, { analysis: getAnalysis(req.params.id, req.user!.id) })
})

app.delete('/api/analyses/:id', requireUser, (req, res) => {
  const row = db.prepare('SELECT image_path FROM face_analyses WHERE id = ? AND user_id = ?').get(req.params.id, req.user!.id) as
    | { image_path: string | null }
    | undefined
  if (!row) return fail(res, 404, 'Analysis not found.')
  db.prepare('DELETE FROM face_analyses WHERE id = ? AND user_id = ?').run(req.params.id, req.user!.id)
  removeFile(row.image_path)
  ok(res, { ok: true })
})

app.delete('/api/account/photos', requireUser, (req, res) => {
  const userId = req.user!.id
  const analyses = db.prepare('SELECT id, image_path FROM face_analyses WHERE user_id = ?').all(userId) as {
    id: string
    image_path: string | null
  }[]
  const previews = db.prepare('SELECT id, image_path FROM previews WHERE user_id = ?').all(userId) as {
    id: string
    image_path: string | null
  }[]
  for (const row of [...analyses, ...previews]) removeFile(row.image_path)
  db.prepare('DELETE FROM previews WHERE user_id = ?').run(userId)
  db.prepare('DELETE FROM face_analyses WHERE user_id = ?').run(userId)
  fs.rmSync(path.join(uploadRoot, userId), { recursive: true, force: true })
  ok(res, { ok: true })
})

app.delete('/api/account', requireUser, (req, res) => {
  const userId = req.user!.id
  db.prepare('DELETE FROM users WHERE id = ?').run(userId)
  fs.rmSync(path.join(uploadRoot, userId), { recursive: true, force: true })
  endSession(req, res)
  ok(res, { ok: true })
})

// ---------- Saved styles ----------
app.get('/api/saved', requireUser, (req, res) => {
  const rows = db
    .prepare('SELECT hairstyle_id, created_at FROM saved_hairstyles WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user!.id) as { hairstyle_id: string; created_at: string }[]
  ok(res, {
    saved: rows
      .map((r) => ({ ...r, hairstyle: HAIRSTYLE_MAP[r.hairstyle_id] }))
      .filter((r) => Boolean(r.hairstyle)),
  })
})

app.post('/api/saved', requireUser, (req, res) => {
  const id = String(req.body?.hairstyleId ?? '')
  if (!HAIRSTYLE_MAP[id]) return fail(res, 404, 'Hairstyle not found.')
  db.prepare('INSERT OR IGNORE INTO saved_hairstyles (user_id, hairstyle_id, created_at) VALUES (?, ?, ?)').run(
    req.user!.id,
    id,
    timestamp(),
  )
  ok(res, { ok: true })
})

app.delete('/api/saved/:id', requireUser, (req, res) => {
  db.prepare('DELETE FROM saved_hairstyles WHERE user_id = ? AND hairstyle_id = ?').run(req.user!.id, req.params.id)
  ok(res, { ok: true })
})

// ---------- Boards ----------
app.get('/api/boards', requireUser, (req, res) => {
  const boards = db.prepare('SELECT id, name FROM boards WHERE user_id = ? ORDER BY created_at').all(req.user!.id) as {
    id: string
    name: string
  }[]
  const items = db
    .prepare(
      'SELECT bi.board_id, bi.hairstyle_id FROM board_items bi JOIN boards b ON b.id = bi.board_id WHERE b.user_id = ?',
    )
    .all(req.user!.id) as { board_id: string; hairstyle_id: string }[]
  ok(res, {
    boards: boards.map((b) => ({
      ...b,
      hairstyles: items
        .filter((i) => i.board_id === b.id)
        .map((i) => HAIRSTYLE_MAP[i.hairstyle_id])
        .filter(Boolean),
    })),
  })
})

app.post('/api/boards', requireUser, (req, res) => {
  const name = String(req.body?.name ?? '').trim().slice(0, 40)
  if (!name) return fail(res, 400, 'Give the board a name.')
  const id = randomUUID()
  db.prepare('INSERT INTO boards (id, user_id, name, created_at) VALUES (?, ?, ?, ?)').run(id, req.user!.id, name, timestamp())
  ok(res, { board: { id, name, hairstyles: [] } })
})

app.delete('/api/boards/:id', requireUser, (req, res) => {
  db.prepare('DELETE FROM boards WHERE id = ? AND user_id = ?').run(req.params.id, req.user!.id)
  ok(res, { ok: true })
})

app.post('/api/boards/:id/items', requireUser, (req, res) => {
  const board = db.prepare('SELECT id FROM boards WHERE id = ? AND user_id = ?').get(req.params.id, req.user!.id)
  if (!board) return fail(res, 404, 'Board not found.')
  const styleId = String(req.body?.hairstyleId ?? '')
  if (!HAIRSTYLE_MAP[styleId]) return fail(res, 404, 'Hairstyle not found.')
  db.prepare('INSERT OR IGNORE INTO board_items (board_id, hairstyle_id, created_at) VALUES (?, ?, ?)').run(
    req.params.id,
    styleId,
    timestamp(),
  )
  ok(res, { ok: true })
})

app.delete('/api/boards/:id/items/:styleId', requireUser, (req, res) => {
  const board = db.prepare('SELECT id FROM boards WHERE id = ? AND user_id = ?').get(req.params.id, req.user!.id)
  if (!board) return fail(res, 404, 'Board not found.')
  db.prepare('DELETE FROM board_items WHERE board_id = ? AND hairstyle_id = ?').run(req.params.id, req.params.styleId)
  ok(res, { ok: true })
})

// ---------- Previews ----------
function getPreview(id: string, userId: string) {
  const row = db.prepare('SELECT * FROM previews WHERE id = ? AND user_id = ?').get(id, userId) as
    | Record<string, unknown>
    | undefined
  if (!row) return null
  let colors: string[] = []
  try {
    colors = JSON.parse(String(row.color_codes ?? '[]'))
  } catch {
    colors = []
  }
  return {
    id: row.id,
    analysisId: row.analysis_id,
    hairstyleId: row.hairstyle_id,
    hairstyle: HAIRSTYLE_MAP[String(row.hairstyle_id)] ?? null,
    colors,
    length: row.length,
    thickness: row.thickness,
    photoUrl: row.image_path ? `/api/photo/preview/${row.id}` : null,
    createdAt: row.created_at,
  }
}

app.get('/api/previews', requireUser, (req, res) => {
  const rows = db
    .prepare('SELECT id FROM previews WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user!.id) as { id: string }[]
  ok(res, { previews: rows.map((r) => getPreview(r.id, req.user!.id)).filter(Boolean) })
})

function labelFor<T extends string>(list: { id: T; label: string }[], value: T): string {
  return list.find((l) => l.id === value)?.label ?? value
}

app.post('/api/previews', requireUser, async (req, res) => {
  const userId = req.user!.id
  const analysisId = String(req.body?.analysisId ?? '')
  const hairstyleId = String(req.body?.hairstyleId ?? '')
  const colors: string[] = Array.isArray(req.body?.colors) ? req.body.colors.map(String) : []
  const length = String(req.body?.length ?? 'mid-back')
  const thickness = String(req.body?.thickness ?? 'medium')
  const style = HAIRSTYLE_MAP[hairstyleId]
  if (!style) return fail(res, 404, 'Hairstyle not found.')

  const analysis = db
    .prepare('SELECT image_path FROM face_analyses WHERE id = ? AND user_id = ?')
    .get(analysisId, userId) as { image_path: string | null } | undefined
  if (!analysis?.image_path) return fail(res, 400, 'Choose a photo analysis with a photo first.')

  try {
    const dataUrl = fileToDataUrl(analysis.image_path)
    const colorDescription =
      colors
        .map((code) => {
          const c = BRAID_COLORS.find((x) => x.code === code) ?? db.prepare('SELECT * FROM braid_colors WHERE code = ?').get(code)
          return c ? `${c.name} (${c.code})` : code
        })
        .join(' blended with ') || 'natural black'

    const prompt = `${style.name.toLowerCase()} — ${labelFor(THICKNESSES, thickness as never).toLowerCase()} sections, ${labelFor(LENGTHS, length as never).toLowerCase()}`
    const result = await generatePreview({ dataUrl, hairstylePrompt: prompt, colorDescription })
    const imagePath = saveDataUrl(result, userId)
    const id = randomUUID()
    db.prepare(
      'INSERT INTO previews (id, user_id, analysis_id, hairstyle_id, color_codes, length, thickness, image_path, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ).run(id, userId, analysisId, hairstyleId, JSON.stringify(colors), length, thickness, imagePath, 'done', timestamp())
    ok(res, { preview: getPreview(id, userId) })
  } catch (err) {
    if (err instanceof AiUnavailable) {
      return fail(res, err.code === 'not_configured' ? 503 : 502, err.message, err.code)
    }
    fail(res, 500, 'The preview could not be generated. Try again.')
  }
})

app.delete('/api/previews/:id', requireUser, (req, res) => {
  const row = db.prepare('SELECT image_path FROM previews WHERE id = ? AND user_id = ?').get(req.params.id, req.user!.id) as
    | { image_path: string | null }
    | undefined
  if (!row) return fail(res, 404, 'Preview not found.')
  db.prepare('DELETE FROM previews WHERE id = ? AND user_id = ?').run(req.params.id, req.user!.id)
  removeFile(row.image_path)
  ok(res, { ok: true })
})

// ---------- Error handler ----------
app.use((err: unknown, _req: Request, res: Response, _next: unknown) => {
  console.error(err)
  fail(res, 500, 'Something went wrong on the server.')
})

// ---------- Frontend ----------
export default app

async function start() {
  if (process.env.NODE_ENV === 'production') {
    const dist = path.join(process.cwd(), 'dist')
    app.use(express.static(dist))
    app.use((_req, res) => res.sendFile(path.join(dist, 'index.html')))
  } else {
    const { createServer } = await import('vite')
    const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' })
    app.use(vite.middlewares)
  }
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Braidly AI is running on http://localhost:${PORT}`)
    if (!aiStatus().configured) console.log(`AI not configured: ${SETUP_MESSAGE}`)
  })
}

if (!onVercel) start()
