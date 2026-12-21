import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { ME, seedItems, seedRentals } from './seed.js';

const DOMAIN = '@campus.edu.in';
const users = new Map(); // email -> { name, salt, hash }
const sessions = new Map(); // token -> name
const hashOf = (pw, salt) => scryptSync(pw, salt, 32);
const fail = (msg, status = 400) => { const e = new Error(msg); e.status = status; throw e; };

// Names identify owners and borrowers, so they must be unique (seed names included).
const taken = new Set([...seedItems.map((i) => i.owner), ...seedRentals.map((r) => r.borrower)].map((n) => n.toLowerCase()));
taken.delete(ME.toLowerCase());

function add(name, email, password) {
  const salt = randomBytes(16);
  users.set(email, { name, salt, hash: hashOf(password, salt) });
  taken.add(name.toLowerCase());
}
add(ME, 'aarav' + DOMAIN, 'demo1234'); // demo account

const open = (name) => {
  const token = randomBytes(24).toString('hex');
  sessions.set(token, name);
  return { token, name };
};

export const isUser = (name) => [...users.values()].some((u) => u.name === name);

export function signup(b) {
  const name = String(b.name || '').trim().replace(/\s+/g, ' ');
  const email = String(b.email || '').trim().toLowerCase();
  const password = String(b.password || '');
  if (!name) fail('Enter your name.');
  if (!email.endsWith(DOMAIN) || email.length === DOMAIN.length) fail(`Use your ${DOMAIN} email.`);
  if (password.length < 8) fail('Password needs at least 8 characters.');
  if (users.has(email)) fail('This email already has an account. Log in instead.');
  if (taken.has(name.toLowerCase())) fail('That name is taken. Add an initial or surname.');
  add(name, email, password);
  return open(name);
}

export function login(b) {
  const u = users.get(String(b.email || '').trim().toLowerCase());
  if (!u || !timingSafeEqual(u.hash, hashOf(String(b.password || ''), u.salt))) fail('Wrong email or password.', 401);
  return open(u.name);
}

export function requireUser(req, res, next) {
  req.user = sessions.get((req.headers.authorization || '').replace('Bearer ', ''));
  if (!req.user) return res.status(401).json({ error: 'Please log in again.' });
  next();
}

export const logout = (req) => sessions.delete((req.headers.authorization || '').replace('Bearer ', ''));
