// ==================== ADMIN PAGE ====================
let adminToken = null;
let allAdminMenus = [];
let allOrders = [];
let currentEditId = null;
let deleteMenuId = null;
let currentMenuFilter = 'semua';
let currentOrderFilter = 'semua';

document.addEventListener('DOMContentLoaded', () => {
  checkAdminSession();
  initLoginForm();
  initPasswordToggle();
  initSidebarNav();
  initImageUpload();
  initDeleteConfirm();
});

// ==================== SESSION ====================
function checkAdminSession() {
  const token = sessionStorage.getItem('adminToken');
  if (token) {
    adminToken = token;
    showDashboard();
  }
}

// ==================== LOGIN ====================
function initLoginForm() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const password = document.getElementById('adminPassword')?.value;
    const errEl = document.getElementById('loginError');

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Memeriksa...';

    const { ok, data } = await apiFetch('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });

    btn.disabled = false;
    btn.innerHTML = originalText;

    if (!ok || !data.success) {
      if (errEl) { errEl.classList.remove('d-none'); errEl.textContent = data.message || 'Login gagal'; }
      return;
    }

    adminToken = data.token;
    sessionStorage.setItem('adminToken', adminToken);
    if (errEl) errEl.classList.add('d-none');
    showDashboard();
  });
}

function initPasswordToggle() {
  const toggleBtn = document.getElementById('togglePwd');
  const pwdInput = document.getElementById('adminPassword');
  if (!toggleBtn || !pwdInput) return;

  toggleBtn.addEventListener('click', () => {
    const isText = pwdInput.type === 'text';
    pwdInput.type = isText ? 'password' : 'text';
    toggleBtn.innerHTML = `<i class="bi bi-eye${isText ? '' : '-slash'}"></i>`;
  });
}

function showDashboard() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('adminDashboard').classList.remove('d-none');
  loadDashboard();
}

// ==================== SIDEBAR NAV ====================
function initSidebarNav() {
  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      const tab = this.dataset.tab;

      document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
      this.classList.add('active');

      document.querySelectorAll('.admin-tab').forEach(t => t.classList.add('d-none'));
      document.getElementById(`tab-${tab}`)?.classList.remove('d-none');

      if (tab === 'menu') loadAdminMenus();
      else if (tab === 'orders') loadOrders();
    });
  });
}

// ==================== DASHBOARD ====================
async function loadDashboard() {
  const [menuRes, orderRes] = await Promise.all([
    apiFetch('/menu'),
    apiFetch('/orders'),
  ]);

  const menus = menuRes.ok ? menuRes.data.data : [];
  const orders = orderRes.ok ? orderRes.data.data : [];

  document.getElementById('statTotalMenu').textContent = menus.length;
  document.getElementById('statTotalOrders').textContent = orders.length;
  document.getElementById('statPendingOrders').textContent = orders.filter(o => o.status === 'pending').length;

  const revenue = orders.filter(o => o.statusPembayaran === 'paid').reduce((sum, o) => sum + o.totalHarga, 0);
  document.getElementById('statRevenue').textContent = formatRupiah(revenue);

  renderRecentOrders(orders.slice(0, 5));
  renderRecentMenus(menus.slice(0, 5));
}

function renderRecentOrders(orders) {
  const el = document.getElementById('recentOrders');
  if (!el) return;

  if (orders.length === 0) {
    el.innerHTML = '<p class="text-muted text-center py-3">Belum ada pesanan.</p>';
    return;
  }

  el.innerHTML = orders.map(o => `
    <div class="d-flex justify-content-between align-items-center border-bottom py-2">
      <div>
        <div class="fw-semibold small">${escapeHtml(o.namaPemesan)}</div>
        <div class="text-muted" style="font-size:.78rem;">${formatRupiah(o.totalHarga)}</div>
      </div>
      <span class="badge-status badge-${o.status}">${statusLabel(o.status)}</span>
    </div>`).join('');
}

