/* ═══════════════════════════════════════
   PANINI BABA — app.js
═══════════════════════════════════════ */

// ── State ──────────────────────────────
let lang = 'fr';
let cart = [];
let menuData = null;

// ── DOM ready ──────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  menuData = await loadData();
  initParticles();
  buildMenu();
  bindNav();
  bindCart();
  bindModal();
  bindLang();
});

// ── Load JSON data ─────────────────────
async function loadData() {
  const res = await fetch('data.json');
  return res.json();
}

// ── Fire particles ─────────────────────
function initParticles() {
  const container = document.getElementById('particles');
  const colors = ['#FF4500','#FF6B00','#FFD700','#FF2200','#FF8C00'];
  for (let i = 0; i < 35; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      width: ${Math.random() * 5 + 2}px;
      height: ${Math.random() * 12 + 6}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration: ${Math.random() * 4 + 3}s;
      animation-delay: ${Math.random() * 5}s;
      border-radius: 50% 50% 30% 30%;
      filter: blur(${Math.random() * 2}px);
    `;
    container.appendChild(p);
  }
}

// ── Build Menu ─────────────────────────
function buildMenu() {
  const tabsEl = document.getElementById('tabs');
  const panelsEl = document.getElementById('menu-panels');
  tabsEl.innerHTML = '';
  panelsEl.innerHTML = '';

  menuData.categories.forEach((cat, i) => {
    // Tab button
    const btn = document.createElement('button');
    btn.className = 'tab-btn' + (i === 0 ? ' active' : '');
    btn.dataset.cat = cat.id;
    btn.innerHTML = `
      <span class="tab-icon">${cat.icon}</span>
      <span class="tab-name" data-fr="${cat.name_fr}" data-ar="${cat.name_ar}">
        ${lang === 'ar' ? cat.name_ar : cat.name_fr}
      </span>
    `;
    btn.addEventListener('click', () => switchTab(cat.id));
    tabsEl.appendChild(btn);

    // Panel
    const panel = document.createElement('div');
    panel.className = 'menu-panel' + (i === 0 ? ' active' : '');
    panel.id = `panel-${cat.id}`;

    if (cat.note_fr || cat.note_ar) {
      panel.innerHTML = `
        <p class="panel-note" data-fr="${cat.note_fr || ''}" data-ar="${cat.note_ar || ''}">
          ✦ ${lang === 'ar' ? (cat.note_ar || '') : (cat.note_fr || '')}
        </p>`;
    }

    const grid = document.createElement('div');
    grid.className = 'items-grid';

    cat.items.forEach(item => {
      grid.appendChild(buildItemCard(item, cat));
    });

    panel.appendChild(grid);
    panelsEl.appendChild(panel);
  });
}

function buildItemCard(item, cat) {
  const card = document.createElement('div');
  card.className = 'item-card';

  if (cat.type === 'simple') {
    card.innerHTML = `
      <div class="item-names">
        <div class="item-name-fr">${item.name_fr}</div>
        <div class="item-name-ar">${item.name_ar}</div>
      </div>
      <div class="item-bottom">
        <div class="item-price">${item.price} <span>DH</span></div>
        <button class="add-btn" title="Ajouter">+</button>
      </div>
    `;
    card.querySelector('.add-btn').addEventListener('click', () => {
      addToCart({ id: item.id, name_fr: item.name_fr, name_ar: item.name_ar, price: item.price });
    });
  }

  else if (cat.type === 'sizes') {
    const sizes = cat.sizes;
    let selectedSize = 0;
    const priceDisplay = item.prices ? item.prices[0] : item.price;

    card.innerHTML = `
      <div class="item-names">
        <div class="item-name-fr">${item.name_fr}</div>
        <div class="item-name-ar">${item.name_ar}</div>
      </div>
      <div class="size-selector">
        ${sizes.map((s, idx) => `
          <button class="size-btn ${idx === 0 ? 'selected' : ''}" data-idx="${idx}">
            ${s} — ${item.prices ? item.prices[idx] : item.price} DH
          </button>`).join('')}
      </div>
      <div class="item-bottom">
        <div class="item-price size-price">${priceDisplay} <span>DH</span></div>
        <button class="add-btn">+</button>
      </div>
    `;

    const sizeBtns = card.querySelectorAll('.size-btn');
    const priceEl = card.querySelector('.size-price');

    sizeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        sizeBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedSize = parseInt(btn.dataset.idx);
        priceEl.innerHTML = `${item.prices[selectedSize]} <span>DH</span>`;
      });
    });

    card.querySelector('.add-btn').addEventListener('click', () => {
      const sizeLabel = sizes[selectedSize];
      addToCart({
        id: `${item.id}-${sizeLabel}`,
        name_fr: `${item.name_fr} (${sizeLabel})`,
        name_ar: `${item.name_ar} (${sizeLabel})`,
        price: item.prices[selectedSize]
      });
    });
  }

  else if (cat.type === 'shawarma') {
    card.innerHTML = `
      <div class="item-names">
        <div class="item-name-fr">${item.name_fr}</div>
        <div class="item-name-ar">${item.name_ar}</div>
      </div>
      <label class="frite-toggle">
        <input type="checkbox" class="frite-check">
        <span data-fr="Avec Frite (+${item.price_frite - item.price} DH)" data-ar="مع فريت (+${item.price_frite - item.price} DH)">
          Avec Frite (+${item.price_frite - item.price} DH)
        </span>
      </label>
      <div class="item-bottom">
        <div class="item-price frite-price">${item.price} <span>DH</span></div>
        <button class="add-btn">+</button>
      </div>
    `;

    const check = card.querySelector('.frite-check');
    const priceEl = card.querySelector('.frite-price');

    check.addEventListener('change', () => {
      priceEl.innerHTML = `${check.checked ? item.price_frite : item.price} <span>DH</span>`;
    });

    card.querySelector('.add-btn').addEventListener('click', () => {
      const withFrite = check.checked;
      addToCart({
        id: `${item.id}-${withFrite ? 'frite' : 'normal'}`,
        name_fr: `${item.name_fr}${withFrite ? ' + Frite' : ''}`,
        name_ar: `${item.name_ar}${withFrite ? ' + فريت' : ''}`,
        price: withFrite ? item.price_frite : item.price
      });
    });
  }

  return card;
}

function switchTab(catId) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.cat === catId));
  document.querySelectorAll('.menu-panel').forEach(p => p.classList.toggle('active', p.id === `panel-${catId}`));
  document.getElementById('menu').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Cart ───────────────────────────────
function addToCart(item) {
  const existing = cart.find(c => c.id === item.id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...item, qty: 1 });
  }
  updateCartUI();
  animateCartBtn();
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  updateCartUI();
}

function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else updateCartUI();
}

function getTotal() {
  return cart.reduce((sum, c) => sum + c.price * c.qty, 0);
}

function updateCartUI() {
  const count = cart.reduce((s, c) => s + c.qty, 0);
  const countEl = document.getElementById('cart-count');
  countEl.textContent = count;
  countEl.classList.toggle('show', count > 0);

  renderCartItems();

  document.getElementById('cart-total-price').textContent = getTotal() + ' DH';
  renderOrderSummary();
}

function renderCartItems() {
  const container = document.getElementById('cart-items');

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <p data-fr="Votre panier est vide" data-ar="سلة الطلب فارغة">
          ${lang === 'ar' ? 'سلة الطلب فارغة' : 'Votre panier est vide'}
        </p>
      </div>`;
    return;
  }

  container.innerHTML = '';
  cart.forEach(item => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div class="cart-item-name">
        ${lang === 'ar' ? item.name_ar : item.name_fr}
        <small>${item.price} DH × ${item.qty}</small>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" data-id="${item.id}" data-delta="-1">−</button>
        <span class="qty-val">${item.qty}</span>
        <button class="qty-btn" data-id="${item.id}" data-delta="1">+</button>
      </div>
      <div class="cart-item-price">${item.price * item.qty} DH</div>
    `;
    container.appendChild(el);
  });

  container.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => changeQty(btn.dataset.id, parseInt(btn.dataset.delta)));
  });
}

function renderOrderSummary() {
  const container = document.getElementById('order-summary-items');
  container.innerHTML = '';
  cart.forEach(item => {
    const row = document.createElement('div');
    row.className = 'order-summary-item';
    row.innerHTML = `
      <span>${lang === 'ar' ? item.name_ar : item.name_fr} ×${item.qty}</span>
      <strong>${item.price * item.qty} DH</strong>
    `;
    container.appendChild(row);
  });
  document.getElementById('summary-total').textContent = getTotal() + ' DH';
}

function animateCartBtn() {
  const btn = document.getElementById('cart-btn');
  btn.style.transform = 'scale(1.3)';
  setTimeout(() => btn.style.transform = '', 200);
}

// ── Bind Cart ──────────────────────────
function bindCart() {
  const overlay = document.getElementById('cart-overlay');
  const panel = document.getElementById('cart-panel');

  document.getElementById('cart-btn').addEventListener('click', () => {
    overlay.classList.add('open');
    panel.classList.add('open');
    renderCartItems();
  });

  overlay.addEventListener('click', closeCart);
  document.getElementById('cart-close').addEventListener('click', closeCart);

  document.getElementById('proceed-btn').addEventListener('click', () => {
    if (cart.length === 0) return alert(lang === 'ar' ? 'السلة فارغة!' : 'Panier vide!');
    closeCart();
    openModal();
  });
}

function closeCart() {
  document.getElementById('cart-overlay').classList.remove('open');
  document.getElementById('cart-panel').classList.remove('open');
}

// ── Bind Modal ─────────────────────────
function bindModal() {
  const overlay = document.getElementById('modal-overlay');

  document.getElementById('modal-close').addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });

  // Phone validation on input
  document.getElementById('phone').addEventListener('input', (e) => {
    const val = e.target.value.replace(/\D/g,'');
    e.target.value = val;
    validatePhone(val, false);
  });

  document.getElementById('order-form').addEventListener('submit', (e) => {
    e.preventDefault();
    submitOrder();
  });
}

function openModal() {
  renderOrderSummary();
  document.getElementById('modal-overlay').classList.add('open');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

function validatePhone(val, showError = true) {
  const phoneInput = document.getElementById('phone');
  const errorEl = document.getElementById('phone-error');
  const isValid = /^0[67]\d{8}$/.test(val);

  if (showError || val.length >= 10) {
    phoneInput.classList.toggle('error', !isValid);
    errorEl.classList.toggle('show', !isValid && val.length > 0);
  }

  return isValid;
}

function submitOrder() {
  const name = document.getElementById('customer-name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const address = document.getElementById('address').value.trim();
  const notes = document.getElementById('notes').value.trim();

  if (!name) {
    document.getElementById('customer-name').focus();
    return;
  }

  if (!validatePhone(phone, true)) {
    document.getElementById('phone').focus();
    return;
  }

  if (!address) {
    document.getElementById('address').focus();
    return;
  }

  // Build WhatsApp message
  let msg = `🔥 *PANINI BABA — Nouvelle Commande*\n\n`;
  msg += `👤 *Nom:* ${name}\n`;
  msg += `📞 *Tél:* ${phone}\n`;
  msg += `📍 *Adresse:* ${address}\n`;
  if (notes) msg += `📝 *Notes:* ${notes}\n`;
  msg += `\n🛒 *Commande:*\n`;

  cart.forEach(item => {
    msg += `• ${item.name_fr} ×${item.qty} → ${item.price * item.qty} DH\n`;
  });

  msg += `\n💰 *TOTAL: ${getTotal()} DH*\n`;
  msg += `\nMerci de confirmer la commande! 🙏`;

  const encoded = encodeURIComponent(msg);
  const waUrl = `https://wa.me/${menuData.restaurant.phone}?text=${encoded}`;

  closeModal();
  cart = [];
  updateCartUI();

  // Reset form
  document.getElementById('order-form').reset();

  window.open(waUrl, '_blank');
}

// ── Navbar scroll ──────────────────────
function bindNav() {
  window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 50);
  });
}

