import crypto from 'node:crypto';
import { ME, STARTING_BALANCE, DEMO_EMAIL, DEMO_PASSWORD, seedItems, seedRentals } from './seed.js';

const LISTING_REWARD = 20;
const ICONS = { Formals: '🧥', Footwear: '👞', Electronics: '🔌', 'Lab Gear': '🥼' };
const clone = (o) => JSON.parse(JSON.stringify(o));

let world; // shared marketplace: items + rentals
let users; // email -> account, with its own wallet
const sessions = new Map(); // token -> email
const attempts = new Map(); // email -> failed login count (simple brute-force guard)
let nextId = 100;

const newWallet = () => ({
  balance: STARTING_BALANCE,
  escrow: 0,
  ledger: [{ id: 1, type: 'SIGNUP_BONUS', amount: STARTING_BALANCE, note: 'Welcome to CampusVault' }],
});
// Compares every character so the time taken doesn't reveal how much matched.
const sameText = (a, b) => a.length === b.length && [...a].reduce((d, c, i) => d | (c.charCodeAt(0) ^ b.charCodeAt(i)), 0) === 0;
const hash = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
const makeUser = (name, email, password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  return { name, email, salt, hash: hash(password, salt), ...newWallet() };
};
// Names used by the demo listings can't be claimed by a new account.
const reserved = new Set([...seedItems.map((i) => i.owner), ...seedRentals.flatMap((r) => [r.owner, r.borrower])].map((n) => n.toLowerCase()));

// Resets the marketplace and every wallet. Accounts and sessions are kept.
export function reset() {
  world = { items: clone(seedItems), rentals: clone(seedRentals) };
  if (!users) users = new Map([[DEMO_EMAIL, makeUser(ME, DEMO_EMAIL, DEMO_PASSWORD)]]);
  else for (const u of users.values()) Object.assign(u, newWallet());
}
reset();

const fail = (msg, status = 400) => { const e = new Error(msg); e.status = status; throw e; };

// ---- accounts ----
const startSession = (u) => {
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, u.email);
  return { token, name: u.name };
};

export function signup(b) {
  const name = String(b.name || '').trim().replace(/\s+/g, ' ');
  const email = String(b.email || '').trim().toLowerCase();
  const password = String(b.password || '');
  if (name.length < 2 || name.length > 40) fail('Enter your full name (2 to 40 characters).');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('Enter a valid email address.');
  if (password.length < 6) fail('Password must be at least 6 characters.');
  if (users.has(email)) fail('An account with this email already exists. Sign in instead.', 409);
  const lower = name.toLowerCase();
  if (reserved.has(lower) || [...users.values()].some((u) => u.name.toLowerCase() === lower)) fail('That name is already taken. Add a surname or initial.', 409);
  const u = makeUser(name, email, password);
  users.set(email, u);
  return startSession(u);
}

export function login(b) {
  const email = String(b.email || '').trim().toLowerCase();
  if ((attempts.get(email) || 0) >= 8) fail('Too many attempts. Restart the server or try again later.', 429);
  const u = users.get(email);
  const h = hash(String(b.password || ''), u ? u.salt : 'no-such-user');
  if (!u || !sameText(h, u.hash)) {
    attempts.set(email, (attempts.get(email) || 0) + 1);
    fail('Incorrect email or password.', 401);
  }
  attempts.delete(email);
  return startSession(u);
}

export const logout = (token) => { sessions.delete(token); };

export function userFor(token) {
  const u = users.get(sessions.get(token));
  if (!u) fail('Please sign in again.', 401);
  return u;
}

// ---- marketplace (every action runs as the signed-in user `u`) ----
export const getState = (u) => ({
  balance: u.balance,
  escrow: u.escrow,
  ledger: clone(u.ledger),
  items: clone(world.items),
  rentals: clone(world.rentals.filter((r) => r.borrower === u.name || r.owner === u.name)),
  me: u.name,
});

const log = (u, type, amount, note) => u.ledger.unshift({ id: ++nextId, type, amount, note });
const otp = () => String(1000 + Math.floor(Math.random() * 9000));
const find = (u, id, status) => {
  const r = world.rentals.find((x) => x.id === id);
  if (!r) fail('Rental not found.');
  if (r.borrower !== u.name && r.owner !== u.name) fail('This rental is not yours.', 403);
  if (r.status !== status) fail(`This rental is ${r.status}, not ${status}.`);
  return r;
};
const itemOf = (r) => world.items.find((i) => i.id === r.itemId);
const accountNamed = (name) => [...users.values()].find((x) => x.name === name);
// OTP is only checked when one is sent (demo buttons skip it).
const checkOtp = (given, expected) => { if (given !== undefined && given !== expected) fail('Wrong OTP. Check the code and try again.'); };

export function requestRent(u, itemId, days) {
  const item = world.items.find((i) => i.id === itemId);
  if (!item) fail('Item not found.');
  if (item.owner === u.name) fail('This is your own listing.');
  days = Number(days);
  if (!Number.isInteger(days) || days < 1 || days > 5) fail('Choose 1 to 5 days.');
  const rent = item.rate * days;
  const total = rent + item.dep;
  if (total > u.balance) fail(`You need ${total - u.balance} more Coins.`);
  u.balance -= total;
  u.escrow += total;
  world.rentals.unshift({ id: ++nextId, itemId, borrower: u.name, owner: item.owner, days, rent, dep: item.dep, status: 'REQUESTED', otp: null, rotp: null });
  log(u, 'ESCROW_LOCK', -total, item.title);
  return `${total} Coins locked in escrow`;
}

export function approve(u, id) {
  const r = find(u, id, 'REQUESTED');
  r.status = 'APPROVED';
  r.otp = otp();
  return 'Request approved. Pickup OTP generated.';
}

export function pickup(u, id, given) {
  const r = find(u, id, 'APPROVED');
  checkOtp(given, r.otp);
  r.status = 'PICKED UP';
  r.rotp = otp();
  return 'Pickup verified!';
}

export function ret(u, id, given) {
  const r = find(u, id, 'PICKED UP');
  checkOtp(given, r.rotp);
  r.status = 'RETURNED';
  const title = itemOf(r).title;
  // Settle both sides. Demo listing owners/borrowers have no account, so they're skipped.
  const borrower = accountNamed(r.borrower);
  const owner = accountNamed(r.owner);
  if (borrower) {
    borrower.balance += r.dep;
    borrower.escrow -= r.rent + r.dep;
    log(borrower, 'DEPOSIT_REFUND', r.dep, title);
    log(borrower, 'RENT_PAID', 0, `${r.rent} coins released from escrow to ${r.owner}`);
  }
  if (owner) {
    owner.balance += r.rent;
    log(owner, 'RENT_EARNED', r.rent, `${title} · ${r.borrower}`);
  }
  return r.borrower === u.name ? `${r.dep} Coins deposit refunded` : `+${r.rent} Coins rent earned`;
}

export function listItem(u, b) {
  const title = String(b.title || '').trim();
  const size = String(b.size || '').trim();
  const rate = Number(b.rate);
  const dep = Number(b.dep);
  if (!title || !size || !(rate > 0) || !(dep >= 0) || b.dep === '') fail('Fill in every field to list your item.');
  world.items.unshift({ id: ++nextId, title, cat: b.cat, size, cond: 'Good', block: b.block, owner: u.name, rate, dep, hyg: b.hyg, ic: ICONS[b.cat] || '📦' });
  u.balance += LISTING_REWARD;
  log(u, 'LISTING_REWARD', LISTING_REWARD, title);
  return `+${LISTING_REWARD} Coins earned for listing`;
}
