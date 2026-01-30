function formatINR(value) {
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  } catch {
    return `₹${value}`;
  }
}

function productCard(p) {
  const div = document.createElement('div');
  div.className = 'card';

  const safeImg = p.imageUrl || '';

  div.innerHTML = `
    <div class="card-media">
      <img src="${safeImg}" alt="${p.name}" loading="lazy" />
    </div>
    <div class="card-body">
      <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px;">
        <h4 class="card-title">${p.name}</h4>
        <span class="badge">${p.material}</span>
      </div>
      <div class="sub" style="font-size: 12px;">${p.description}</div>
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
        <div class="price">${formatINR(p.price)}</div>
        <div class="card-actions">
          <button class="btn btn-primary" data-buy="${p._id}">Buy Now</button>
        </div>
      </div>
    </div>
  `;

  div.querySelector('[data-buy]').addEventListener('click', () => {
    const user = SiraSession.getUser();
    if (!user) {
      SiraSession.redirectToLogin(`/checkout.html?productId=${encodeURIComponent(p._id)}`);
      return;
    }

    window.location.href = `/checkout.html?productId=${encodeURIComponent(p._id)}`;
  });

  return div;
}

function renderProducts(products) {
  const grid = document.getElementById('grid');
  grid.innerHTML = '';

  if (!products.length) {
    const empty = document.createElement('div');
    empty.className = 'panel';
    empty.textContent = 'No matching products.';
    grid.appendChild(empty);
    return;
  }

  for (const p of products) {
    grid.appendChild(productCard(p));
  }
}

function getActiveCategory() {
  const el = document.querySelector('[data-category].active');
  return el ? el.getAttribute('data-category') : 'all';
}

function applyFilters() {
  const products = Array.isArray(window.__siraProducts) ? window.__siraProducts : [];
  const input = document.getElementById('searchInput');
  const q = input ? String(input.value || '').trim().toLowerCase() : '';
  const cat = getActiveCategory();

  let filtered = products;

  if (cat && cat !== 'all') {
    filtered = filtered.filter((p) => String(p.material || '').toLowerCase() === String(cat).toLowerCase());
  }

  if (q) {
    filtered = filtered.filter((p) => {
      const hay = `${p.name} ${p.material} ${p.description}`.toLowerCase();
      return hay.includes(q);
    });
  }

  renderProducts(filtered);
  const meta = document.getElementById('productMeta');
  if (meta) meta.textContent = q || (cat && cat !== 'all') ? `${filtered.length} results` : `${products.length} pieces`;
}

function mountCategories(products) {
  const list = document.getElementById('categoryList');
  if (!list) return;

  const materials = Array.from(
    new Set((products || []).map((p) => p.material).filter(Boolean).map((m) => String(m).trim()))
  ).sort((a, b) => a.localeCompare(b));

  const items = ['all', ...materials];
  list.innerHTML = '';

  for (const key of items) {
    const li = document.createElement('li');
    li.className = 'side-item' + (key === 'all' ? ' active' : '');
    li.setAttribute('data-category', key);

    const label = document.createElement('div');
    label.textContent = key === 'all' ? 'All' : key;

    li.appendChild(label);
    li.addEventListener('click', () => {
      const all = list.querySelectorAll('[data-category]');
      all.forEach((n) => n.classList.remove('active'));
      li.classList.add('active');
      applyFilters();
    });

    list.appendChild(li);
  }
}

async function loadProducts() {
  const grid = document.getElementById('grid');
  const meta = document.getElementById('productMeta');

  grid.innerHTML = '';
  meta.textContent = 'Loading…';

  try {
    const products = await SiraSession.api('/api/products', { method: 'GET' });

    window.__siraProducts = products;
    meta.textContent = `${products.length} pieces`;

    mountCategories(products);

    if (!products.length) {
      const empty = document.createElement('div');
      empty.className = 'panel';
      empty.textContent = 'No products yet. Owners can add jewelry from the dashboard.';
      grid.appendChild(empty);
      return;
    }

    renderProducts(products);
  } catch (err) {
    meta.textContent = 'Could not load';
    SiraSession.toast(err.message || 'Failed to load products');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  SiraSession.mountNav();
  loadProducts();

  const input = document.getElementById('searchInput');
  if (input) {
    input.addEventListener('input', () => {
      applyFilters();
    });
  }
});
