// ---- Config: paste your values (Supabase > Project Settings > API) ----
const SUPABASE_URL = 'https://eknxhahsqiqigrqymblt.supabase.co/rest/v1/';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrbnhoYWhzcWlxaWdycXltYmx0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA2OTkwODcsImV4cCI6MjEwNjI3NTA4N30.TnzeFhc6jnh0cS6yJ5uEVYyOFAgPUQTHZV8NET4_X9o';
const WHATSAPP_NUMBER = '918857029826';   
const WHATSAPP_NUMBER_2 = '917798909960'; // second staff/owner number


const db = SUPABASE_URL.startsWith('YOUR')
  ? null
  : window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Shown until Supabase is connected (or if it fails to load)
const FALLBACK_MENU = [
  { id: 1, name: 'Veg Steamed Momos', description: 'Cabbage, carrot and spring onion, steamed.', price: 80, category: 'Steamed' },
  { id: 2, name: 'Chicken Steamed Momos', description: 'Juicy minced chicken with ginger and garlic.', price: 100, category: 'Steamed' },
  { id: 3, name: 'Paneer Momos', description: 'Soft paneer with herbs and pepper.', price: 110, category: 'Steamed' },
  { id: 4, name: 'Chicken Fried Momos', description: 'Crisp outside, juicy inside.', price: 120, category: 'Fried' },
  { id: 5, name: 'Schezwan Fried Momos', description: 'Tossed in our house schezwan sauce.', price: 130, category: 'Fried' },
  { id: 6, name: 'Tandoori Chicken Momos', description: 'Marinated and charred in the tandoor.', price: 150, category: 'Tandoori' },
];

const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rupee = (n) => '₹' + Number(n).toLocaleString('en-IN');

let menu = [];
let filter = 'All';
const cart = new Map(); // id -> qty

async function loadMenu() {
  if (db) {
    const { data, error } = await db.from('menu_items').select('*').eq('available', true).order('sort');
    if (!error && data && data.length) return data;
  }
  return FALLBACK_MENU;
}

function renderChips() {
  const cats = ['All', ...new Set(menu.map((m) => m.category))];
  $('#chips').innerHTML = cats
    .map((c) => `<button class="chip" aria-pressed="${c === filter}" data-cat="${esc(c)}">${esc(c)}</button>`)
    .join('');
}

function renderMenu() {
  const items = menu.filter((m) => filter === 'All' || m.category === filter);
  $('#menuGrid').innerHTML = items
    .map(
      (m) => `<article class="item">
        <h3>${esc(m.name)}</h3><p>${esc(m.description || '')}</p>
        <div class="row"><span class="price">${rupee(m.price)}</span>
        <button class="add" data-id="${m.id}" aria-label="Add ${esc(m.name)}">Add</button></div>
      </article>`
    )
    .join('');
}

function renderBasket() {
  const rows = [...cart].map(([id, qty]) => ({ m: menu.find((x) => String(x.id) === String(id)), id, qty }));
  $('#basketList').innerHTML = rows.length
    ? rows
        .map(
          ({ m, id, qty }) => `<li><span>${esc(m.name)}</span>
          <span class="qty"><button data-dec="${id}" aria-label="Remove one">−</button><span>${qty}</span><button data-inc="${id}" aria-label="Add one">+</button></span></li>`
        )
        .join('')
    : '<li class="muted">Your basket is empty. Add momos from the menu.</li>';
  $('#total').textContent = rupee(rows.reduce((s, r) => s + r.m.price * r.qty, 0));
}

function change(id, d) {
  const next = (cart.get(id) || 0) + d;
  next > 0 ? cart.set(id, next) : cart.delete(id);
  renderBasket();
}

document.addEventListener('click', (e) => {
  const t = e.target;
  if (t.dataset.cat) { filter = t.dataset.cat; renderChips(); renderMenu(); }
  if (t.dataset.id) change(t.dataset.id, 1);
  if (t.dataset.inc) change(t.dataset.inc, 1);
  if (t.dataset.dec) change(t.dataset.dec, -1);
});

async function post(url, body) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}

$('#orderForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target, msg = $('#formMsg'), btn = form.querySelector('button[type=submit]');
  const f = new FormData(form);
  const phone = String(f.get('phone')).replace(/\D/g, '');
  if (!cart.size) return (msg.textContent = 'Add at least one item from the menu.');
  if (!f.get('name') || phone.length < 10 || !f.get('address')) return (msg.textContent = 'Enter your name, a 10-digit phone number and an address.');

  const method = f.get('method');
  const payload = { name: f.get('name'), phone, address: f.get('address'), method, items: [...cart].map(([id, qty]) => ({ id, qty })) };
  const finish = (text) => { cart.clear(); renderBasket(); form.reset(); btn.disabled = false; msg.textContent = text; };

  btn.disabled = true;
  msg.textContent = 'Placing your order…';
  try {
    const o = await post('/api/create-order', payload);
    if (method === 'cod') return finish('Order placed. We will call you to confirm.');
    new Razorpay({
      key: o.key_id, order_id: o.razorpay_order_id, amount: o.amount, currency: 'INR',
      name: 'Ptown Momos Factory', description: 'Momos order',
      prefill: { name: payload.name, contact: phone }, theme: { color: '#C1121F' },
      handler: async (resp) => {
        try {
          await post('/api/verify-payment', { order_id: o.order_id, ...resp });
          finish('Payment received. Your order is confirmed.');
        } catch {
          msg.textContent = 'Payment received, but we could not confirm it here. Please call or WhatsApp us with your phone number.';
        }
      },
      modal: { ondismiss: () => { btn.disabled = false; msg.textContent = 'Payment cancelled. Your order has not been placed.'; } },
    }).open();
  } catch (err) {
    btn.disabled = false;
    msg.textContent = err.message;
  }
});

(async function init() {
  $('#yr').textContent = new Date().getFullYear();
  $('#waLink').href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hi Ptown Momos Factory, I would like to order.')}`;
  $('#waLink2').href = `https://wa.me/${WHATSAPP_NUMBER_2}?text=${encodeURIComponent('Hi Ptown Momos Factory, I would like to order.')}`;
  menu = await loadMenu();
  renderChips(); renderMenu(); renderBasket();
})();