function renderRecentMenus(menus) {
  const el = document.getElementById('recentMenus');
  if (!el) return;

  if (menus.length === 0) {
    el.innerHTML = '<p class="text-muted text-center py-3">Belum ada menu.</p>';
    return;
  }

  el.innerHTML = menus.map(m => `
    <div class="d-flex align-items-center gap-2 border-bottom py-2">
      <div class="admin-menu-img-placeholder flex-shrink-0">
        ${m.kategori === 'minuman' ? '🥤' : '🍽️'}
      </div>
      <div class="flex-grow-1 min-width-0">
        <div class="fw-semibold small text-truncate">${escapeHtml(m.nama)}</div>
        <div class="text-primary" style="font-size:.82rem;">${formatRupiah(m.harga)}</div>
      </div>
      <span class="badge ${m.tersedia ? 'bg-success' : 'bg-secondary'}" style="font-size:.7rem;">
        ${m.tersedia ? 'Tersedia' : 'Habis'}
      </span>
    </div>`).join('');
}

// ==================== MENU MANAGEMENT ====================
async function loadAdminMenus() {
  const tbody = document.getElementById('menuTableBody');
  if (!tbody) return;

  tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4"><div class="spinner-border text-primary"></div></td></tr>`;

  const { ok, data } = await apiFetch('/menu');
  if (!ok || !data.success) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-danger">${data.message}</td></tr>`;
    return;
  }

  allAdminMenus = data.data;
  renderMenuTable();
}

function renderMenuTable() {
  const tbody = document.getElementById('menuTableBody');
  if (!tbody) return;

  let filtered = allAdminMenus;
  if (currentMenuFilter !== 'semua') filtered = filtered.filter(m => m.kategori === currentMenuFilter);

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">Tidak ada menu ditemukan.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(menu => {
    const imgSrc = getMenuImage(menu.gambar);
    const emoji = getMenuEmoji(menu.nama, menu.kategori);
    const imgHTML = imgSrc
      ? `<img src="${imgSrc}" class="admin-menu-img" alt="${escapeHtml(menu.nama)}" onerror="this.outerHTML='<div class=\\'admin-menu-img-placeholder\\'>${emoji}</div>'" />`
      : `<div class="admin-menu-img-placeholder">${emoji}</div>`;

    return `
      <tr>
        <td class="ps-4">${imgHTML}</td>
        <td>
          <div class="fw-semibold">${escapeHtml(menu.nama)}</div>
          <div class="text-muted small text-truncate" style="max-width:200px;">${escapeHtml(menu.deskripsi)}</div>
        </td>
        <td>
          <span class="badge ${menu.kategori === 'makanan' ? 'bg-warning text-dark' : 'bg-info text-dark'}">
            ${menu.kategori === 'makanan' ? '🍽️ Makanan' : '🥤 Minuman'}
          </span>
        </td>
        <td class="fw-semibold text-primary">${formatRupiah(menu.harga)}</td>
        <td>
          <div class="form-check form-switch mb-0">
            <input class="form-check-input" type="checkbox" ${menu.tersedia ? 'checked' : ''}
              onchange="toggleTersedia('${menu._id}', this.checked)" />
          </div>
        </td>
        <td class="text-center pe-4">
          <button class="btn btn-sm btn-outline-primary me-1" onclick="openEditMenuModal('${menu._id}')" title="Edit">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger" onclick="confirmDelete('${menu._id}')" title="Hapus">
            <i class="bi bi-trash3"></i>
          </button>
        </td>
      </tr>`;
  }).join('');
}

function filterAdminMenu(filter, btn) {
  currentMenuFilter = filter;
  document.querySelectorAll('#tab-menu .btn-filter').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderMenuTable();
}

async function toggleTersedia(menuId, tersedia) {
  const { ok, data } = await apiFetch(`/menu/${menuId}`, {
    method: 'PUT',
    body: JSON.stringify({ tersedia: tersedia.toString() }),
  });
  if (!ok || !data.success) {
    showToast(data.message || 'Gagal mengubah status', 'danger');
    loadAdminMenus();
    return;
  }
  const menu = allAdminMenus.find(m => m._id === menuId);
  if (menu) menu.tersedia = tersedia;
  showToast(`Status menu diubah`, 'success');
}

