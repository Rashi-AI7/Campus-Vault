export const ME = 'Aarav Sharma';
export const STARTING_BALANCE = 150;

// Demo login so the seeded listings and the incoming request on the camera are reachable.
export const DEMO_EMAIL = 'aarav@campus.edu.in';
export const DEMO_PASSWORD = 'campus123';

export const seedItems = [
  { id: 1, title: 'Black Slim-Fit Formal Blazer', cat: 'Formals', size: 'Size L', cond: 'Excellent', block: 'Block A', owner: 'Rohan Verma', rate: 40, dep: 60, hyg: 'Dry Cleaned', ic: '🧥' },
  { id: 2, title: "Men's Black Leather Formal Shoes", cat: 'Footwear', size: 'UK 9', cond: 'Good', block: 'Block C', owner: 'Kabir Singh', rate: 25, dep: 40, hyg: 'Sanitised', ic: '👞' },
  { id: 3, title: 'Casio fx-991EX Scientific Calculator', cat: 'Electronics', size: 'fx-991EX', cond: 'Like New', block: 'Girls Hostel 1', owner: 'Sneha Patel', rate: 15, dep: 30, hyg: 'Wiped Clean', ic: '🧮' },
  { id: 4, title: 'White Cotton Lab Coat', cat: 'Lab Gear', size: 'Size M', cond: 'Good', block: 'Girls Hostel 2', owner: 'Ananya Nair', rate: 15, dep: 20, hyg: 'Freshly Washed', ic: '🥼' },
  { id: 5, title: "Women's Navy Formal Blazer", cat: 'Formals', size: 'Size M', cond: 'Excellent', block: 'Girls Hostel 1', owner: 'Priya Mehta', rate: 40, dep: 60, hyg: 'Dry Cleaned', ic: '👚' },
  { id: 6, title: '65W USB-C Laptop Fast Charger', cat: 'Electronics', size: '65W USB-C', cond: 'Good', block: 'Block D', owner: 'Vikram Rao', rate: 20, dep: 50, hyg: 'Wiped Clean', ic: '🔌' },
  { id: 7, title: 'Canon EOS 1500D DSLR Camera', cat: 'Electronics', size: '18-55mm kit lens', cond: 'Good', block: 'Block B', owner: ME, rate: 60, dep: 120, hyg: 'Sanitised', ic: '📷' },
];

// One incoming request on Aarav's own camera, for testing the lender flow.
export const seedRentals = [
  { id: 1, itemId: 7, borrower: 'Rohan Verma', owner: ME, days: 2, rent: 120, dep: 120, status: 'REQUESTED', otp: null, rotp: null },
];
