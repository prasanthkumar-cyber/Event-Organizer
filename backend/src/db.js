import { open } from 'sqlite';
import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, '../events.db');

let dbInstance = null;

export async function getDb() {
  if (!dbInstance) {
    dbInstance = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });
    await initDb(dbInstance);
  }
  return dbInstance;
}

async function initDb(db) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'attendee',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      venue_capacity INTEGER NOT NULL,
      no_show_rate REAL NOT NULL,
      max_registrations INTEGER NOT NULL,
      category_tag TEXT DEFAULT 'General',
      location TEXT DEFAULT 'Main Auditorium',
      event_date TEXT,
      start_time TEXT,
      end_time TEXT,
      organizer_id INTEGER,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL,
      attendee_name TEXT NOT NULL,
      attendee_email TEXT NOT NULL,
      status TEXT DEFAULT 'registered',
      confidence TEXT DEFAULT 'high',
      waitlist_position INTEGER,
      checked_in INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (event_id) REFERENCES events (id)
    );
  `);

  // Safe migration for pre-existing database files created with older schema
  const columnsToAdd = [
    { name: 'description', type: 'TEXT' },
    { name: 'category_tag', type: "TEXT DEFAULT 'General'" },
    { name: 'location', type: "TEXT DEFAULT 'Main Auditorium'" },
    { name: 'start_time', type: 'TEXT' },
    { name: 'end_time', type: 'TEXT' },
    { name: 'organizer_id', type: 'INTEGER' }
  ];

  for (const col of columnsToAdd) {
    try {
      await db.exec(`ALTER TABLE events ADD COLUMN ${col.name} ${col.type};`);
    } catch (e) {
      // Column already exists, ignore error
    }
  }

  // Seed sample events if events table is empty
  const countRow = await db.get(`SELECT COUNT(*) as count FROM events`);
  if (countRow.count === 0) {
    const now = new Date();
    
    // Ongoing event (started 1h ago, ends in 2h)
    const ongoingStart = new Date(now.getTime() - 3600 * 1000).toISOString();
    const ongoingEnd = new Date(now.getTime() + 7200 * 1000).toISOString();

    // Upcoming event (starts in 2 days)
    const upcomingStart = new Date(now.getTime() + 48 * 3600 * 1000).toISOString();
    const upcomingEnd = new Date(now.getTime() + (48 * 3600 + 7200) * 1000).toISOString();

    // Ended event (ended 3 days ago)
    const endedStart = new Date(now.getTime() - 72 * 3600 * 1000).toISOString();
    const endedEnd = new Date(now.getTime() - 70 * 3600 * 1000).toISOString();

    await db.run(`
      INSERT INTO events (name, description, venue_capacity, no_show_rate, max_registrations, category_tag, location, event_date, start_time, end_time)
      VALUES 
      ('Global AI & Tech Expo 2026', 'Annual conference showcasing breakthrough agentic AI models.', 500, 0.40, 833, 'Tech', 'San Francisco Convention Center', ?, ?, ?),
      ('Future of Web Development Summit', 'Deep dive into modern full-stack web frameworks.', 200, 0.30, 285, 'Workshop', 'Virtual (Online Event)', ?, ?, ?),
      ('Summer Indie Music Fest', 'Live indie music performances with food trucks and art installations.', 1000, 0.35, 1538, 'Music', 'Austin Central Park', ?, ?, ?)
    `, 
    ongoingStart, ongoingStart, ongoingEnd,
    upcomingStart, upcomingStart, upcomingEnd,
    endedStart, endedStart, endedEnd
    );
  }
}