// ==================== MENU MODAL ====================
function openAddMenuModal() {
  currentEditId = null;
  document.getElementById('menuModalTitle').textContent = 'Tambah Menu Baru';
  document.getElementById('menuForm').reset();
  document.getElementById('menuId').value = '';
  document.getElementById('imagePreview').classList.add('d-none');
  document.getElementById('imageUploadPlaceholder').style.display = 'block';
  document.getElementById('tersediaField').style.display = 'none';
}

function openEditMenuModal(menuId) {
  const menu = allAdminMenus.find(m => m._id === menuId);
  if (!menu) return;

  currentEditId = menuId;
  document.getElementById('menuModalTitle').textContent = 'Edit Menu';
  document.getElementById('menuId').value = menuId;
  document.getElementById('menuNama').value = menu.nama;
  document.getElementById('menuKategori').value = menu.kategori;
  document.getElementById('menuHarga').value = menu.harga;
  document.getElementById('menuDeskripsi').value = menu.deskripsi;
  document.getElementById('menuTersedia').checked = menu.tersedia;
  document.getElementById('tersediaField').style.display = 'block';

  const preview = document.getElementById('imagePreview');
  const placeholder = document.getElementById('imageUploadPlaceholder');
  const imgSrc = getMenuImage(menu.gambar);
  if (imgSrc) {
    preview.src = imgSrc;
    preview.classList.remove('d-none');
    placeholder.style.display = 'none';
  } else {
    preview.classList.add('d-none');
    placeholder.style.display = 'block';
  }

  bootstrap.Modal.getOrCreateInstance(document.getElementById('menuModal')).show();
}

async function saveMenu() {
  const nama = document.getElementById('menuNama')?.value.trim();
  const kategori = document.getElementById('menuKategori')?.value;
  const harga = document.getElementById('menuHarga')?.value;
  const deskripsi = document.getElementById('menuDeskripsi')?.value.trim();
  const gambarFile = document.getElementById('menuGambar')?.files[0];

  if (!nama || !kategori || !harga || !deskripsi) {
    showToast('Lengkapi semua field yang wajib diisi!', 'danger');
    return;
  }

  const saveBtn = document.getElementById('saveMenuBtn');
  const originalText = saveBtn.innerHTML;
  saveBtn.disabled = true;
  saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Menyimpan...';

  const formData = new FormData();
  formData.append('nama', nama);
  formData.append('kategori', kategori);
  formData.append('harga', harga);
  formData.append('deskripsi', deskripsi);
  if (gambarFile) formData.append('gambar', gambarFile);

  if (currentEditId) {
    const tersedia = document.getElementById('menuTersedia')?.checked;
    formData.append('tersedia', tersedia.toString());
  }

  const isEdit = !!currentEditId;
  const endpoint = isEdit ? `/menu/${currentEditId}` : '/menu';
  const method = isEdit ? 'PUT' : 'POST';

  let ok, data;
  try {
    const res = await fetch(API_URL + endpoint, { method, body: formData });
    const json = await res.json();
    ok = res.ok;
    data = json;
  } catch (err) {
    ok = false;
    data = { message: 'Koneksi ke server gagal' };
  }

  saveBtn.disabled = false;
  saveBtn.innerHTML = originalText;

  if (!ok || !data.success) {
    showToast(data.message || 'Gagal menyimpan menu', 'danger');
    return;
  }

  bootstrap.Modal.getInstance(document.getElementById('menuModal')).hide();
  showToast(`Menu berhasil ${isEdit ? 'diperbarui' : 'ditambahkan'}!`, 'success');
  loadAdminMenus();
  loadDashboard();
}

// ==================== DELETE MENU ====================
function confirmDelete(menuId) {
  deleteMenuId = menuId;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('deleteModal')).show();
}

