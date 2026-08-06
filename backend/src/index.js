import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { getDb } from './db.js';
import authRouter from './routes/auth.js';
import eventsRouter from './routes/events.js';
import registrationsRouter from './routes/registrations.js';
import adminRouter from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors({
  origin: true,
  credentials: true
}));

app.use(express.json());

// Mount API Routers
app.use('/api/auth', authRouter);
app.use('/api/events', eventsRouter);
app.use('/api/registrations', registrationsRouter);
app.use('/api/admin', adminRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'EventFlow Node.js API running' });
});

// Serve frontend static build in production / Render
const frontendDist = path.resolve(__dirname, '../../frontend/dist');
const publicDist = path.resolve(__dirname, '../public');

const staticPath = fs.existsSync(frontendDist) ? frontendDist : (fs.existsSync(publicDist) ? publicDist : null);

if (staticPath) {
  app.use(express.static(staticPath));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(staticPath, 'index.html'));
    }
  });
} else {
  app.get('/', (req, res) => {
    res.json({ status: 'Event Platform Node.js API running' });
  });
}

// Initialize Database & Start Server
getDb().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Node.js Backend Server is running on http://0.0.0.0:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
});
