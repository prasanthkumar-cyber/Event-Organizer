import crypto from 'crypto';
import { getDb } from './db.js';

// Password hashing helpers using Node.js built-in crypto
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, hash] = storedHash.split(':');
  const verifyHash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return hash === verifyHash;
}

// User Services
export async function registerUser({ name, email, password, role = 'attendee' }) {
  const db = await getDb();
  const existing = await db.get(`SELECT id FROM users WHERE email = ?`, [email.toLowerCase().trim()]);
  if (existing) {
    throw new Error('An account with this email address already exists.');
  }

  const password_hash = hashPassword(password);
  const now = new Date().toISOString();
  
  const result = await db.run(
    `INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)`,
    [name.trim(), email.toLowerCase().trim(), password_hash, role, now]
  );

  return getUserById(result.lastID);
}

export async function loginUser({ email, password }) {
  const db = await getDb();
  const user = await db.get(`SELECT * FROM users WHERE email = ?`, [email.toLowerCase().trim()]);
  if (!user) {
    throw new Error('Invalid email or password.');
  }

  const isValid = verifyPassword(password, user.password_hash);
  if (!isValid) {
    throw new Error('Invalid email or password.');
  }

  const { password_hash, ...userProfile } = user;
  return userProfile;
}

export async function getUserById(id) {
  const db = await getDb();
  const user = await db.get(`SELECT id, name, email, role, created_at FROM users WHERE id = ?`, [id]);
  return user || null;
}

// Overbooking & Event Services
export function computeMaxRegistrations(venueCapacity, noShowRate) {
  if (noShowRate >= 1.0) {
    throw new Error('No-show rate must be less than 1.0');
  }
  return Math.floor(venueCapacity / (1 - noShowRate));
}

export function calculateEventStatus(event) {
  const now = new Date();
  const startTime = event.start_time ? new Date(event.start_time) : (event.event_date ? new Date(event.event_date) : null);
  const endTime = event.end_time ? new Date(event.end_time) : (startTime ? new Date(startTime.getTime() + 4 * 3600 * 1000) : null);

  if (!startTime) return 'upcoming';

  if (now >= startTime && now <= endTime) {
    return 'ongoing';
  } else if (now < startTime) {
    return 'upcoming';
  } else {
    return 'ended';
  }
}

