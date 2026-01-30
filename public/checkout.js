function formatINR(value) {
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  } catch {
    return `₹${value}`;
  }
}

function renderSummary(product) {
  const wrap = document.getElementById('productSummary');
  wrap.innerHTML = `
    <div class="card-media">
      <img src="${product.imageUrl}" alt="${product.name}" />
    </div>
    <div class="card-body">
      <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px;">
        <h4 class="card-title">${product.name}</h4>
        <span class="badge">${product.material}</span>
      </div>
      <div class="sub" style="font-size: 12px;">${product.description}</div>
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
        <div class="price">${formatINR(product.price)}</div>
        <a class="btn" href="/index.html">Back to Boutique</a>
      </div>
    </div>
  `;
}

async function init() {
  if (!SiraSession.requireRole('buyer')) return;

  const params = new URLSearchParams(window.location.search);
  const productId = params.get('productId');

  if (!productId) {
    SiraSession.toast('Missing product');
    window.location.href = '/index.html';
    return;
  }

  const summaryNote = document.getElementById('summaryNote');

  try {
    const product = await SiraSession.api(`/api/products/${encodeURIComponent(productId)}`, { method: 'GET' });
    summaryNote.textContent = 'Ready to ship';
    renderSummary(product);

    document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
      e.preventDefault();

      const payload = {
        productId,
        shippingAddress: {
          fullName: document.getElementById('fullName').value.trim(),
          phone: document.getElementById('phone').value.trim(),
          line1: document.getElementById('line1').value.trim(),
          line2: document.getElementById('line2').value.trim(),
          city: document.getElementById('city').value.trim(),
          state: document.getElementById('state').value.trim(),
          pincode: document.getElementById('pincode').value.trim()
        },
        paymentMethod: document.getElementById('paymentMethod').value
      };

      try {
        await SiraSession.api('/api/orders', {
          method: 'POST',
          body: JSON.stringify(payload)
        });

        SiraSession.toast('Order placed');
        window.setTimeout(() => (window.location.href = '/index.html'), 900);
      } catch (err) {
        SiraSession.toast(err.message || 'Failed to place order');
      }
    });
  } catch (err) {
    summaryNote.textContent = 'Could not load';
    SiraSession.toast(err.message || 'Failed to load product');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  SiraSession.mountNav();
  init();
});
