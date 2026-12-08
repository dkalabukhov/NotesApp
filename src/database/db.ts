import * as SQLite from 'expo-sqlite';

export type Note = {
  id: number;
  title: string;
  content: string;
  pinned: number;
  created_at: string;
  updated_at: string;
};

export const db = SQLite.openDatabaseAsync('notes.db');

export async function initializeDatabase(): Promise<void> {
  const database = await db;

  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL DEFAULT '',
      pinned INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

export async function createNote(title: string, content: string): Promise<number> {
  const database = await db;
  const now = new Date().toISOString();

  const result = await database.runAsync(
    `INSERT INTO notes (title, content, created_at, updated_at)
     VALUES (?, ?, ?, ?)`,
    title,
    content,
    now,
    now
  );

  return result.lastInsertRowId;
}

export async function getNotes(): Promise<Note[]> {
  const database = await db;
  return await database.getAllAsync<Note>(
    `SELECT * FROM notes
         ORDER BY pinned DESC, updated_at DESC;`
  )
}

export async function deleteNote(id: number): Promise<SQLite.SQLiteRunResult> {
  const database = await db;

  const result = await database.runAsync(
    'DELETE FROM notes WHERE id = ?',
    id
  );

  return result;
}

export async function updateNote(
  id: number,
  title: string,
  content: string
): Promise<SQLite.SQLiteRunResult> {
  const database = await db;
  const now = new Date().toISOString();

  const result = await database.runAsync(
    `UPDATE notes
     SET title = ?, content = ?, updated_at = ?
     WHERE id = ?`,
    title,
    content,
    now,
    id
  );

  return result;
}

export async function getNoteById(id: number): Promise<Note | null> {
  const database = await db;

  return database.getFirstAsync<Note>(
    'SELECT * FROM notes WHERE id = ?',
    id
  );
}

export async function setNotePinned(
  id: number,
  pinned: boolean
): Promise<SQLite.SQLiteRunResult> {
  const database = await db;

  const pinnedNum = Number(pinned);

  return database.runAsync(
    `UPDATE notes
    SET pinned = ?
    WHERE id = ?`,
    pinnedNum,
    id
  );
}