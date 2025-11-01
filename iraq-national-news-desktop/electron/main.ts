
import { app, BrowserWindow, ipcMain, Notification } from 'electron'
import path from 'path'
import Database from 'better-sqlite3'
import fs from 'fs'

const isDev = !app.isPackaged
const dbPath = path.join(app.getPath('userData'), 'news.db')
let db: Database.Database

function initDb() {
  const firstTime = !fs.existsSync(dbPath)
  db = new Database(dbPath)
  db.exec(`
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin','editor','viewer')),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS sources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      url TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('rss','html','api')),
      category TEXT,
      governorate TEXT
    );
    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      category TEXT NOT NULL,
      governorate TEXT,
      source_id INTEGER,
      is_breaking INTEGER DEFAULT 0,
      published_at TEXT DEFAULT CURRENT_TIMESTAMP,
      audio_path TEXT,
      FOREIGN KEY(source_id) REFERENCES sources(id)
    );
    CREATE VIRTUAL TABLE IF NOT EXISTS news_fts USING fts5(title, body, content='news', content_rowid='id');
    CREATE TRIGGER IF NOT EXISTS news_ai AFTER INSERT ON news BEGIN
      INSERT INTO news_fts(rowid, title, body) VALUES (new.id, new.title, new.body);
    END;
    CREATE TRIGGER IF NOT EXISTS news_au AFTER UPDATE ON news BEGIN
      INSERT INTO news_fts(news_fts, rowid, title, body) VALUES('delete', old.id, old.title, old.body);
      INSERT INTO news_fts(rowid, title, body) VALUES (new.id, new.title, new.body);
    END;
    CREATE TRIGGER IF NOT EXISTS news_ad AFTER DELETE ON news BEGIN
      INSERT INTO news_fts(news_fts, rowid, title, body) VALUES('delete', old.id, old.title, old.body);
    END;
  `)
  if (firstTime) {
    const stmt = db.prepare('INSERT INTO users (username,password_hash,role) VALUES (?,?,?)')
    stmt.run('admin', 'CHANGE_ME_HASH', 'admin')
  }
}

let mainWindow: BrowserWindow | null = null
async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    title: 'الأخبار الوطنية - العراق'
  })
  if (isDev) {
    await mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    await mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  initDb()
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })

// IPC
ipcMain.handle('news:list', (_e, { category, governorate, q }) => {
  let base = 'SELECT * FROM news WHERE 1=1'
  const params: any[] = []
  if (category) { base += ' AND category = ?'; params.push(category) }
  if (governorate) { base += ' AND governorate = ?'; params.push(governorate) }
  base += ' ORDER BY published_at DESC LIMIT 200'
  if (q) {
    const rows = db.prepare('SELECT n.* FROM news_fts f JOIN news n ON n.id=f.rowid WHERE news_fts MATCH ? ORDER BY n.published_at DESC LIMIT 200').all(q)
    return rows
  }
  return db.prepare(base).all(...params)
})
ipcMain.handle('news:create', (_e, payload) => {
  const stmt = db.prepare('INSERT INTO news (title, body, category, governorate, source_id, is_breaking, published_at, audio_path) VALUES (?,?,?,?,?,?,?,?)')
  const info = stmt.run(payload.title, payload.body, payload.category, payload.governorate || null, payload.source_id || null, payload.is_breaking?1:0, payload.published_at || new Date().toISOString(), payload.audio_path || null)
  if (payload.is_breaking && BrowserWindow.getAllWindows().length) {
    new Notification({ title: 'خبر عاجل', body: payload.title }).show()
  }
  return { id: info.lastInsertRowid }
})
ipcMain.handle('news:update', (_e, { id, ...payload }) => {
  const stmt = db.prepare('UPDATE news SET title=?, body=?, category=?, governorate=?, is_breaking=?, published_at=?, audio_path=? WHERE id=?')
  stmt.run(payload.title, payload.body, payload.category, payload.governorate || null, payload.is_breaking?1:0, payload.published_at, payload.audio_path || null, id)
  return { ok: true }
})
ipcMain.handle('news:delete', (_e, id) => {
  db.prepare('DELETE FROM news WHERE id=?').run(id)
  return { ok: true }
})
