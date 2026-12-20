import { useEffect, useRef, useState } from 'react';
import { api } from './api.js';
import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
import RentModal from './components/RentModal.jsx';
import Toast from './components/Toast.jsx';
import Explore from './pages/Explore.jsx';
import ListItem from './pages/ListItem.jsx';
import MyRentals from './pages/MyRentals.jsx';
import Wallet from './pages/Wallet.jsx';

export default function App() {
  const [data, setData] = useState(null);
  const [offline, setOffline] = useState(false);
  const [tab, setTab] = useState('explore');
  const [picked, setPicked] = useState(null);
  const [toast, setToast] = useState(null);
  const timer = useRef();

  const say = (m) => {
    setToast(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => {
    api.state().then((d) => setData(d.state)).catch(() => setOffline(true));
  }, []);

  // Runs a backend action, updates state, shows the message. Returns true on success.
  const act = async (fn) => {
    try {
      const d = await fn();
      setData(d.state);
      say(d.message);
      return true;
    } catch (e) {
      say(e.message);
      return false;
    }
  };

  const actions = {
    approve: (id) => act(() => api.approve(id)),
    pickup: (id, otp) => act(() => api.pickup(id, otp)),
    ret: (id, otp) => act(() => api.ret(id, otp)),
  };

  const confirmRent = async (itemId, days) => {
    if (await act(() => api.request(itemId, days))) { setPicked(null); setTab('rentals'); }
  };
  const listItem = async (form) => {
    const ok = await act(() => api.list(form));
    if (ok) setTab('explore');
    return ok;
  };

  if (offline) return <p className="p-8 text-center text-sm">Cannot reach the backend. Start it with <b>npm run dev</b> in the project root.</p>;
  if (!data) return <p className="p-8 text-center text-sm text-slate-500">Loading...</p>;

  const pending = data.rentals.filter((r) => r.owner === data.me && r.status === 'REQUESTED').length;

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50 relative shadow-xl">
      <Header balance={data.balance} />
      <main className="px-4 pt-4 pb-28">
        {tab === 'explore' && <Explore items={data.items} me={data.me} onPick={setPicked} say={say} />}
        {tab === 'list' && <ListItem onSubmit={listItem} />}
        {tab === 'rentals' && <MyRentals data={data} actions={actions} hint={say} />}
        {tab === 'wallet' && <Wallet data={data} onReset={() => act(api.reset)} />}
      </main>
      <BottomNav tab={tab} setTab={setTab} pending={pending} />
      {picked && <RentModal item={picked} balance={data.balance} onClose={() => setPicked(null)} onConfirm={confirmRent} />}
      <Toast msg={toast} />
    </div>
  );
}