function initDeleteConfirm() {
  document.getElementById('confirmDeleteBtn')?.addEventListener('click', async () => {
    if (!deleteMenuId) return;

    const { ok, data } = await apiFetch(`/menu/${deleteMenuId}`, { method: 'DELETE' });
    bootstrap.Modal.getInstance(document.getElementById('deleteModal')).hide();

    if (!ok || !data.success) {
      showToast(data.message || 'Gagal menghapus menu', 'danger');
      return;
    }
    showToast('Menu berhasil dihapus!', 'success');
    deleteMenuId = null;
    loadAdminMenus();
    loadDashboard();
  });
}

// ==================== IMAGE UPLOAD PREVIEW ====================
function initImageUpload() {
  const area = document.getElementById('imageUploadArea');
  const input = document.getElementById('menuGambar');
  const preview = document.getElementById('imagePreview');
  const placeholder = document.getElementById('imageUploadPlaceholder');

  if (!area || !input) return;

  area.addEventListener('click', () => input.click());

  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      preview.src = e.target.result;
      preview.classList.remove('d-none');
      if (placeholder) placeholder.style.display = 'none';
    };
    reader.readAsDataURL(file);
  });

  // Drag and drop
  area.addEventListener('dragover', (e) => { e.preventDefault(); area.style.borderColor = 'var(--primary)'; });
  area.addEventListener('dragleave', () => { area.style.borderColor = '#dee2e6'; });
  area.addEventListener('drop', (e) => {
    e.preventDefault();
    area.style.borderColor = '#dee2e6';
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const dt = new DataTransfer();
      dt.items.add(file);
      input.files = dt.files;
      input.dispatchEvent(new Event('change'));
    }
  });
}

// ==================== ORDERS ====================
async function loadOrders() {
  const tbody = document.getElementById('orderTableBody');
  if (!tbody) return;

  tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4"><div class="spinner-border text-primary"></div></td></tr>`;

  const { ok, data } = await apiFetch('/orders');
  if (!ok || !data.success) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-danger">${data.message}</td></tr>`;
    return;
  }

  allOrders = data.data;
  renderOrderTable();
}

