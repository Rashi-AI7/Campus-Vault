import { Coin } from '../components/ui.jsx';
import { LEDGER_ICON } from '../constants.js';

export default function Wallet({ data, onReset }) {
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-indigo-700 to-violet-600 text-white rounded-2xl p-4 shadow-lg">
          <div className="text-xs text-indigo-200">Available</div>
          <div className="text-2xl mt-1"><Coin n={data.balance} cls="text-amber-300" /></div>
        </div>
        <div className="bg-beige border border-stone-200 rounded-2xl p-4">
          <div className="text-xs text-stone-500">Locked in escrow</div>
          <div className="text-2xl mt-1"><Coin n={data.escrow} cls="text-stone-700" /></div>
        </div>
      </div>
      <h3 className="disp font-extrabold mt-5 mb-2">Transaction ledger</h3>
      <div className="bg-beige rounded-2xl border border-stone-200 divide-y divide-stone-100">
        {data.ledger.map((l) => (
          <div key={l.id} className="flex justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <div className="text-sm font-bold">{LEDGER_ICON[l.type]} {l.type}</div>
              <div className="text-xs text-stone-500 truncate">{l.note}</div>
            </div>
            <div className={'font-extrabold text-sm ' + (l.amount > 0 ? 'text-emerald-600' : l.amount < 0 ? 'text-rose-600' : 'text-stone-400')}>
              {l.amount > 0 ? '+' : ''}{l.amount}
            </div>
          </div>
        ))}
      </div>
      <button onClick={onReset} className="w-full mt-5 text-sm font-bold text-stone-500 underline">Reset demo data</button>
    </div>
  );
}
