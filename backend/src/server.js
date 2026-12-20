import express from 'express';
import cors from 'cors';
import * as store from './store.js';

const app = express();
app.use(cors());
app.use(express.json());

// Runs an action, then returns the fresh state plus a short message for the toast.
const run = (fn) => (req, res) => {
  try {
    const message = fn(req.body || {}, req.params);
    res.json({ state: store.getState(), message });
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message });
  }
};

app.get('/api/state', (req, res) => res.json({ state: store.getState() }));
app.post('/api/rentals', run((b) => store.requestRent(b.itemId, b.days)));
app.post('/api/rentals/:id/approve', run((b, p) => store.approve(+p.id)));
app.post('/api/rentals/:id/pickup', run((b, p) => store.pickup(+p.id, b.otp)));
app.post('/api/rentals/:id/return', run((b, p) => store.ret(+p.id, b.otp)));
app.post('/api/items', run((b) => store.listItem(b)));
app.post('/api/reset', run(() => { store.reset(); return 'Demo data reset'; }));

export default app;
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => console.log(`CampusVault API on http://localhost:${PORT}`));
}
