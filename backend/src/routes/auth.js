import { Router } from 'express';
import { registerUser, loginUser, getUserById } from '../services.js';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ detail: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ detail: 'Password must be at least 6 characters.' });
    }
    const user = await registerUser({ name, email, password, role });
    res.status(201).json({ message: 'Account created successfully', user });
  } catch (err) {
    res.status(400).json({ detail: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ detail: 'Email and password are required.' });
    }
    const user = await loginUser({ email, password });
    res.json({ message: 'Login successful', user });
  } catch (err) {
    res.status(401).json({ detail: err.message });
  }
});

router.get('/me', async (req, res) => {
  // Simple token/id header check or dummy profile endpoint
  const userId = req.headers['x-user-id'];
  if (!userId) {
    return res.status(401).json({ detail: 'Not authenticated' });
  }
  const user = await getUserById(userId);
  if (!user) {
    return res.status(404).json({ detail: 'User not found' });
  }
  res.json(user);
});

export default router;
