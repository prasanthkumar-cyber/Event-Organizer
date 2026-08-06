import { Router } from 'express';
import { simulateTimeCheck } from '../services.js';

const router = Router();

router.post('/simulate-time', async (req, res) => {
  try {
    const { event_id } = req.body;
    if (!event_id) {
      return res.status(400).json({ detail: 'event_id field is required' });
    }
    const count = await simulateTimeCheck(event_id);
    res.json({ message: `Simulated time check. Updated ${count} registrations to low confidence.` });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
});

export default router;
