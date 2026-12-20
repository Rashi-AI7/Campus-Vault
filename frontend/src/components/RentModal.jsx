import { useState } from 'react';
import { Coin } from './ui.jsx';

export default function RentModal({ item, balance, onClose, onConfirm }) {
  const [days, setDays] = useState(1);
  const rent = item.rate * days;
  const total = rent + item.dep;
  const short = total > balance;
  return (
    <div className="fixed inset-0 z-30 bg-slate-900/50 flex items-end justify-center" onClick={onClose}>
      <div className="bg-white w-full max-w-md rounded-t-3xl p-5 pb-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex gap-3 items-center">
          <div className="text-4xl">{item.ic}</div>
          <div>
            <div className="disp font-extrabold leading-tight">{item.title}</div>
            <div className="text-xs text-slate-500">{item.owner} · {item.block}</div>
          </div>
        </div>
        <div className="flex items-center justify-between mt-5">
          <span className="text-sm font-bold">Rental days</span>
          <div className="flex items-center gap-4">
            <button onClick={() => setDays(Math.max(1, days - 1))} className="w-9 h-9 rounded-full bg-slate-100 font-bold text-lg">−</button>
            <span className="w-4 text-center font-extrabold">{days}</span>
            <button onClick={() => setDays(Math.min(5, days + 1))} className="w-9 h-9 rounded-full bg-slate-100 font-bold text-lg">+</button>
          </div>
        </div>
        <div className="mt-4 bg-slate-50 rounded-xl p-3 text-sm space-y-1.5">
          <div className="flex justify-between"><span>Rent ({item.rate} × {days})</span><Coin n={rent} /></div>
          <div className="flex justify-between"><span>Refundable deposit</span><Coin n={item.dep} /></div>
          <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold"><span>Total locked in escrow</span><Coin n={total} cls="text-amber-700" /></div>
          <div className="text-xs text-slate-500">Your balance: {balance} Coins</div>
        </div>
        {short && <p className="text-xs text-rose-600 font-semibold mt-2">You need {total - balance} more Coins. List an item to earn 20.</p>}
        <button disabled={short} onClick={() => onConfirm(item.id, days)}
          className={'w-full mt-4 rounded-xl py-3 font-bold ' + (short ? 'bg-slate-200 text-slate-400' : 'bg-indigo-600 text-white active:scale-95')}>
          Request Rent
        </button>
      </div>
    </div>
  );
}
