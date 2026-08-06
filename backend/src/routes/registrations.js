import { Router } from 'express';
import { reconfirmRegistration, getUserRegistrations } from '../services.js';

const router = Router();

router.get('/my-registrations', async (req, res) => {
  try {
    const email = req.query.email || req.headers['x-user-email'];
    if (!email) {
      return res.status(400).json({ detail: 'Email query parameter or x-user-email header is required.' });
    }
    const registrations = await getUserRegistrations(email);
    res.json(registrations);
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
});

router.post('/:id/reconfirm', async (req, res) => {
  try {
    const { confirmed } = req.body;
    if (confirmed === undefined) {
      return res.status(400).json({ detail: 'confirmed boolean field is required' });
    }
    const reg = await reconfirmRegistration(req.params.id, Boolean(confirmed));
    if (!reg) {
      return res.status(404).json({ detail: 'Registration not found' });
    }
    res.json(reg);
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
});

export default router;
