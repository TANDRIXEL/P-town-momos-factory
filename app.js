// ---- Error monitoring ----
window.addEventListener('error', (e) => {
  console.error('Site error:', e.error || e.message);
});
window.addEventListener('unhandledrejection', (e) => {
  console.error('Unhandled rejection:', e.reason);
});

// ---- Supabase config ----
const SUPABASE_URL = 'https://eknxhahsqiqigrqymblt.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrbnhoYWhzcWlxaWdycXltYmx0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA2OTkwODcsImV4cCI6MjEwNjI3NTA4N30.TnzeFhc6jnh0cS6yJ5uEVYyOFAgPUQTHZV8NET4_X9o';

const WHATSAPP_NUMBER = '918857029826';

// Fallback menu if Supabase is unreachable
const FALLBACK_MENU = [
  { id: 1, name: 'Veg Steamed Momos', description: 'Cabbage, carrot and spring onion, gently steamed.', price: 80, category: 'Steamed', vegetarian: true },
  { id: 2, name: 'Chicken Steamed Momos', description: 'Juicy minced chicken with ginger and garlic.', price: 100, category: 'Steamed', vegetarian: false },
  { id: 3, name: 'Paneer Momos', description: 'Soft paneer with herbs and pepper.', price: 110, category: 'Steamed', vegetarian: true },
  { id: 4, name: 'Chicken Fried Momos', description: 'Crisp outside, juicy inside.', price: 120, category: 'Fried', vegetarian: false },
  { id: 5, name: 'Schezwan Fried Momos', description: 'Tossed in our house schezwan sauce.', price: 130, category: 'Fried', vegetarian: true },
  { id: 6, name: 'Tandoori Chicken Momos', description: 'Marinated and charred in the tandoor.', price: 150, category: 'Tandoori', vegetarian: false },
];

let MENU = [];
const cart = new Map();
let activeCategory = 'All';
let toastTimer;

// Cart persistence
function saveCart() {
  localStorage.setItem('ptown_cart', JSON.stringify([...cart.entries()]));
}
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('ptown_cart'));
    if (saved && Array.isArray(saved)) {
      saved.forEach(([id, qty]) => cart.set(id, qty));
    }
  } catch (e) { /* ignore */ }
}

const $ = (selector) => document.querySelector(selector);
const rupees = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

async function loadMenu() {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/menu_items?available=eq.true&order=sort`, {
      headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` },
    });
    if (!res.ok) throw new Error('Failed to load menu');
    const data = await res.json();
    if (data && data.length) {
      return data.map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description || '',
        price: item.price,
        category: item.category,
        vegetarian: item.vegetarian ?? false,
      }));
    }
  } catch (err) {
    console.warn('Using fallback menu:', err);
  }
  return FALLBACK_MENU;
}

function renderCategories() {
  const categories = ['All', ...new Set(MENU.map((item) => item.category))];
  $('#categories').innerHTML = categories.map((category) => `<button class="category-button" type="button" data-category="${escapeHTML(category)}" aria-pressed="${category === activeCategory}">${escapeHTML(category)}</button>`).join('');
}

function renderMenu() {
  const items = MENU.filter((item) => activeCategory === 'All' || item.category === activeCategory);
  $('#menuGrid').innerHTML = items.map((item) => `<article class="menu-item">
    <div class="item-top"><p class="item-category">${escapeHTML(item.category)}</p>${item.vegetarian ? '<span class="diet-mark" aria-label="Vegetarian"></span>' : '<span class="sr-only">Non-vegetarian</span>'}</div>
    <h3 class="item-name">${escapeHTML(item.name)}</h3><p class="item-description">${escapeHTML(item.description)}</p>
    <div class="item-bottom"><span class="item-price od-nowrap">${rupees(item.price)}</span><button class="add-button" type="button" data-add="${item.id}" aria-label="Add ${escapeHTML(item.name)} to basket"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 4v12M4 10h12"/></svg>Add</button></div>
  </article>`).join('');
  $('#menuStatus').textContent = `${items.length} menu ${items.length === 1 ? 'item' : 'items'} shown for ${activeCategory}.`;
}

function cartEntries() {
  return [...cart.entries()].map(([id, quantity]) => ({ item: MENU.find((menuItem) => String(menuItem.id) === String(id)), quantity })).filter((entry) => entry.item);
}

function cartTotal() { return cartEntries().reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0); }

function renderCart() {
  const entries = cartEntries();
  const count = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  $('#headerCount').textContent = count;
  $('#cartItemCount').textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
  $('#cartTotal').textContent = rupees(cartTotal());
  $('#cartList').innerHTML = entries.length ? entries.map(({ item, quantity }) => `<li class="cart-row">
    <span><span class="cart-item-name">${escapeHTML(item.name)}</span><span class="cart-item-price">${rupees(item.price)} each</span></span>
    <span class="quantity"><button type="button" data-change="-1" data-id="${item.id}" aria-label="Remove one ${escapeHTML(item.name)}">−</button><output aria-label="Quantity">${quantity}</output><button type="button" data-change="1" data-id="${item.id}" aria-label="Add one ${escapeHTML(item.name)}">+</button></span>
  </li>`).join('') : '<li class="cart-empty">Your basket is waiting. Add a favourite from the menu.</li>';
  const message = entries.length ? `Hi Ptown Momos Factory, I would like to order:\n${entries.map(({ item, quantity }) => `• ${item.name} × ${quantity} — ${rupees(item.price * quantity)}`).join('\n')}\nTotal: ${rupees(cartTotal())}` : 'Hi Ptown Momos Factory, I would like to order.';
  $('#whatsappOrder').href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  $('#whatsappOrder').setAttribute('aria-label', entries.length ? `Send basket with ${count} ${count === 1 ? 'item' : 'items'} on WhatsApp` : 'Start an order on WhatsApp');
}