export async function createEvent({
  name,
  description = '',
  venue_capacity,
  no_show_rate,
  category_tag = 'General',
  location = 'Main Auditorium',
  event_date,
  start_time,
  end_time,
  organizer_id
}) {
  const db = await getDb();
  const max_registrations = computeMaxRegistrations(venue_capacity, no_show_rate);
  const now = new Date().toISOString();

  const effectiveStart = start_time || event_date || now;
  const effectiveEnd = end_time || new Date(new Date(effectiveStart).getTime() + 4 * 3600 * 1000).toISOString();

  const result = await db.run(
    `INSERT INTO events (name, description, venue_capacity, no_show_rate, max_registrations, category_tag, location, event_date, start_time, end_time, organizer_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      name,
      description,
      venue_capacity,
      no_show_rate,
      max_registrations,
      category_tag || 'General',
      location || 'Main Auditorium',
      event_date || effectiveStart,
      effectiveStart,
      effectiveEnd,
      organizer_id || null,
      now
    ]
  );

  return getEventById(result.lastID);
}

export async function getEvents(filters = {}) {
  const db = await getDb();
  const { status, tag, location, search, date } = filters;

  let events = await db.all(`SELECT * FROM events ORDER BY id DESC`);

  // Augment events with dynamic status and registration metrics
  const augmentedEvents = await Promise.all(
    events.map(async (event) => {
      const computedStatus = calculateEventStatus(event);
      
      const countRow = await db.get(
        `SELECT COUNT(*) as count FROM registrations 
         WHERE event_id = ? AND status IN ('registered', 'confirmed', 'promoted')`,
        [event.id]
      );
      
      return {
        ...event,
        category_tag: event.category_tag || 'General',
        location: event.location || 'Main Auditorium',
        status: computedStatus,
        registered_count: countRow ? countRow.count : 0,
        spots_left: Math.max(0, event.max_registrations - (countRow ? countRow.count : 0))
      };
    })
  );

  // Apply filters safely
  let filtered = augmentedEvents;

  if (status && status !== 'all') {
    filtered = filtered.filter(e => e.status === status.toLowerCase());
  }

  if (tag && tag !== 'all') {
    filtered = filtered.filter(e => (e.category_tag || 'General').toLowerCase() === tag.toLowerCase());
  }

  if (location && location !== 'all') {
    filtered = filtered.filter(e => (e.location || 'Main Auditorium').toLowerCase().includes(location.toLowerCase()));
  }

  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(e => 
      e.name.toLowerCase().includes(q) || 
      (e.description && e.description.toLowerCase().includes(q)) ||
      (e.location && e.location.toLowerCase().includes(q))
    );
  }

  if (date) {
    filtered = filtered.filter(e => {
      if (!e.start_time) return true;
      return e.start_time.startsWith(date);
    });
  }

  // Sort order: Ongoing -> Upcoming -> Ended
  const statusPriority = { ongoing: 1, upcoming: 2, ended: 3 };
  filtered.sort((a, b) => statusPriority[a.status] - statusPriority[b.status]);

  return filtered;
}

export async function getEventById(id) {
  const db = await getDb();
  const event = await db.get(`SELECT * FROM events WHERE id = ?`, [id]);
  if (!event) return null;

  const countRow = await db.get(
    `SELECT COUNT(*) as count FROM registrations 
     WHERE event_id = ? AND status IN ('registered', 'confirmed', 'promoted')`,
    [event.id]
  );

  const status = calculateEventStatus(event);
  return {
    ...event,
    category_tag: event.category_tag || 'General',
    location: event.location || 'Main Auditorium',
    status,
    registered_count: countRow ? countRow.count : 0,
    spots_left: Math.max(0, event.max_registrations - (countRow ? countRow.count : 0))
  };
}

export async function registerAttendee(eventId, { attendee_name, attendee_email }) {
  const db = await getDb();
  const event = await getEventById(eventId);
  if (!event) return null;

  const countRow = await db.get(
    `SELECT COUNT(*) as count FROM registrations 
     WHERE event_id = ? AND status IN ('registered', 'confirmed', 'promoted')`,
    [eventId]
  );

  const currentCount = countRow.count;
  let status = 'registered';
  let waitlist_position = null;

  if (currentCount >= event.max_registrations) {
    status = 'waitlisted';
    const waitlistRow = await db.get(
      `SELECT COUNT(*) as count FROM registrations 
       WHERE event_id = ? AND status = 'waitlisted'`,
      [eventId]
    );
    waitlist_position = waitlistRow.count + 1;
  }

  const now = new Date().toISOString();
  const result = await db.run(
    `INSERT INTO registrations (event_id, attendee_name, attendee_email, status, confidence, waitlist_position, checked_in, created_at)
     VALUES (?, ?, ?, ?, 'high', ?, 0, ?)`,
    [eventId, attendee_name, attendee_email, status, waitlist_position, now]
  );

  return getRegistrationById(result.lastID);
}

export async function getRegistrationById(id) {
  const db = await getDb();
  const reg = await db.get(`SELECT * FROM registrations WHERE id = ?`, [id]);
  if (!reg) return null;
  return {
    ...reg,
    checked_in: Boolean(reg.checked_in)
  };
}

export async function getUserRegistrations(email) {
  const db = await getDb();
  const rows = await db.all(
    `SELECT r.*, e.name as event_name, e.description as event_description, 
            e.location as event_location, e.category_tag, e.event_date, e.start_time, e.end_time
     FROM registrations r
     JOIN events e ON r.event_id = e.id
     WHERE LOWER(r.attendee_email) = ?
     ORDER BY r.id DESC`,
    [email.toLowerCase().trim()]
  );

  return rows.map(r => ({
    ...r,
    checked_in: Boolean(r.checked_in)
  }));
}

export async function promoteFromWaitlist(eventId) {
  const db = await getDb();
  const topWaitlisted = await db.get(
    `SELECT * FROM registrations 
     WHERE event_id = ? AND status = 'waitlisted' 
     ORDER BY waitlist_position ASC LIMIT 1`,
    [eventId]
  );

  if (topWaitlisted) {
    await db.run(
      `UPDATE registrations SET status = 'promoted', waitlist_position = NULL WHERE id = ?`,
      [topWaitlisted.id]
    );
    return getRegistrationById(topWaitlisted.id);
  }
  return null;
}

export async function reconfirmRegistration(registrationId, confirmed) {
  const db = await getDb();
  const reg = await getRegistrationById(registrationId);
  if (!reg) return null;

  if (confirmed) {
    await db.run(`UPDATE registrations SET status = 'confirmed' WHERE id = ?`, [registrationId]);
  } else {
    await db.run(`UPDATE registrations SET status = 'declined' WHERE id = ?`, [registrationId]);
    await promoteFromWaitlist(reg.event_id);
  }

  return getRegistrationById(registrationId);
}

export async function simulateTimeCheck(eventId) {
  const db = await getDb();
  const result = await db.run(
    `UPDATE registrations SET confidence = 'low' 
     WHERE event_id = ? AND status = 'registered'`,
    [eventId]
  );
  return result.changes;
}

export async function getDashboardMetrics(eventId) {
  const db = await getDb();
  const rows = await db.all(
    `SELECT status, confidence, checked_in FROM registrations WHERE event_id = ?`,
    [eventId]
  );

  let total_registered = 0;
  let confirmed_count = 0;
  let checked_in_count = 0;
  let waitlisted_count = 0;
  let low_confidence_count = 0;

  for (const row of rows) {
    if (['registered', 'confirmed', 'promoted'].includes(row.status)) {
      total_registered++;
    }
    if (row.status === 'confirmed') {
      confirmed_count++;
    }
    if (row.checked_in) {
      checked_in_count++;
    }
    if (row.status === 'waitlisted') {
      waitlisted_count++;
    }
    if (row.confidence === 'low' && row.status === 'registered') {
      low_confidence_count++;
    }
  }

  return {
    event_id: Number(eventId),
    total_registered,
    confirmed_count,
    checked_in_count,
    waitlisted_count,
    low_confidence_count
  };
}

export async function checkInNext(eventId) {
  const db = await getDb();
  const nextAttendee = await db.get(
    `SELECT * FROM registrations 
     WHERE event_id = ? AND status = 'confirmed' AND checked_in = 0 
     ORDER BY created_at ASC LIMIT 1`,
    [eventId]
  );

  if (nextAttendee) {
    await db.run(`UPDATE registrations SET checked_in = 1 WHERE id = ?`, [nextAttendee.id]);
    return getRegistrationById(nextAttendee.id);
  }

  return null;
}
