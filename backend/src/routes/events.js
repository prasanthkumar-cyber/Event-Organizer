import { Router } from 'express';
import {
  createEvent,
  getEvents,
  getEventById,
  registerAttendee,
  getDashboardMetrics,
  checkInNext
} from '../services.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const { 
      name, 
      description,
      venue_capacity, 
      no_show_rate, 
      category_tag,
      location,
      event_date,
      start_time,
      end_time,
      organizer_id
    } = req.body;

    if (!name || venue_capacity === undefined || no_show_rate === undefined) {
      return res.status(400).json({ detail: 'name, venue_capacity, and no_show_rate are required' });
    }

    const event = await createEvent({
      name,
      description,
      venue_capacity: Number(venue_capacity),
      no_show_rate: Number(no_show_rate),
      category_tag,
      location,
      event_date,
      start_time,
      end_time,
      organizer_id: organizer_id ? Number(organizer_id) : null
    });

    res.status(201).json(event);
  } catch (err) {
    res.status(400).json({ detail: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      tag: req.query.tag,
      location: req.query.location,
      search: req.query.search,
      date: req.query.date
    };
    const events = await getEvents(filters);
    res.json(events);
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const event = await getEventById(req.params.id);
    if (!event) {
      return res.status(404).json({ detail: 'Event not found' });
    }
    res.json(event);
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
});

router.post('/:id/register', async (req, res) => {
  try {
    const { attendee_name, attendee_email } = req.body;
    if (!attendee_name || !attendee_email) {
      return res.status(400).json({ detail: 'attendee_name and attendee_email are required' });
    }
    const reg = await registerAttendee(req.params.id, { attendee_name, attendee_email });
    if (!reg) {
      return res.status(404).json({ detail: 'Event not found' });
    }
    res.status(201).json(reg);
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
});

router.get('/:id/dashboard', async (req, res) => {
  try {
    const event = await getEventById(req.params.id);
    if (!event) {
      return res.status(404).json({ detail: 'Event not found' });
    }
    const metrics = await getDashboardMetrics(req.params.id);
    res.json(metrics);
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
});

router.post('/:id/checkin', async (req, res) => {
  try {
    const reg = await checkInNext(req.params.id);
    if (!reg) {
      return res.status(404).json({ detail: 'No confirmed attendee waiting to check in' });
    }
    res.json(reg);
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
});

export default router;
