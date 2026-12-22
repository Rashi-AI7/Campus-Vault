const TABS = [
  ['explore', '🧭', 'Explore'],
  ['list', '➕', 'List Item'],
  ['rentals', '🤝', 'My Rentals'],
  ['wallet', '👛', 'Wallet'],
];

export default function BottomNav({ tab, setTab, pending }) {
  return (
    <nav className="nav fixed bottom-0 inset-x-0 max-w-md mx-auto bg-beige border-t border-stone-200 flex z-20">
      {TABS.map(([id, icon, label]) => (
        <button key={id} onClick={() => setTab(id)}
          className={'flex-1 flex flex-col items-center gap-0.5 pt-2 text-[11px] font-bold relative ' + (tab === id ? 'text-indigo-600' : 'text-stone-400')}>
          <span className={'text-xl px-4 py-0.5 rounded-full ' + (tab === id ? 'bg-indigo-100' : '')}>{icon}</span>
          {label}
          {id === 'rentals' && pending > 0 && (
            <span className="absolute top-1 right-[28%] bg-rose-500 text-white text-[10px] w-4 h-4 rounded-full grid place-items-center">{pending}</span>
          )}
        </button>
      ))}
    </nav>
  );
}