// ── Language toggle ────────────────────
function bindLang() {
  document.getElementById('lang-toggle').addEventListener('click', () => {
    lang = lang === 'fr' ? 'ar' : 'fr';
    applyLang();
  });
}

function applyLang() {
  const body = document.body;
  const isAr = lang === 'ar';

  body.classList.toggle('lang-ar', isAr);
  body.setAttribute('dir', isAr ? 'rtl' : 'ltr');

  document.getElementById('lang-toggle').textContent = isAr ? 'FR' : 'عربي';

  // Update all data-fr/data-ar elements
  document.querySelectorAll('[data-fr][data-ar]').forEach(el => {
    el.textContent = isAr ? el.dataset.ar : el.dataset.fr;
  });

  // Rebuild dynamic content
  updateCartUI();

  // Update tab names
  document.querySelectorAll('.tab-btn .tab-name').forEach(el => {
    el.textContent = isAr ? el.dataset.ar : el.dataset.fr;
  });

  // Update panel notes
  document.querySelectorAll('.panel-note').forEach(el => {
    el.textContent = '✦ ' + (isAr ? el.dataset.ar : el.dataset.fr);
  });

  // Update frite toggle labels
  document.querySelectorAll('.frite-toggle span[data-fr]').forEach(el => {
    el.textContent = isAr ? el.dataset.ar : el.dataset.fr;
  });
}
