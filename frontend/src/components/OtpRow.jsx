import { useState } from 'react';

// Owner types the borrower's OTP. "Get OTP" is a demo shortcut that fills it in.
export default function OtpRow({ label, expected, onSubmit, onHint }) {
  const [v, setV] = useState('');
  return (
    <div className="mt-3 flex gap-2 items-center">
      <input value={v} onChange={(e) => setV(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="4-digit OTP"
        className="w-28 border border-stone-300 rounded-lg px-3 py-2 text-center tracking-widest font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      <button onClick={() => onSubmit(v)} className="flex-1 bg-indigo-600 text-white text-sm font-bold rounded-lg py-2 active:scale-95">{label}</button>
      <button onClick={() => { setV(expected); onHint(`Borrower reads out ${expected}`); }} className="text-xs font-semibold text-indigo-600 underline">Get OTP</button>
    </div>
  );
}
