
jest.mock('expo-sqlite', () => {
  const database = {
    execAsync: jest.fn(),
    runAsync: jest.fn(),
    getAllAsync: jest.fn(),
    getFirstAsync: jest.fn(),
  };

  return {
    openDatabaseAsync: jest.fn(() => Promise.resolve(database)),
    __database: database,
  };
});

import {
    createNote,
    deleteNote,
    getNoteById,
    getNotes,
    initializeDatabase,
    updateNote,
    type Note,
} from '../db';

const { __database } = jest.requireMock('expo-sqlite') as {
  __database: {
    execAsync: jest.Mock;
    runAsync: jest.Mock;
    getAllAsync: jest.Mock;
    getFirstAsync: jest.Mock;
  };
};

describe('database', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // initializeDatabase

  describe('initializeDatabase', () => {
    it('creates notes table', async () => {
      await initializeDatabase();

      expect(__database.execAsync).toHaveBeenCalledWith(
        expect.stringContaining('CREATE TABLE IF NOT EXISTS notes')
      );
    });

    it('throws an error when table creation fails', async () => {
      __database.execAsync.mockRejectedValue(
        new Error('Database error')
      );

      await expect(initializeDatabase()).rejects.toThrow(
        'Database error'
      );
    });
  });

  // createNote

  describe('createNote', () => {
    it('creates a note and returns its id', async () => {
      __database.runAsync.mockResolvedValue({
        lastInsertRowId: 10,
        changes: 1,
      });

      const id = await createNote('Title', 'Content');

      expect(id).toBe(10);

      expect(__database.runAsync).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO notes'),
        'Title',
        'Content',
        expect.any(String),
        expect.any(String)
      );
    });

    it('creates a note with empty content', async () => {
      __database.runAsync.mockResolvedValue({
        lastInsertRowId: 11,
        changes: 1,
      });

      const id = await createNote('Title', '');

      expect(id).toBe(11);

      expect(__database.runAsync).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO notes'),
        'Title',
        '',
        expect.any(String),
        expect.any(String)
      );
    });

    it('throws an error when database insert fails', async () => {
      __database.runAsync.mockRejectedValue(
        new Error('Database error')
      );

      await expect(
        createNote('Title', 'Content')
      ).rejects.toThrow('Database error');
    });
  });

  // getNotes

  describe('getNotes', () => {
    it('returns all notes', async () => {
      const notes: Note[] = [
        {
          id: 1,
          title: 'Title',
          content: 'Content',
          pinned: 0,
          created_at: '2026-12-07T10:00:00.000Z',
          updated_at: '2026-12-07T10:00:00.000Z',
        },
      ];

      __database.getAllAsync.mockResolvedValue(notes);

      const result = await getNotes();

      expect(result).toEqual(notes);

      expect(__database.getAllAsync).toHaveBeenCalledWith(
        expect.stringContaining('SELECT * FROM notes')
      );
    });

    it('throws an error when fetching notes fails', async () => {
      __database.getAllAsync.mockRejectedValue(
        new Error('Database error')
      );

      await expect(getNotes()).rejects.toThrow(
        'Database error'
      );
    });
  });

  // deleteNote

  describe('deleteNote', () => {
    it('deletes a note by id', async () => {
      __database.runAsync.mockResolvedValue({
        changes: 1,
        lastInsertRowId: 0,
      });

      const result = await deleteNote(10);

      expect(result.changes).toBe(1);

      expect(__database.runAsync).toHaveBeenCalledWith(
        'DELETE FROM notes WHERE id = ?',
        10
      );
    });

    it('returns zero changes when note does not exist', async () => {
      __database.runAsync.mockResolvedValue({
        changes: 0,
        lastInsertRowId: 0,
      });

      const result = await deleteNote(999);

      expect(result.changes).toBe(0);
    });

    it('throws an error when deleting note fails', async () => {
      __database.runAsync.mockRejectedValue(
        new Error('Database error')
      );

      await expect(deleteNote(10)).rejects.toThrow(
        'Database error'
      );
    });
  });

  // updateNote

  describe('updateNote', () => {
    it('updates a note', async () => {
      __database.runAsync.mockResolvedValue({
        changes: 1,
        lastInsertRowId: 0,
      });

      const result = await updateNote(
        10,
        'New title',
        'New content'
      );

      expect(result.changes).toBe(1);

      expect(__database.runAsync).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE notes'),
        'New title',
        'New content',
        expect.any(String),
        10
      );
    });

    it('returns zero changes when note does not exist', async () => {
      __database.runAsync.mockResolvedValue({
        changes: 0,
        lastInsertRowId: 0,
      });

      const result = await updateNote(
        999,
        'Title',
        'Content'
      );

      expect(result.changes).toBe(0);
    });

    it('throws an error when updating note fails', async () => {
      __database.runAsync.mockRejectedValue(
        new Error('Database error')
      );

      await expect(
        updateNote(10, 'Title', 'Content')
      ).rejects.toThrow('Database error');
    });
  });

  // getNoteById

  describe('getNoteById', () => {
    it('returns a note by id', async () => {
      const note: Note = {
        id: 10,
        title: 'Title',
        content: 'Content',
        pinned: 0,
        created_at: '2026-12-07T10:00:00.000Z',
        updated_at: '2026-12-07T10:00:00.000Z',
      };

      __database.getFirstAsync.mockResolvedValue(note);

      const result = await getNoteById(10);

      expect(result).toEqual(note);

      expect(__database.getFirstAsync).toHaveBeenCalledWith(
        'SELECT * FROM notes WHERE id = ?',
        10
      );
    });

    it('returns null when note does not exist', async () => {
      __database.getFirstAsync.mockResolvedValue(null);

      const result = await getNoteById(999);

      expect(result).toBeNull();
    });

    it('throws an error when fetching note fails', async () => {
      __database.getFirstAsync.mockRejectedValue(
        new Error('Database error')
      );

      await expect(getNoteById(10)).rejects.toThrow(
        'Database error'
      );
    });
  });
});
