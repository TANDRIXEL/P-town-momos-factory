const SUPABASE_URL = 'https://eknxhahsqiqigrqymblt.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrbnhoYWhzcWlxaWdycXltYmx0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA2OTkwODcsImV4cCI6MjEwNjI3NTA4N30.TnzeFhc6jnh0cS6yJ5uEVYyOFAgPUQTHZV8NET4_X9o';
const $ = (selector) => document.querySelector(selector);
const rupees = (amount) => `\u20B9${Number(amount).toLocaleString('en-IN')}`;
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

let menuItems = [];
let selectedCategory = 'All';
let cart = new Map();
let toastTimer;

function restoreCart() {
  try {
    const stored = JSON.parse(localStorage.getItem('ptown_cart') || '[]');
    cart = new Map();
    if (Array.isArray(stored)) {
      stored.forEach(([id, quantity]) => {
        const count = Number(quantity);
        if ((typeof id === 'string' || typeof id === 'number') && Number.isInteger(count) && count > 0) cart.set(String(id), count);
      });
    }
  } catch (_) {
    cart = new Map();
  }
}

function saveCart() {
  try { localStorage.setItem('ptown_cart', JSON.stringify([...cart.entries()])); } catch (_) { /* basket still works for this visit */ }
}

async function fetchMenu() {
  const grid = $('#menu-grid');
  const errorPanel = $('#menu-error');
  grid.setAttribute('aria-busy', 'true');
  grid.innerHTML = '<div class="menu-loading" aria-hidden="true"><span></span><span></span><span></span></div>';
  errorPanel.hidden = true;
  $('#menu-categories').replaceChildren();
  $('#result-count').textContent = 'Loading menu…';

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/menu_items?available=eq.true&order=sort`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    });
    if (!response.ok) throw new Error('Menu request failed');
    const data = await response.json();
    const serverItems = Array.isArray(data) ? data.map((item) => ({
      id: item.id,
      name: String(item.name || ''),
      description: String(item.description || ''),
      price: Number(item.price),
      category: String(item.category || 'Other'),
      vegetarian: item.vegetarian === true || /\b(veg|vegetarian|paneer)\b/i.test(String(item.name || '')),
    })).filter((item) => item.name && Number.isFinite(item.price) && item.price >= 0) : [];
    menuItems = window.PTownMenuCatalog.merge(serverItems);

    if (!menuItems.length) {
      $('#menu-grid').innerHTML = '<p class="menu-zero">There are no menu items available right now. Please check back soon.</p>';
      $('#result-count').textContent = 'Menu currently unavailable';
      $('#menu-grid').setAttribute('aria-busy', 'false');
      cart.clear();
      saveCart();
      renderCart();
      return;
    }

    const validIds = new Set(menuItems.map((item) => String(item.id)));
    cart = new Map([...cart.entries()].filter(([id]) => validIds.has(String(id))));
    saveCart();
    renderCategories();
    renderMenu();
    renderCart();
    $('#menu-grid').setAttribute('aria-busy', 'false');
  } catch (_) {
    $('#menu-grid').replaceChildren();
    $('#menu-grid').setAttribute('aria-busy', 'false');
    $('#result-count').textContent = 'Menu could not be loaded';
    errorPanel.hidden = false;
  }
}

function renderCategories() {
  const categories = ['All', ...new Set(menuItems.map((item) => item.category))];
  if (!categories.includes(selectedCategory)) selectedCategory = 'All';
  $('#menu-categories').innerHTML = categories.map((category) => {
    const id = category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return `<button class="menu-filter${category === selectedCategory ? ' is-selected' : ''}" type="button" data-category="${escapeHTML(category)}" data-od-id="menu-filter-${id}" aria-pressed="${category === selectedCategory}">${escapeHTML(category)}</button>`;
  }).join('');
}

function dishActionMarkup(item, changed = false) {
  const id = String(item.id);
  const quantity = cart.get(id) || 0;
  if (!quantity) {
    return `<button class="dish-add" type="button" data-add="${escapeHTML(id)}" data-od-id="add-dish-${escapeHTML(id)}" aria-label="Add ${escapeHTML(item.name)} to basket"><span aria-hidden="true">+</span> Add</button>`;
  }
  return `<div class="dish-quantity" role="group" aria-label="Quantity of ${escapeHTML(item.name)}">
    <button class="dish-quantity-button" type="button" data-change="-1" data-id="${escapeHTML(id)}" data-od-id="dish-remove-one-${escapeHTML(id)}" aria-label="Remove one ${escapeHTML(item.name)}">−</button>
    <output class="dish-quantity-count${changed ? ' is-updated' : ''}" aria-live="polite" aria-label="${quantity} in basket">${quantity}</output>
    <button class="dish-quantity-button" type="button" data-change="1" data-id="${escapeHTML(id)}" data-od-id="dish-add-one-${escapeHTML(id)}" aria-label="Add one ${escapeHTML(item.name)}">+</button>
  </div>`;
}

function updateDishAction(id, changed = false) {
  const item = menuItems.find((entry) => String(entry.id) === String(id));
  if (!item) return;
  const action = [...document.querySelectorAll('[data-dish-action]')].find((element) => element.dataset.dishAction === String(id));
  if (action) action.innerHTML = dishActionMarkup(item, changed);
}

const DISH_PHOTOS = {
  chickenSteam: { src: 'assets/dishes/CHICKEN-STEAM-MOMOS-90-.jpeg', alt: 'Chicken steamed momos served with chutney and dip' },
  chickenFry: { src: 'assets/dishes/CHICKEN-FRY-MOMOS-100-.jpeg', alt: 'Chicken fried momos served with chutney and dip' },
  chickenKurkure: { src: 'assets/dishes/CHICKEN-KURKURE-MOMOS-140-.jpeg', alt: 'Chicken kurkure momos served with chutney and dip' },
  chickenSzechuan: { src: 'assets/dishes/CHICKEN-SZECHUAN-MOMOS-150-.jpeg', alt: 'Chicken Szechuan momos served with chutney and dip' },
  vegFry: { src: 'assets/dishes/VEG-FRY-MOMOS-90-.jpeg', alt: 'Vegetable fried momos served with chutney and dip' },
  vegKurkure: { src: 'assets/dishes/VEG-KUKURE-MOMOS-130-.jpeg', alt: 'Vegetable kurkure momos served with chutney and dip' },
  vegChatpata: { src: 'assets/dishes/VEG-CHATPATA-MOMOS-120-.jpeg', alt: 'Vegetable chatpata momos served with chutney and dip' },
  vegSzechuan: { src: 'assets/dishes/VEG-SZECHUAN-MOMOS-140-.jpeg', alt: 'Vegetable Szechuan momos served with chutney and dip' },
  vegMalai: { src: 'assets/dishes/VEG-MALAI-MOMOS-150-.jpeg', alt: 'Vegetable malai momos served with chutney and dip' },
  paneerSteam: { src: 'assets/dishes/PANEER-STEAM-MOMOS-100-.jpeg', alt: 'Paneer steamed momos served with chutney and dip' },
  paneerFry: { src: 'assets/dishes/PANEER-FRY-MOMOS-110-.jpeg', alt: 'Paneer fried momos served with chutney and dip' },
  paneerChatpata: { src: 'assets/dishes/PANEER-CHATPATA-MOMOS.jpeg', alt: 'Paneer chatpata momos served with chutney and dip' },
};

function photoForDish(item) {
  const name = item.name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const preparation = `${name} ${item.category.toLowerCase()}`;
  const has = (word) => name.includes(word);
  const fried = /\b(fried|fry)\b/.test(preparation);
  const steamed = /\b(steamed|steam)\b/.test(preparation);
  const kurkure = /\b(kurkure|kukure)\b/.test(name);
  const chatpata = name.includes('chatpata');
  const szechuan = /\b(szechuan|schezwan)\b/.test(name);

  if (has('paneer')) {
    if (chatpata) return DISH_PHOTOS.paneerChatpata;
    if (fried) return DISH_PHOTOS.paneerFry;
    if (steamed || item.category.toLowerCase() === 'steamed') return DISH_PHOTOS.paneerSteam;
  }
  if (has('chicken')) {
    if (kurkure) return DISH_PHOTOS.chickenKurkure;
    if (szechuan) return DISH_PHOTOS.chickenSzechuan;
    if (fried) return DISH_PHOTOS.chickenFry;
    if (steamed || item.category.toLowerCase() === 'steamed') return DISH_PHOTOS.chickenSteam;
  }
  if (item.vegetarian || /\b(veg|vegetarian)\b/.test(name)) {
    if (chatpata) return DISH_PHOTOS.vegChatpata;
    if (kurkure) return DISH_PHOTOS.vegKurkure;
    if (szechuan) return DISH_PHOTOS.vegSzechuan;
    if (has('malai')) return DISH_PHOTOS.vegMalai;
    if (fried) return DISH_PHOTOS.vegFry;
  }
  return null;
}

function renderMenu() {
  const items = menuItems.filter((item) => selectedCategory === 'All' || item.category === selectedCategory);
  const displayItems = selectedCategory === 'All'
    ? [...items].sort((first, second) => Number(Boolean(photoForDish(second))) - Number(Boolean(photoForDish(first))))
    : items;
  $('#result-count').textContent = `${items.length} ${items.length === 1 ? 'dish' : 'dishes'}`;
  $('#menu-status').textContent = `${items.length} ${items.length === 1 ? 'dish' : 'dishes'} shown for ${selectedCategory}.`;
  $('#menu-grid').innerHTML = displayItems.length ? displayItems.map((item) => {
    const photo = item.photo || photoForDish(item);
    const photoMarkup = photo ? `<img class="dish-photo" src="${photo.src}" width="1024" height="1280" alt="${escapeHTML(photo.alt)}" loading="lazy" decoding="async">` : '';
    const descriptionMarkup = item.description ? `<p class="dish-description">${escapeHTML(item.description)}</p>` : '';
    return `<article class="menu-dish${photo ? ' has-photo' : ''}" data-od-id="dish-${escapeHTML(item.id)}">
    ${photoMarkup}
    <div class="dish-content">
      <div class="dish-topline"><span>${escapeHTML(item.category)}</span><span class="dish-diet"><i class="diet-dot${item.vegetarian ? ' is-veg' : ''}" aria-hidden="true"></i>${item.vegetarian ? 'Vegetarian' : 'Non-vegetarian'}</span></div>
      <h3 data-od-id="dish-heading-${escapeHTML(item.id)}">${escapeHTML(item.name)}</h3>
      ${descriptionMarkup}
      <div class="dish-bottom"><strong>${rupees(item.price)}</strong><div class="dish-action" data-dish-action="${escapeHTML(item.id)}">${dishActionMarkup(item)}</div></div>
    </div>
  </article>`;
  }).join('') : '<p class="menu-zero">No dishes in this category at the moment.</p>';
}

function basketEntries() {
  return [...cart.entries()].map(([id, quantity]) => ({ item: menuItems.find((entry) => String(entry.id) === String(id)), quantity })).filter(({ item }) => item);
}

function renderCart() {
  const entries = basketEntries();
  const quantityTotal = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  const total = entries.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);
  $('#header-count').textContent = quantityTotal;
  $('#basket-count-label').textContent = `${quantityTotal} ${quantityTotal === 1 ? 'item' : 'items'}`;
  $('#basket-total').textContent = rupees(total);
  $('#basket-items').innerHTML = entries.length ? entries.map(({ item, quantity }) => `<li class="basket-row" data-od-id="basket-item-${escapeHTML(item.id)}">
    <span class="basket-item-detail"><strong>${escapeHTML(item.name)}</strong><small>${rupees(item.price)} each</small></span>
    <span class="basket-quantity" aria-label="Quantity for ${escapeHTML(item.name)}"><button type="button" data-change="-1" data-id="${escapeHTML(item.id)}" data-od-id="remove-basket-item-${escapeHTML(item.id)}" aria-label="Remove one ${escapeHTML(item.name)}">−</button><output>${quantity}</output><button type="button" data-change="1" data-id="${escapeHTML(item.id)}" data-od-id="add-basket-item-${escapeHTML(item.id)}" aria-label="Add one ${escapeHTML(item.name)}">+</button></span>
  </li>`).join('') : '<li class="basket-empty">Choose a favourite from the menu to get started.</li>';
  $('#checkout-link').setAttribute('aria-label', entries.length ? `Review ${quantityTotal} ${quantityTotal === 1 ? 'item' : 'items'} in checkout` : 'Open checkout to see your empty basket');
}

function announce(message) {
  const toast = $('#menu-toast');
  toast.textContent = message;
  toast.dataset.visible = 'true';
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { toast.dataset.visible = 'false'; }, 2200);
}

function changeQuantity(id, amount) {
  const next = (cart.get(String(id)) || 0) + amount;
  if (next > 0) cart.set(String(id), next); else cart.delete(String(id));
  saveCart();
  renderCart();
  updateDishAction(id, true);
  if (amount > 0) {
    const item = menuItems.find((entry) => String(entry.id) === String(id));
    if (item) announce(`${item.name} added to your basket.`);
  }
}

document.addEventListener('click', (event) => {
  const categoryButton = event.target.closest('[data-category]');
  if (categoryButton) {
    selectedCategory = categoryButton.dataset.category;
    renderCategories();
    renderMenu();
  }
  const addButton = event.target.closest('[data-add]');
  if (addButton) changeQuantity(addButton.dataset.add, 1);
  const quantityButton = event.target.closest('[data-change]');
  if (quantityButton) changeQuantity(quantityButton.dataset.id, Number(quantityButton.dataset.change));
});

window.addEventListener('storage', (event) => {
  if (event.key !== 'ptown_cart') return;
  restoreCart();
  renderMenu();
  renderCart();
});

$('#retry-menu').addEventListener('click', fetchMenu);
$('#year').textContent = new Date().getFullYear();
restoreCart();
fetchMenu();

