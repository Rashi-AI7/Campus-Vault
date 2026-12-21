import { useState } from 'react';
import { api } from '../api.js';
import { INPUT } from '../constants.js';

export default function Auth({ onDone }) {
  const [isNew, setNew] = useState(false);
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const d = await (isNew ? api.signup(f) : api.login(f));
      onDone(d.token);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50 shadow-xl px-6 py-14">
      <div className="w-14 h-14 rounded-2xl bg-amber-300 grid place-items-center text-3xl rotate-6 shadow">🏛️</div>
      <h1 className="disp text-3xl font-extrabold mt-5">CampusVault</h1>
      <p className="text-sm text-slate-500 mt-1">{isNew ? 'Create your account and get 150 Coins.' : 'Log in to rent and list items.'}</p>
      <form onSubmit={submit} className="space-y-3 mt-6">
        {isNew && <input className={INPUT} placeholder="Full name" autoComplete="name" value={f.name} onChange={set('name')} />}
        <input className={INPUT} type="email" placeholder="you@campus.edu.in" autoComplete="email" value={f.email} onChange={set('email')} />
        <input className={INPUT} type="password" placeholder="Password (8+ characters)" autoComplete={isNew ? 'new-password' : 'current-password'} value={f.password} onChange={set('password')} />
        {error && <p role="alert" className="text-sm text-rose-600 font-semibold">{error}</p>}
        <button className="w-full bg-indigo-600 text-white font-bold rounded-xl py-3 active:scale-95">{isNew ? 'Create account' : 'Log in'}</button>
      </form>
      <button onClick={() => { setNew(!isNew); setError(''); }} className="w-full mt-4 text-sm font-bold text-indigo-600 underline">
        {isNew ? 'I already have an account' : 'New here? Sign up'}
      </button>
    </div>
  );
}
