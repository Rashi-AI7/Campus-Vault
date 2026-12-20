import { ME, STARTING_BALANCE, seedItems, seedRentals } from './seed.js';

const LISTING_REWARD = 20;
const ICONS = { Formals: '🧥', Footwear: '👞', Electronics: '🔌', 'Lab Gear': '🥼' };
const clone = (o) => JSON.parse(JSON.stringify(o));

let s;
let nextId = 100;

export function reset() {
  s = {
    balance: STARTING_BALANCE,
    escrow: 0,
    items: clone(seedItems),
    rentals: clone(seedRentals),
    ledger: [{ id: 1, type: 'SIGNUP_BONUS', amount: STARTING_BALANCE, note: 'Welcome to CampusVault' }],
  };
}
reset();

export const getState = () => ({ ...clone(s), me: ME });

const fail = (msg) => { const e = new Error(msg); e.status = 400; throw e; };
const log = (type, amount, note) => s.ledger.unshift({ id: ++nextId, type, amount, note });
const otp = () => String(1000 + Math.floor(Math.random() * 9000));
const find = (id, status) => {
  const r = s.rentals.find((x) => x.id === id);
  if (!r) fail('Rental not found.');
  if (r.status !== status) fail(`This rental is ${r.status}, not ${status}.`);
  return r;
};
const itemOf = (r) => s.items.find((i) => i.id === r.itemId);
// OTP is only checked when one is sent (demo buttons skip it).
const checkOtp = (given, expected) => { if (given !== undefined && given !== expected) fail('Wrong OTP. Check the code and try again.'); };

export function requestRent(itemId, days) {
  const item = s.items.find((i) => i.id === itemId);
  if (!item) fail('Item not found.');
  if (item.owner === ME) fail('This is your own listing.');
  days = Number(days);
  if (!Number.isInteger(days) || days < 1 || days > 5) fail('Choose 1 to 5 days.');
  const rent = item.rate * days;
  const total = rent + item.dep;
  if (total > s.balance) fail(`You need ${total - s.balance} more Coins.`);
  s.balance -= total;
  s.escrow += total;
  s.rentals.unshift({ id: ++nextId, itemId, borrower: ME, owner: item.owner, days, rent, dep: item.dep, status: 'REQUESTED', otp: null, rotp: null });
  log('ESCROW_LOCK', -total, item.title);
  return `${total} Coins locked in escrow`;
}

export function approve(id) {
  const r = find(id, 'REQUESTED');
  r.status = 'APPROVED';
  r.otp = otp();
  return 'Request approved. Pickup OTP generated.';
}

export function pickup(id, given) {
  const r = find(id, 'APPROVED');
  checkOtp(given, r.otp);
  r.status = 'PICKED UP';
  r.rotp = otp();
  return 'Pickup verified!';
}

export function ret(id, given) {
  const r = find(id, 'PICKED UP');
  checkOtp(given, r.rotp);
  r.status = 'RETURNED';
  const title = itemOf(r).title;
  if (r.borrower === ME) {
    s.balance += r.dep;
    s.escrow -= r.rent + r.dep;
    log('DEPOSIT_REFUND', r.dep, title);
    log('RENT_PAID', 0, `${r.rent} coins released from escrow to ${r.owner}`);
    return `${r.dep} Coins deposit refunded`;
  }
  s.balance += r.rent;
  log('RENT_EARNED', r.rent, `${title} · ${r.borrower}`);
  return `+${r.rent} Coins rent earned`;
}

export function listItem(b) {
  const title = String(b.title || '').trim();
  const size = String(b.size || '').trim();
  const rate = Number(b.rate);
  const dep = Number(b.dep);
  if (!title || !size || !(rate > 0) || !(dep >= 0) || b.dep === '') fail('Fill in every field to list your item.');
  s.items.unshift({ id: ++nextId, title, cat: b.cat, size, cond: 'Good', block: b.block, owner: ME, rate, dep, hyg: b.hyg, ic: ICONS[b.cat] || '📦' });
  s.balance += LISTING_REWARD;
  log('LISTING_REWARD', LISTING_REWARD, title);
  return `+${LISTING_REWARD} Coins earned for listing`;
}
