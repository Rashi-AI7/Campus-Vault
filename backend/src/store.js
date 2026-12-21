import { STARTING_BALANCE, seedItems, seedRentals } from './seed.js';
import { isUser } from './auth.js';

const LISTING_REWARD = 20;
const ICONS = { Formals: '🧥', Footwear: '👞', Electronics: '🔌', 'Lab Gear': '🥼' };
const clone = (o) => JSON.parse(JSON.stringify(o));

let s;
let nextId = 100;

export function reset() {
  s = { wallets: {}, items: clone(seedItems), rentals: clone(seedRentals) };
}
reset();

// Every user gets their own balance, escrow and ledger.
const wallet = (name) => (s.wallets[name] ??= {
  balance: STARTING_BALANCE,
  escrow: 0,
  ledger: [{ id: 1, type: 'SIGNUP_BONUS', amount: STARTING_BALANCE, note: 'Welcome to CampusVault' }],
});

// A user only sees rentals they are part of. `demo` = the other person has no account.
export const getState = (me) => clone({
  ...wallet(me),
  items: s.items,
  rentals: s.rentals
    .filter((r) => r.owner === me || r.borrower === me)
    .map((r) => ({ ...r, demo: !isUser(r.owner === me ? r.borrower : r.owner) })),
  me,
});

const fail = (msg) => { const e = new Error(msg); e.status = 400; throw e; };
const log = (name, type, amount, note) => wallet(name).ledger.unshift({ id: ++nextId, type, amount, note });
const otp = () => String(1000 + Math.floor(Math.random() * 9000));
// The owner acts on a rental. The borrower may only stand in for a demo owner.
const allow = (r, me) => { if (r.owner !== me && !(r.borrower === me && !isUser(r.owner))) fail('Only the owner can do this.'); };
const find = (id, status) => {
  const r = s.rentals.find((x) => x.id === id);
  if (!r) fail('Rental not found.');
  if (r.status !== status) fail(`This rental is ${r.status}, not ${status}.`);
  return r;
};
const itemOf = (r) => s.items.find((i) => i.id === r.itemId);
// OTP is only checked when one is sent (demo buttons skip it).
const checkOtp = (given, expected) => { if (given !== undefined && given !== expected) fail('Wrong OTP. Check the code and try again.'); };

export function requestRent(me, itemId, days) {
  const item = s.items.find((i) => i.id === itemId);
  if (!item) fail('Item not found.');
  if (item.owner === me) fail('This is your own listing.');
  days = Number(days);
  if (!Number.isInteger(days) || days < 1 || days > 5) fail('Choose 1 to 5 days.');
  const rent = item.rate * days;
  const total = rent + item.dep;
  const w = wallet(me);
  if (total > w.balance) fail(`You need ${total - w.balance} more Coins.`);
  w.balance -= total;
  w.escrow += total;
  s.rentals.unshift({ id: ++nextId, itemId, borrower: me, owner: item.owner, days, rent, dep: item.dep, status: 'REQUESTED', otp: null, rotp: null });
  log(me, 'ESCROW_LOCK', -total, item.title);
  return `${total} Coins locked in escrow`;
}

export function approve(me, id) {
  const r = find(id, 'REQUESTED');
  allow(r, me);
  r.status = 'APPROVED';
  r.otp = otp();
  return 'Request approved. Pickup OTP generated.';
}

export function pickup(me, id, given) {
  const r = find(id, 'APPROVED');
  allow(r, me);
  checkOtp(given, r.otp);
  r.status = 'PICKED UP';
  r.rotp = otp();
  return 'Pickup verified!';
}

export function ret(me, id, given) {
  const r = find(id, 'PICKED UP');
  allow(r, me);
  checkOtp(given, r.rotp);
  r.status = 'RETURNED';
  const title = itemOf(r).title;
  if (isUser(r.borrower)) {
    const w = wallet(r.borrower);
    w.balance += r.dep;
    w.escrow -= r.rent + r.dep;
    log(r.borrower, 'DEPOSIT_REFUND', r.dep, title);
    log(r.borrower, 'RENT_PAID', 0, `${r.rent} coins released from escrow to ${r.owner}`);
  }
  if (isUser(r.owner)) {
    wallet(r.owner).balance += r.rent;
    log(r.owner, 'RENT_EARNED', r.rent, `${title} · ${r.borrower}`);
  }
  return r.borrower === me ? `${r.dep} Coins deposit refunded` : `+${r.rent} Coins rent earned`;
}

export function listItem(me, b) {
  const title = String(b.title || '').trim();
  const size = String(b.size || '').trim();
  const rate = Number(b.rate);
  const dep = Number(b.dep);
  if (!title || !size || !(rate > 0) || !(dep >= 0) || b.dep === '') fail('Fill in every field to list your item.');
  s.items.unshift({ id: ++nextId, title, cat: b.cat, size, cond: 'Good', block: b.block, owner: me, rate, dep, hyg: b.hyg, ic: ICONS[b.cat] || '📦' });
  wallet(me).balance += LISTING_REWARD;
  log(me, 'LISTING_REWARD', LISTING_REWARD, title);
  return `+${LISTING_REWARD} Coins earned for listing`;
}
