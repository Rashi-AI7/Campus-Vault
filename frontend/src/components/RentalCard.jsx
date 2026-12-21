import { Badge, Coin } from './ui.jsx';
import OtpRow from './OtpRow.jsx';
import { STATUS_STYLE, STEPS } from '../constants.js';

export default function RentalCard({ r, item, me, actions, hint }) {
  const mine = r.borrower === me; // true = I am the borrower
  const other = mine ? r.owner : r.borrower;
  const step = STEPS.indexOf(r.status);

  const Demo = ({ text, onClick }) => r.demo && (
    <button onClick={onClick} className="mt-3 w-full border border-dashed border-indigo-300 text-indigo-700 text-xs font-bold rounded-lg py-2 bg-indigo-50 active:scale-95">{text}</button>
  );
  const OtpBox = ({ label, code }) => (
    <div className="mt-3 bg-slate-900 rounded-xl p-3 text-center">
      <div className="text-slate-400 text-xs">{label}</div>
      <div className="text-3xl font-extrabold tracking-[0.4em] text-amber-300 pl-[0.4em]">{code}</div>
    </div>
  );

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
      <div className="flex gap-3">
        <div className="w-12 h-12 rounded-xl bg-indigo-50 grid place-items-center text-2xl">{item.ic}</div>
        <div className="flex-1 min-w-0">
          <div className="font-bold text-sm leading-tight">{item.title}</div>
          <div className="text-xs text-slate-500 mt-0.5">{mine ? 'Owner: ' : 'Requested by: '}{other} · {r.days} day{r.days > 1 ? 's' : ''}</div>
        </div>
        <Badge cls={STATUS_STYLE[r.status]}>{r.status}</Badge>
      </div>

      <div className="flex gap-1 mt-3">
        {STEPS.map((s, k) => <div key={s} className={'h-1.5 flex-1 rounded-full ' + (k <= step ? 'bg-indigo-500' : 'bg-slate-200')} />)}
      </div>
      <div className="flex justify-between text-xs text-slate-600 mt-3 bg-slate-50 rounded-lg px-3 py-2">
        <span>Rent <Coin n={r.rent} /></span><span>Deposit <Coin n={r.dep} /></span>
      </div>

      {r.status === 'REQUESTED' && (mine ? (
        <>
          <p className="text-xs text-slate-500 mt-3">Coins are held in escrow until {other} approves.</p>
          <Demo text={`Demo: act as ${other} and approve`} onClick={() => actions.approve(r.id)} />
        </>
      ) : (
        <button onClick={() => actions.approve(r.id)} className="mt-3 w-full bg-indigo-600 text-white font-bold rounded-lg py-2.5 active:scale-95">Approve Request</button>
      ))}

      {r.status === 'APPROVED' && (mine ? (
        <>
          <OtpBox label={`Pickup OTP: show this to ${other}`} code={r.otp} />
          <Demo text={`Demo: ${other} verifies pickup`} onClick={() => actions.pickup(r.id)} />
        </>
      ) : (
        <OtpRow label="Verify Pickup OTP" expected={r.otp} onSubmit={(otp) => actions.pickup(r.id, otp)} onHint={hint} />
      ))}

      {r.status === 'PICKED UP' && (mine ? (
        <>
          <OtpBox label="Return OTP: show this on return" code={r.rotp} />
          <Demo text={`Demo: ${other} verifies return`} onClick={() => actions.ret(r.id)} />
        </>
      ) : (
        <OtpRow label="Verify Return OTP" expected={r.rotp} onSubmit={(otp) => actions.ret(r.id, otp)} onHint={hint} />
      ))}

      {r.status === 'RETURNED' && (
        <p className="text-xs text-emerald-700 font-semibold mt-3">
          {mine ? `Deposit of ${r.dep} coins refunded to your wallet.` : `You earned ${r.rent} coins in rent.`}
        </p>
      )}
    </div>
  );
}
