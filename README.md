# CampusVault

Peer-to-peer campus item rentals paid in virtual Campus Coins (no real money).

```
campusvault/
├── backend/            Express API: escrow, OTP, wallet, ledger
│   └── src/
│       ├── server.js   routes
│       ├── store.js    ALL business rules (edit logic here)
│       └── seed.js     demo user + demo listings (edit data here)
└── frontend/           React + Vite + Tailwind
    └── src/
        ├── App.jsx         wiring + state
        ├── api.js          calls to the backend
        ├── constants.js    categories, colours, labels
        ├── components/     Header, BottomNav, RentalCard, RentModal, ...
        └── pages/          Explore, ListItem, MyRentals, Wallet
```

## Run

```bash
npm run install:all
npm run dev
```
- Frontend: http://localhost:5173
- Backend:  http://localhost:3001 (the frontend proxies `/api` to it)

Data lives in memory. Restart the backend, or `POST /api/reset`, to reset the demo.

## Login
Sign up with a name, email and password (6+ characters), or use the demo account:
`aarav@campus.edu.in` / `campus123` (has the seeded camera listing and an incoming request).

- Each account has its own wallet; listings are shared. Two accounts can rent from each other.
- Passwords are hashed (scrypt). Sessions and accounts live in memory, like the rest of the data.
- Auth rules: `backend/src/store.js` (signup, login). Sign-in screen: `frontend/src/pages/Auth.jsx`.
- "Reset demo data" resets the marketplace and every wallet, but keeps accounts.

## Rental lifecycle
`REQUESTED` -> `APPROVED` (pickup OTP) -> `PICKED UP` (return OTP) -> `RETURNED`

- Request: rent + deposit move from Available to Escrow.
- Return: the deposit goes back to the borrower and the rent goes to the owner.
- Dashed "Demo" buttons let you play the other person so you can test the loop alone.

## Common edits
- Change coin rewards or demo data: `backend/src/store.js`, `backend/src/seed.js`
- Colours and category tiles: `frontend/src/constants.js`
- Fonts and animations: `frontend/index.html`, `frontend/src/index.css`
- Port or API address: `backend/src/server.js`, `frontend/vite.config.js`
