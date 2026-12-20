import { useState } from 'react';
import { Badge, Coin } from '../components/ui.jsx';
import { CATS, INPUT, TILE } from '../constants.js';

export default function Explore({ items, me, onPick, say }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const shown = items.filter((i) => (cat === 'All' || i.cat === cat) && i.title.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search blazers, shoes, calculators..." className={INPUT} />
      <div className="flex gap-2 overflow-x-auto py-3 -mx-4 px-4">
        {CATS.map((c) => (
          <button key={c} onClick={() => setCat(c)}
            className={'shrink-0 px-3.5 py-1.5 rounded-full text-sm font-semibold border ' + (cat === c ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200')}>{c}</button>
        ))}
      </div>
      <div className="space-y-3">
        {shown.length === 0 && <p className="text-center text-sm text-slate-500 py-10">Nothing matches. Try another search or category.</p>}
        {shown.map((i) => (
          <button key={i.id} onClick={() => (i.owner === me ? say('This is your own listing.') : onPick(i))}
            className="w-full text-left bg-white rounded-2xl p-3 border border-slate-200 shadow-sm flex gap-3 active:scale-[.99]">
            <div className={'w-20 h-24 rounded-2xl bg-gradient-to-br grid place-items-center text-5xl shrink-0 ' + TILE[i.cat]}>
              <span className="-rotate-6 drop-shadow-md">{i.ic}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="disp font-extrabold text-[15px] leading-snug">{i.title}</div>
              <div className="flex flex-wrap gap-1 mt-1">
                <Badge cls="bg-slate-100 text-slate-600">{i.size} · {i.cond}</Badge>
                <Badge cls="bg-emerald-50 text-emerald-700">✨ {i.hyg}</Badge>
                {i.owner === me && <Badge cls="bg-indigo-100 text-indigo-700">Yours</Badge>}
              </div>
              <div className="text-xs text-slate-500 mt-1">📍 {i.block} · {i.owner}</div>
              <div className="flex justify-between items-center mt-1.5 text-sm">
                <span className="bg-amber-100 rounded-full px-2.5 py-1"><Coin n={i.rate + '/day'} cls="text-amber-800" /></span>
                <span className="text-xs text-slate-500">Deposit <b>{i.dep}</b></span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
