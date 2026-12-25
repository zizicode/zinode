import { app, BrowserWindow, ipcMain } from 'electron';
import { join } from 'node:path';
import { openDb } from './db';

function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 650,
    webPreferences: { preload: join(import.meta.dirname, '../preload/index.cjs') },
  });
  const url = process.env['ELECTRON_RENDERER_URL'];
  if (url) win.loadURL(url);
  else win.loadFile(join(import.meta.dirname, '../renderer/index.html'));
}

app.whenReady().then(() => {
  const db = openDb();
  ipcMain.handle('notes:list', () => db.prepare('SELECT * FROM notes ORDER BY id DESC').all());
  ipcMain.handle('notes:add', (_e, text: unknown) => {
    if (typeof text !== 'string' || !text.trim()) throw new Error('Nota inválida');
    db.prepare('INSERT INTO notes (text) VALUES (?)').run(text.trim());
  });
  createWindow();
  app.on('activate', () => BrowserWindow.getAllWindows().length === 0 && createWindow());
});

app.on('window-all-closed', () => process.platform !== 'darwin' && app.quit());
