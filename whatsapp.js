(() => {
  'use strict';

  const DEFAULT_NUMBER = '918857029826';

  function normalizeNumber(value) {
    const digits = String(value ?? '').replace(/\D/g, '');
    if (/^[6-9]\d{9}$/.test(digits)) return `91${digits}`;
    if (/^91[6-9]\d{9}$/.test(digits)) return digits;
    return DEFAULT_NUMBER;
  }

  const number = normalizeNumber((window.PTOWN_CONFIG || {}).whatsappNumber || DEFAULT_NUMBER);

  function formatNumber() {
    return `+${number.slice(0, 2)} ${number.slice(2, 7)} ${number.slice(7)}`;
  }

  function link(text = '') {
    const query = text ? `?text=${encodeURIComponent(text)}` : '';
    return `https://wa.me/${number}${query}`;
  }

  function applyLinks() {
    document.querySelectorAll('[data-whatsapp-link]').forEach((element) => {
      element.href = link(element.dataset.whatsappText || '');
    });
    document.querySelectorAll('[data-whatsapp-number]').forEach((element) => {
      element.textContent = formatNumber();
    });
  }

  window.PTOWN_WHATSAPP = Object.freeze({ number, formatNumber, link, applyLinks });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyLinks);
  } else {
    applyLinks();
  }
})();