function renderOrderTable() {
  const tbody = document.getElementById('orderTableBody');
  if (!tbody) return;

  let filtered = allOrders;
  if (currentOrderFilter !== 'semua') filtered = filtered.filter(o => o.status === currentOrderFilter);

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">Tidak ada pesanan.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(order => `
    <tr>
      <td class="ps-4">
        <div class="fw-semibold small text-primary">#${order._id.slice(-8).toUpperCase()}</div>
        <div class="text-muted" style="font-size:.75rem;">${new Date(order.createdAt).toLocaleDateString('id-ID', {day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}</div>
      </td>
      <td>
        <div class="fw-semibold">${escapeHtml(order.namaPemesan)}</div>
        <div class="text-muted small">${escapeHtml(order.telepon)}</div>
      </td>
      <td class="fw-bold text-primary">${formatRupiah(order.totalHarga)}</td>
      <td><span class="badge-status badge-${order.statusPembayaran === 'paid' ? 'paid' : 'unpaid'}">${order.statusPembayaran === 'paid' ? '✓ Lunas' : '✗ Belum Bayar'}</span></td>
      <td>
        <select class="form-select form-select-sm" onchange="updateStatus('${order._id}', this.value)" style="min-width:120px;">
          ${['pending','confirmed','processing','completed','cancelled'].map(s =>
            `<option value="${s}" ${order.status === s ? 'selected' : ''}>${statusLabel(s)}</option>`
          ).join('')}
        </select>
      </td>
      <td class="text-center pe-4">
        <button class="btn btn-sm btn-outline-primary" onclick="showOrderDetail('${order._id}')">
          <i class="bi bi-eye"></i>
        </button>
      </td>
    </tr>`).join('');
}

function filterOrders(filter, btn) {
  currentOrderFilter = filter;
  document.querySelectorAll('#tab-orders .btn-filter').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderOrderTable();
}

async function updateStatus(orderId, status) {
  const { ok, data } = await apiFetch(`/orders/${orderId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
  if (!ok || !data.success) {
    showToast(data.message || 'Gagal mengubah status', 'danger');
    return;
  }
  const order = allOrders.find(o => o._id === orderId);
  if (order) order.status = status;
  showToast(`Status pesanan diubah ke "${statusLabel(status)}"`, 'success');
}

function showOrderDetail(orderId) {
  const order = allOrders.find(o => o._id === orderId);
  if (!order) return;

  const body = document.getElementById('orderDetailBody');
  body.innerHTML = `
    <div class="row g-3 mb-3">
      <div class="col-md-6">
        <small class="text-muted d-block">ID Pesanan</small>
        <strong class="text-primary">#${order._id.slice(-8).toUpperCase()}</strong>
      </div>
      <div class="col-md-6">
        <small class="text-muted d-block">Tanggal</small>
        <strong>${new Date(order.createdAt).toLocaleString('id-ID')}</strong>
      </div>
      <div class="col-md-6">
        <small class="text-muted d-block">Nama Pemesan</small>
        <strong>${escapeHtml(order.namaPemesan)}</strong>
      </div>
      <div class="col-md-6">
        <small class="text-muted d-block">Telepon</small>
        <strong>${escapeHtml(order.telepon)}</strong>
      </div>
      <div class="col-12">
        <small class="text-muted d-block">Alamat</small>
        <strong>${escapeHtml(order.alamat)}</strong>
      </div>
      ${order.catatan ? `<div class="col-12"><small class="text-muted d-block">Catatan</small><strong>${escapeHtml(order.catatan)}</strong></div>` : ''}
    </div>

    <h6 class="fw-bold border-top pt-3 mb-3">Item Pesanan</h6>
    <div class="table-responsive mb-3">
      <table class="table table-sm">
        <thead><tr><th>Menu</th><th class="text-center">Qty</th><th class="text-end">Harga</th><th class="text-end">Subtotal</th></tr></thead>
        <tbody>
          ${order.items.map(item => `
            <tr>
              <td>${escapeHtml(item.nama)}</td>
              <td class="text-center">${item.jumlah}</td>
              <td class="text-end">${formatRupiah(item.harga)}</td>
              <td class="text-end fw-semibold">${formatRupiah(item.subtotal)}</td>
            </tr>`).join('')}
        </tbody>
        <tfoot>
          <tr class="table-light">
            <td colspan="3" class="text-end fw-bold">TOTAL</td>
            <td class="text-end fw-bold text-primary">${formatRupiah(order.totalHarga)}</td>
          </tr>
        </tfoot>
      </table>
    </div>

    <div class="row g-2">
      <div class="col-6">
        <div class="p-3 bg-light rounded-3">
          <small class="text-muted d-block">Metode Pembayaran</small>
          <strong>${{ cash: 'Tunai', transfer: 'Transfer Bank', ewallet: 'E-Wallet' }[order.metodePembayaran] || order.metodePembayaran}</strong>
        </div>
      </div>
      <div class="col-6">
        <div class="p-3 bg-light rounded-3">
          <small class="text-muted d-block">Status Pembayaran</small>
          <span class="badge-status badge-${order.statusPembayaran === 'paid' ? 'paid' : 'unpaid'}">${order.statusPembayaran === 'paid' ? '✓ Lunas' : '✗ Belum Bayar'}</span>
        </div>
      </div>
      <div class="col-6">
        <div class="p-3 bg-light rounded-3">
          <small class="text-muted d-block">Status Pesanan</small>
          <span class="badge-status badge-${order.status}">${statusLabel(order.status)}</span>
        </div>
      </div>
      ${order.nomorPembayaran ? `
      <div class="col-6">
        <div class="p-3 bg-light rounded-3">
          <small class="text-muted d-block">No. Pembayaran</small>
          <strong class="small">${order.nomorPembayaran}</strong>
        </div>
      </div>` : ''}
    </div>`;

  bootstrap.Modal.getOrCreateInstance(document.getElementById('orderDetailModal')).show();
}

// ==================== HELPERS ====================
function statusLabel(status) {
  const labels = {
    pending: 'Pending',
    confirmed: 'Dikonfirmasi',
    processing: 'Diproses',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
    paid: 'Lunas',
    unpaid: 'Belum Bayar',
  };
  return labels[status] || status;
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
