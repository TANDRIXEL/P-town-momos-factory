(() => {
  'use strict';

  const CONFIG = window.PTOWN_CONFIG || {};
  const SUPABASE_URL = CONFIG.supabaseUrl || '';
  const SUPABASE_ANON_KEY = CONFIG.supabaseAnonKey || '';
  const CART_KEY = 'ptown_cart';
  const $ = (selector) => document.querySelector(selector);
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const rupees = (amount) => `\u20B9${Number(amount).toLocaleString('en-IN')}`;

  let cart = new Map();
  let availableItems = [];
  let menuReady = false;
  let preparedMessage = '';

  const lines = $('#checkout-lines');
  const cartStatus = $('#cart-status');
  const emptyPanel = $('#checkout-empty');
  const totalRow = $('#checkout-total-row');
  const priceNote = $('#checkout-price-note');
  const totalValue = $('#checkout-total');
  const form = $('#checkout-form');
  const fulfillmentFieldset = $('#fulfillment-fieldset');
  const addressField = $('#address-field');
  const addressInput = $('#delivery-address');
  const pickupNote = $('#pickup-note');
  const pickupNoteField = $('#pickup-note-field');
  const prepareButton = $('#prepare-order');
  const whatsappLink = $('#open-whatsapp');
  const copyButton = $('#copy-message');
  const handoffStatus = $('#handoff-status');
  const formError = $('#form-error');

  function readCart() {
    try {
      const stored = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      cart = new Map();
      if (!Array.isArray(stored)) return;
      stored.forEach((entry) => {
        if (!Array.isArray(entry) || entry.length < 2) return;
        const [id, rawQuantity] = entry;
        const quantity = Number(rawQuantity);
        if ((typeof id === 'string' || typeof id === 'number') && Number.isSafeInteger(quantity) && quantity > 0) cart.set(String(id), quantity);
      });
    } catch (_) {
      cart = new Map();
      cartStatus.textContent = 'We could not read the saved basket in this browser. Return to the menu to start a new one.';
    }
  }

  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify([...cart.entries()])); } catch (_) { /* retain current session basket */ }
  }

  function itemById(id) {
    return availableItems.find((item) => String(item.id) === String(id));
  }

  function allCartItemsAvailable() {
    return [...cart.keys()].every((id) => Boolean(itemById(id)));
  }

  function cartCount() {
    return [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
  }

  function cartTotal() {
    return [...cart.entries()].reduce((sum, [id, quantity]) => {
      const item = itemById(id);
      return item ? sum + item.price * quantity : sum;
    }, 0);
  }

  function invalidateHandoff() {
    whatsappLink.hidden = true;
    whatsappLink.href = '#';
    copyButton.hidden = true;
    preparedMessage = '';
    prepareButton.hidden = false;
    handoffStatus.textContent = 'Your details stay on this page until you choose to continue to WhatsApp.';
  }

  function renderCart() {
    const entries = [...cart.entries()];
    lines.replaceChildren();
    emptyPanel.hidden = entries.length > 0;
    lines.hidden = entries.length === 0;
    totalRow.hidden = entries.length === 0;
    priceNote.hidden = entries.length === 0;

    if (!entries.length) {
      cartStatus.textContent = menuReady ? 'Your saved basket is empty.' : 'Checking your saved basket...';
      updateAvailability();
      return;
    }

    const fragment = document.createDocumentFragment();
    entries.forEach(([id, quantity]) => {
      const item = itemById(id);
      const row = document.createElement('li');
      row.className = `checkout-line${item ? '' : ' is-unavailable'}`;
      row.dataset.odId = `checkout-item-${String(id).replace(/[^a-zA-Z0-9_-]/g, '-')}`;

      const detail = document.createElement('div');
      detail.className = 'checkout-line-detail';
      if (item) {
        detail.innerHTML = `<span class="checkout-line-category">${escapeHTML(item.category)}</span><h3>${escapeHTML(item.name)}</h3><p>${rupees(item.price)} each</p>`;
      } else {
        detail.innerHTML = '<span class="checkout-line-category">Currently unavailable</span><h3>Saved menu item</h3><p>This item is no longer available. Remove it to continue.</p>';
      }

      const controls = document.createElement('div');
      controls.className = 'checkout-line-controls';
      if (item) {
        const subtotal = document.createElement('strong');
        subtotal.className = 'checkout-line-subtotal';
        subtotal.textContent = rupees(item.price * quantity);
        controls.append(subtotal);

        const quantityControl = document.createElement('div');
        quantityControl.className = 'checkout-quantity';
        quantityControl.setAttribute('role', 'group');
        quantityControl.setAttribute('aria-label', `Quantity for ${item.name}`);
        quantityControl.innerHTML = `<button type="button" data-cart-change="-1" data-id="${escapeHTML(id)}" data-od-id="checkout-remove-one-${escapeHTML(id)}" aria-label="Remove one ${escapeHTML(item.name)}">−</button><output aria-live="polite">${quantity}</output><button type="button" data-cart-change="1" data-id="${escapeHTML(id)}" data-od-id="checkout-add-one-${escapeHTML(id)}" aria-label="Add one ${escapeHTML(item.name)}">+</button>`;
        controls.append(quantityControl);
      } else {
        const remove = document.createElement('button');
        remove.className = 'checkout-remove';
        remove.type = 'button';
        remove.dataset.removeItem = id;
        remove.textContent = 'Remove';
        controls.append(remove);
      }
      row.append(detail, controls);
      fragment.append(row);
    });
    lines.append(fragment);
    totalValue.textContent = rupees(cartTotal());
    cartStatus.textContent = allCartItemsAvailable() ? `${cartCount()} ${cartCount() === 1 ? 'item' : 'items'} in your basket.` : 'Some saved items are no longer available.';
    updateAvailability();
  }

  function updateAvailability() {
    const ready = menuReady && cart.size > 0 && allCartItemsAvailable();
    fulfillmentFieldset.disabled = !ready;
    prepareButton.disabled = !ready;
    if (menuReady && cart.size && !allCartItemsAvailable()) cartStatus.textContent = 'Remove unavailable items before preparing your message.';
  }

  async function loadMenu() {
    cartStatus.textContent = 'Checking the menu...';
    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/menu_items?available=eq.true&order=sort`, {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
      });
      if (!response.ok) throw new Error('Menu is unavailable');
      const data = await response.json();
      const serverItems = Array.isArray(data) ? data.map((item) => ({
        id: item.id,
        name: String(item.name || ''),
        price: Number(item.price),
        category: String(item.category || 'Menu'),
      })).filter((item) => item.name && Number.isFinite(item.price) && item.price >= 0) : [];
      availableItems = window.PTownMenuCatalog.merge(serverItems);
      menuReady = true;
      renderCart();
      if (!availableItems.length) cartStatus.textContent = 'The menu is currently empty. Your saved basket is unchanged; please try again later.';
    } catch (_) {
      availableItems = window.PTownMenuCatalog.merge([]);
      if (availableItems.length) {
        menuReady = true;
        renderCart();
        cartStatus.textContent = 'Showing the full menu. We could not verify live availability right now.';
      } else {
        menuReady = false;
        cartStatus.textContent = 'We could not verify the menu. Your basket is still saved; try again or return to the menu later.';
        updateAvailability();
        const retry = document.createElement('button');
        retry.className = 'checkout-retry';
        retry.type = 'button';
        retry.textContent = 'Try again';
        retry.addEventListener('click', () => { retry.remove(); loadMenu(); });
        cartStatus.append(' ', retry);
      }
    }
  }

  function selectedFulfillment() {
    return form.elements.fulfillment.value;
  }

  function syncFulfillment() {
    const delivery = selectedFulfillment() === 'delivery';
    addressField.hidden = !delivery;
    addressInput.disabled = !delivery;
    addressInput.required = delivery;
    pickupNoteField.hidden = delivery;
    pickupNote.disabled = delivery;
    if (!delivery) {
      setFieldError(addressInput, '');
      formError.textContent = '';
    }
    form.querySelectorAll('[data-fulfillment-card]').forEach((card) => {
      card.classList.toggle('is-selected', card.querySelector('input').checked);
    });
    invalidateHandoff();
  }

  function setFieldError(input, message) {
    const field = input.id.replace(/^customer-/, '').replace(/^delivery-/, '');
    const error = $(`#${field}-error`);
    if (!error) return !message;
    error.textContent = message;
    input.setAttribute('aria-invalid', String(Boolean(message)));
    return !message;
  }

  function validateForm() {
    const nameInput = $('#customer-name');
    const phoneInput = $('#customer-phone');
    const name = nameInput.value.trim();
    const digits = phoneInput.value.trim().replace(/\D/g, '');
    const delivery = selectedFulfillment() === 'delivery';
    const checks = [
      setFieldError(nameInput, name ? '' : 'Enter your name.'),
      setFieldError(phoneInput, /^(?:91)?[6-9]\d{9}$/.test(digits) ? '' : 'Enter a valid 10-digit Indian mobile number.'),
    ];
    if (delivery) checks.push(setFieldError(addressInput, addressInput.value.trim().length >= 6 ? '' : 'Enter a delivery address with at least 6 characters.'));
    if (!checks.every(Boolean)) {
      formError.textContent = 'Please check the highlighted details.';
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return false;
    }
    formError.textContent = '';
    return true;
  }

  function prepareWhatsAppMessage() {
    if (!validateForm()) return;
    if (!menuReady || !cart.size || !allCartItemsAvailable()) {
      formError.textContent = 'Please make sure your basket contains available menu items.';
      return;
    }

    const fulfillment = selectedFulfillment();
    const phoneDigits = $('#customer-phone').value.replace(/\D/g, '');
    const phone = phoneDigits.length === 12 && phoneDigits.startsWith('91') ? `+${phoneDigits}` : `+91${phoneDigits}`;
    const message = [
      'Hi Ptown Momos Factory, please check this order:',
      '',
      'ORDER',
      ...[...cart.entries()].map(([id, quantity]) => {
        const item = itemById(id);
        return `- ${item.name} x ${quantity} - ${rupees(item.price * quantity)}`;
      }),
      `Item total: ${rupees(cartTotal())}`,
      '',
      fulfillment === 'delivery' ? 'DELIVERY REQUEST' : 'PICKUP',
      ...(fulfillment === 'delivery' ? ['Please confirm delivery coverage, any fee, and estimated delivery time before I decide.'] : ['I will pick up from Ajmeera Colony.']),
      ...(fulfillment === 'delivery' ? [`Address: ${addressInput.value.trim()}`] : []),
      ...(fulfillment === 'pickup' && pickupNote.value.trim() ? [`Pickup note: ${pickupNote.value.trim()}`] : []),
      '',
      'CUSTOMER',
      `Name: ${$('#customer-name').value.trim()}`,
      `Phone: ${phone}`,
      '',
      'Please confirm item availability and the final amount. This is a request, not a confirmed order.',
    ].join('\n');
    preparedMessage = message;
    whatsappLink.href = window.PTOWN_WHATSAPP.link(message);
    prepareButton.hidden = true;
    whatsappLink.hidden = false;
    copyButton.hidden = false;
    handoffStatus.textContent = 'Review the message in WhatsApp and press Send. The team will confirm your order there.';
    whatsappLink.focus();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    prepareWhatsAppMessage();
  });
  form.addEventListener('input', (event) => {
    if (event.target.matches('input, textarea')) invalidateHandoff();
  });
  form.querySelectorAll('[name="fulfillment"]').forEach((radio) => radio.addEventListener('change', syncFulfillment));

  document.addEventListener('click', (event) => {
    const change = event.target.closest('[data-cart-change]');
    const remove = event.target.closest('[data-remove-item]');
    if (change) {
      const id = String(change.dataset.id);
      const next = (cart.get(id) || 0) + Number(change.dataset.cartChange);
      if (next > 0) cart.set(id, next); else cart.delete(id);
      saveCart();
      invalidateHandoff();
      renderCart();
    }
    if (remove) {
      cart.delete(String(remove.dataset.removeItem));
      saveCart();
      invalidateHandoff();
      renderCart();
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === CART_KEY) {
      readCart();
      invalidateHandoff();
      renderCart();
    }
  });
  whatsappLink.addEventListener('click', () => {
    handoffStatus.textContent = 'WhatsApp opened in a new tab. Send the message there; the order is not confirmed until the team replies.';
  });

  copyButton.addEventListener('click', async () => {
    if (!preparedMessage) return;
    try {
      await navigator.clipboard.writeText(preparedMessage);
      handoffStatus.textContent = 'Message copied. Paste it into WhatsApp and press Send; the team will confirm your order there.';
    } catch (_) {
      handoffStatus.textContent = 'Copying is not available in this browser. Use the WhatsApp button instead.';
    }
  });

  $('#year').textContent = new Date().getFullYear();
  readCart();
  syncFulfillment();
  renderCart();
  loadMenu();
})();



