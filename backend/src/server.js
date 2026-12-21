import express from 'express';
import cors from 'cors';
import * as store from './store.js';
import * as auth from './auth.js';

const app = express();
app.use(cors());
app.use(express.json());

// Runs an action, then returns the fresh state plus a short message for the toast.
const run = (fn) => (req, res) => {
  try {
    const message = fn(req.body || {}, req.params, req.user);
    res.json({ state: store.getState(req.user), message });
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message });
  }
};

const open = (fn) => (req, res) => {
  try {
    res.json(fn(req.body || {}));
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message });
  }
};

app.post('/api/signup', open(auth.signup));
app.post('/api/login', open(auth.login));
app.use('/api', auth.requireUser); // everything below needs a login

app.post('/api/logout', (req, res) => { auth.logout(req); res.json({}); });
app.get('/api/state', (req, res) => res.json({ state: store.getState(req.user) }));
app.post('/api/rentals', run((b, p, me) => store.requestRent(me, b.itemId, b.days)));
app.post('/api/rentals/:id/approve', run((b, p, me) => store.approve(me, +p.id)));
app.post('/api/rentals/:id/pickup', run((b, p, me) => store.pickup(me, +p.id, b.otp)));
app.post('/api/rentals/:id/return', run((b, p, me) => store.ret(me, +p.id, b.otp)));
app.post('/api/items', run((b, p, me) => store.listItem(me, b)));
app.post('/api/reset', run(() => { store.reset(); return 'Demo data reset'; }));

export default app;
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => console.log(`CampusVault API on http://localhost:${PORT}`));
}
