import { useState } from 'react';
import { BLOCKS, CATS, HYGIENE, INPUT } from '../constants.js';

const BLANK = { title: '', cat: 'Formals', size: '', rate: '', dep: '', hyg: 'Dry Cleaned', block: 'Block B' };

export default function ListItem({ onSubmit }) {
  const [f, setF] = useState(BLANK);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async () => { if (await onSubmit(f)) setF(BLANK); };

  return (
    <div className="space-y-3">
      <div>
        <h2 className="disp text-2xl font-extrabold">List an item</h2>
        <p className="text-sm text-stone-500">Earn <b className="text-amber-600">+20 Coins</b> the moment it goes live.</p>
      </div>
      <input className={INPUT} placeholder="Title (e.g. Grey Formal Trousers)" value={f.title} onChange={set('title')} />
      <div className="grid grid-cols-2 gap-3">
        <select className={INPUT} value={f.cat} onChange={set('cat')}>{CATS.slice(1).map((c) => <option key={c}>{c}</option>)}</select>
        <input className={INPUT} placeholder="Size / specs" value={f.size} onChange={set('size')} />
        <input className={INPUT} type="number" min="1" placeholder="Coins per day" value={f.rate} onChange={set('rate')} />
        <input className={INPUT} type="number" min="0" placeholder="Deposit coins" value={f.dep} onChange={set('dep')} />
        <select className={INPUT} value={f.hyg} onChange={set('hyg')}>{HYGIENE.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={INPUT} value={f.block} onChange={set('block')}>{BLOCKS.map((c) => <option key={c}>{c}</option>)}</select>
      </div>
      <button onClick={submit} className="w-full bg-indigo-600 text-white font-bold rounded-xl py-3 active:scale-95">List item and earn 20 Coins</button>
    </div>
  );
}
