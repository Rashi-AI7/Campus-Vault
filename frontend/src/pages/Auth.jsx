import { useState } from 'react';
import { api } from '../api.js';
import { INPUT } from '../constants.js';

const DEMO = { email: 'aarav@campus.edu.in', password: 'campus123' };

export default function Auth({ onDone }) {
  const [mode, setMode] = useState('signin');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const up = mode === 'signup';

  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr(''); };
  const switchTo = (m) => { setMode(m); setErr(''); };

  const submit = async () => {
    if (busy) return;
    if (up && !f.name.trim()) return setErr('Enter your name.');
    if (!f.email.trim() || !f.password) return setErr('Enter your email and password.');
    setBusy(true);
    try {
      const d = up ? await api.signup(f.name, f.email, f.password) : await api.login(f.email, f.password);
      onDone(d.token);
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  };
  const onEnter = (e) => { if (e.key === 'Enter') submit(); };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-stone-50 relative shadow-xl">
      <div className="bg-gradient-to-br from-[#3b2a1a] via-[#5a3e26] to-[#7a5535] text-white px-6 pt-14 pb-12 rounded-b-[2rem]">
        <div className="w-12 h-12 rounded-2xl bg-amber-300 grid place-items-center text-2xl rotate-6 shadow">🏛️</div>
        <h1 className="disp text-3xl font-extrabold mt-4">CampusVault</h1>
        <p className="text-sm text-amber-100/80 mt-1">Rent what you need from students on campus. Lend what you don't, and earn Coins.</p>
      </div>

      <div className="px-4 -mt-6 pb-10">
        <div className="bg-beige rounded-2xl border border-stone-200 shadow-sm p-4">
          <div className="flex bg-stone-200 rounded-xl p-1 mb-4">
            {[['signin', 'Sign in'], ['signup', 'Create account']].map(([k, label]) => (
              <button key={k} onClick={() => switchTo(k)}
                className={'flex-1 py-2 rounded-lg text-sm font-bold ' + (mode === k ? 'bg-beige text-[#5a3e26] shadow-sm' : 'text-stone-500')}>
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {up && <input className={INPUT} placeholder="Full name" autoComplete="name" value={f.name} onChange={set('name')} onKeyDown={onEnter} />}
            <input className={INPUT} type="email" placeholder="Email" autoComplete="email" value={f.email} onChange={set('email')} onKeyDown={onEnter} />
            <div className="relative">
              <input className={INPUT + ' pr-16'} type={show ? 'text' : 'password'} placeholder="Password"
                autoComplete={up ? 'new-password' : 'current-password'} value={f.password} onChange={set('password')} onKeyDown={onEnter} />
              <button onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#5a3e26]">
                {show ? 'Hide' : 'Show'}
              </button>
            </div>
            {up && <p className="text-xs text-stone-500">At least 6 characters. New accounts start with 150 Campus Coins.</p>}
            {err && <p className="text-xs text-rose-600 font-semibold">{err}</p>}
            <button onClick={submit} disabled={busy}
              className="w-full bg-[#5a3e26] hover:bg-[#3b2a1a] text-white font-bold rounded-xl py-3 active:scale-95 disabled:opacity-60">
              {busy ? 'Please wait...' : up ? 'Create account' : 'Sign in'}
            </button>
          </div>
        </div>

        <button onClick={() => { setMode('signin'); setF({ ...f, ...DEMO }); setErr(''); }}
          className="mt-4 w-full border border-dashed border-amber-700/50 text-[#5a3e26] text-xs font-bold rounded-xl py-2.5 active:scale-95">
          Demo: fill in the sample account (Aarav Sharma)
        </button>
        <p className="text-center text-[11px] text-stone-500 mt-3">Demo login: {DEMO.email} / {DEMO.password}</p>
      </div>
    </div>
  );
}
