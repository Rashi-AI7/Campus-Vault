import { Coin } from './ui.jsx';

export default function Header({ balance, name, onLogout }) {
  return (
    <header className="hdr sticky top-0 z-20 bg-gradient-to-br from-[#3b2a1a] via-[#5a3e26] to-[#7a5535] text-white px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-amber-300 grid place-items-center text-lg rotate-6 shadow">🏛️</div>
        <div>
          <div className="disp text-xl font-extrabold leading-none">CampusVault</div>
          <div className="text-[11px] text-amber-100/80 mt-1">{name} · <button onClick={onLogout} className="underline">Log out</button></div>
        </div>
      </div>
      <div key={balance} className="bump bg-amber-300 rounded-full px-3 py-1.5 text-stone-900 text-sm shadow-[0_0_16px_rgba(252,211,77,.65)]">
        <Coin n={balance} />
      </div>
    </header>
  );
}
