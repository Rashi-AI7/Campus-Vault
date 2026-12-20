import { useState } from 'react';
import RentalCard from '../components/RentalCard.jsx';

export default function MyRentals({ data, actions, hint }) {
  const [sub, setSub] = useState('borrowed');
  const { me, items, rentals } = data;
  const borrowed = rentals.filter((r) => r.borrower === me);
  const lent = rentals.filter((r) => r.owner === me);
  const pending = lent.filter((r) => r.status === 'REQUESTED').length;
  const itemOf = (r) => items.find((i) => i.id === r.itemId);
  const card = (r) => <RentalCard key={r.id} r={r} item={itemOf(r)} me={me} actions={actions} hint={hint} />;

  return (
    <div>
      <div className="flex bg-slate-200 rounded-xl p-1 mb-4">
        {[['borrowed', 'Borrowed by Me', 0], ['listed', 'My Listed Items', pending]].map(([k, label, n]) => (
          <button key={k} onClick={() => setSub(k)}
            className={'flex-1 py-2 rounded-lg text-sm font-bold ' + (sub === k ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500')}>
            {label}{n > 0 && <span className="ml-1 bg-rose-500 text-white text-[10px] rounded-full px-1.5">{n}</span>}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {sub === 'borrowed' && (borrowed.length ? borrowed.map(card) : <p className="text-center text-sm text-slate-500 py-10">You have not borrowed anything yet. Pick an item in Explore.</p>)}
        {sub === 'listed' && (
          <>
            <div className="text-xs text-slate-500">Your listings: {items.filter((i) => i.owner === me).map((i) => i.ic + ' ' + i.title).join(', ')}</div>
            {lent.length ? lent.map(card) : <p className="text-center text-sm text-slate-500 py-10">No requests yet.</p>}
          </>
        )}
      </div>
    </div>
  );
}
