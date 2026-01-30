function formatINR(value) {
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  } catch {
    return `₹${value}`;
  }
}

function resetForm() {
  document.getElementById('productId').value = '';
  document.getElementById('pName').value = '';
  document.getElementById('pPrice').value = '';
  document.getElementById('pMaterial').value = '22k Gold';
  document.getElementById('pDescription').value = '';
  document.getElementById('pImageUrl').value = '';
  document.getElementById('formHeading').textContent = 'Add Jewelry';
  document.getElementById('saveBtn').textContent = 'Save';
}

function fillForm(p) {
  document.getElementById('productId').value = p._id;
  document.getElementById('pName').value = p.name;
  document.getElementById('pPrice').value = p.price;
  document.getElementById('pMaterial').value = p.material;
  document.getElementById('pDescription').value = p.description;
  document.getElementById('pImageUrl').value = p.imageUrl;
  document.getElementById('formHeading').textContent = 'Edit Jewelry';
  document.getElementById('saveBtn').textContent = 'Update';
}

function rowForProduct(p, onEdit, onDelete) {
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td>
      <div style="font-weight: 700;">${p.name}</div>
      <div class="section-note" style="margin-top: 4px;">${p.description}</div>
    </td>
    <td>${p.material}</td>
    <td>${formatINR(p.price)}</td>
    <td>
      <div style="display:flex; gap:10px; flex-wrap: wrap;">
        <button class="btn" data-edit="1" type="button">Edit</button>
        <button class="btn btn-danger" data-delete="1" type="button">Delete</button>
      </div>
    </td>
  `;

  tr.querySelector('[data-edit]').addEventListener('click', () => onEdit(p));
  tr.querySelector('[data-delete]').addEventListener('click', () => onDelete(p));
  return tr;
}

async function loadCatalog() {
  const meta = document.getElementById('catalogMeta');
  const body = document.getElementById('catalogBody');

  body.innerHTML = '';
  meta.textContent = 'Loading…';

  try {
    const products = await SiraSession.api('/api/products', { method: 'GET' });
    meta.textContent = `${products.length} products`;

    if (!products.length) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td colspan="4" class="section-note">No products yet.</td>';
      body.appendChild(tr);
      return;
    }

    for (const p of products) {
      body.appendChild(
        rowForProduct(
          p,
          (prod) => fillForm(prod),
          async (prod) => {
            const ok = window.confirm(`Delete "${prod.name}"?`);
            if (!ok) return;

            try {
              await SiraSession.api(`/api/products/${encodeURIComponent(prod._id)}`, { method: 'DELETE' });
              SiraSession.toast('Deleted');
              resetForm();
              loadCatalog();
            } catch (err) {
              SiraSession.toast(err.message || 'Delete failed');
            }
          }
        )
      );
    }
  } catch (err) {
    meta.textContent = 'Could not load';
    SiraSession.toast(err.message || 'Failed to load catalog');
  }
}

async function onSave(e) {
  e.preventDefault();

  const id = document.getElementById('productId').value;

  const payload = {
    name: document.getElementById('pName').value.trim(),
    price: Number(document.getElementById('pPrice').value),
    material: document.getElementById('pMaterial').value.trim(),
    description: document.getElementById('pDescription').value.trim(),
    imageUrl: document.getElementById('pImageUrl').value.trim()
  };

  try {
    if (id) {
      await SiraSession.api(`/api/products/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      SiraSession.toast('Updated');
    } else {
      await SiraSession.api('/api/products', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      SiraSession.toast('Created');
    }

    resetForm();
    loadCatalog();
  } catch (err) {
    SiraSession.toast(err.message || 'Save failed');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (!SiraSession.requireRole('owner')) return;

  SiraSession.mountNav();
  document.getElementById('btnLogout').addEventListener('click', SiraSession.logout);

  document.getElementById('productForm').addEventListener('submit', onSave);
  document.getElementById('resetBtn').addEventListener('click', resetForm);

  resetForm();
  loadCatalog();
});
