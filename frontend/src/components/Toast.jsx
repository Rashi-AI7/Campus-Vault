export default function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div className="fixed left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-sm font-semibold px-4 py-2.5 rounded-full shadow-lg max-w-[90%] text-center"
      style={{ top: 'calc(env(safe-area-inset-top, 0px) + 70px)' }}>
      {msg}
    </div>
  );
}