function announce(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.dataset.visible = 'true';
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { toast.dataset.visible = 'false'; }, 2400);
}

function changeCart(id, amount) {
  const next = (cart.get(id) || 0) + amount;
  if (next > 0) cart.set(id, next); else cart.delete(id);
  saveCart();
  renderCart();
  const item = MENU.find((entry) => String(entry.id) === String(id));
  if (amount > 0 && item) announce(`${item.name} added to your basket.`);
}

function renderCheckoutItems() {
  const entries = cartEntries();
  $('#checkoutItems').innerHTML = `${entries.map(({ item, quantity }) => `<li><span>${escapeHTML(item.name)} × ${quantity}</span><strong>${rupees(item.price * quantity)}</strong></li>`).join('')}<li class="checkout-total"><span>Total</span><strong>${rupees(cartTotal())}</strong></li>`;
}

function showError(input, errorElement, message) {
  errorElement.textContent = message;
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (message) input.setAttribute('aria-describedby', errorElement.id); else input.removeAttribute('aria-describedby');
  return !message;
}

const validation = [
  { input: $('#customerName'), error: $('#nameError'), check: (value) => value.trim() ? '' : 'Enter your name so the team knows who to contact.' },
  { input: $('#customerPhone'), error: $('#phoneError'), check: (value) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length < 10) return 'Enter a phone number with at least 10 digits.';
    if (digits.length > 10) return 'Enter a 10-digit phone number (without +91).';
    return '';
  } },
  { input: $('#customerAddress'), error: $('#addressError'), check: (value) => value.trim() ? '' : 'Add a delivery address or a pickup note.' },
];
validation.forEach(({ input, error, check }) => input.addEventListener('blur', () => showError(input, error, check(input.value))));

document.addEventListener('click', (event) => {
  const categoryButton = event.target.closest('[data-category]');
  if (categoryButton) { activeCategory = categoryButton.dataset.category; renderCategories(); renderMenu(); }
  const addButton = event.target.closest('[data-add]');
  if (addButton) changeCart(addButton.dataset.add, 1);
  const quantityButton = event.target.closest('[data-change]');
  if (quantityButton) changeCart(quantityButton.dataset.id, Number(quantityButton.dataset.change));
});

$('#cartJump').addEventListener('click', () => $('#cart').scrollIntoView({ behavior: 'smooth', block: 'center' }));
$('#checkoutButton').addEventListener('click', () => {
  if (!cart.size) { announce('Add a momo to your basket before checkout.'); return; }
  renderCheckoutItems();
  $('#checkoutStatus').textContent = '';
  $('#checkoutDialog').showModal();
  $('#customerName').focus();
});
$('#closeDialog').addEventListener('click', () => $('#checkoutDialog').close());
$('#checkoutDialog').addEventListener('click', (event) => { if (event.target === $('#checkoutDialog')) $('#checkoutDialog').close(); });
async function updateOrderStatus(orderId, paymentStatus) {
  await fetch(`${SUPABASE_URL}/rest/v1/orders?id=eq.${orderId}`, {
    method: 'PATCH',
    headers: {
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ payment_status: paymentStatus }),
  });
}

let lastOrderTime = 0;
const ORDER_COOLDOWN = 5000; // 5 seconds between orders

$('#checkoutForm').addEventListener('submit', async (event) => {
  event.preventDefault();

  // Rate limiting
  const now = Date.now();
  if (now - lastOrderTime < ORDER_COOLDOWN) {
    $('#checkoutStatus').textContent = `Please wait ${Math.ceil((ORDER_COOLDOWN - (now - lastOrderTime)) / 1000)}s before placing another order.`;
    return;
  }

  const form = event.currentTarget;
  const valid = validation.map(({ input, error, check }) => showError(input, error, check(input.value))).every(Boolean);
  if (!valid) { validation.find(({ input }) => input.getAttribute('aria-invalid') === 'true').input.focus(); return; }

  const method = new FormData(form).get('payment');
  const entries = cartEntries();
  const payload = {
    customer_name: form.name.value.trim(),
    phone: form.phone.value.replace(/\D/g, ''),
    address: form.address.value.trim(),
    items: entries.map(({ item, quantity }) => ({ id: item.id, name: item.name, price: item.price, quantity })),
    total: cartTotal(),
    status: 'new',
    payment_status: 'pending',
  };

  const btn = form.querySelector('button[type=submit]');
  btn.disabled = true;
  btn.textContent = 'Placing order…';

  try {
    lastOrderTime = now;
    const res = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to place order. Please try again.');
    }
    const [order] = await res.json();

    if (method === 'Online payment') {
      // Razorpay integration placeholder
      // When Razorpay keys are available, replace this with actual Razorpay checkout
      $('#checkoutStatus').textContent = 'Razorpay integration pending. Order saved as pending payment.';
      await updateOrderStatus(order.id, 'pending');
    } else {
      await updateOrderStatus(order.id, 'pending');
    }

    $('#checkoutDialog').close();
    cart.clear();
    saveCart();
    renderCart();
    form.reset();
    announce(`Order #${order.id} placed! We will call you to confirm.`);
  } catch (err) {
    $('#checkoutStatus').textContent = err.message;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Place order';
  }
});

$('#year').textContent = new Date().getFullYear();

// Initialize
(async function init() {
  loadCart();
  $('#menuGrid').innerHTML = '<p class="empty-orders">Loading menu…</p>';
  MENU = await loadMenu();
  renderCategories();
  renderMenu();
  renderCart();
})();
