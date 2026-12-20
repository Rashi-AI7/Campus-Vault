export const Coin = ({ n, cls = '' }) => (
  <span className={'inline-flex items-center gap-1 font-extrabold ' + cls}>
    <span className="w-4 h-4 rounded-full bg-amber-400 ring-1 ring-amber-500 text-[9px] text-amber-900 grid place-items-center">C</span>
    {n}
  </span>
);

export const Badge = ({ children, cls }) => (
  <span className={'text-[11px] font-semibold px-2 py-0.5 rounded-full ' + cls}>{children}</span>
);
