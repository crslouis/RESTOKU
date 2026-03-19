// ==================== MENU PAGE ====================
let allMenus = [];
let currentFilter = 'semua';
let currentSearch = '';
let isGridView = true;
let selectedMenuForModal = null;

document.addEventListener('DOMContentLoaded', () => {
  loadMenus();
  initSearch();
  initViewToggle();
});

async function loadMenus() {
  const grid = document.getElementById('menuGrid');
  const loading = document.getElementById('menuLoading');
  const empty = document.getElementById('menuEmpty');

  grid.innerHTML = `<div class="col-12 text-center py-5" id="menuLoading">
    <div class="spinner-border text-primary" style="width:3rem;height:3rem;" role="status"></div>
    <p class="mt-3 text-muted fs-5">Memuat menu...</p>
  </div>`;

  const { ok, data } = await apiFetch('/menu');

  if (!ok || !data.success) {
    grid.innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="empty-state-icon mb-3">⚠️</div>
        <h4 class="text-muted">Gagal Memuat Menu</h4>
        <p class="text-muted">${data.message || 'Pastikan server backend berjalan di port 5000.'}</p>
        <button class="btn btn-primary" onclick="loadMenus()">
          <i class="bi bi-arrow-clockwise me-1"></i>Coba Lagi
        </button>
      </div>`;
    return;
  }

  allMenus = data.data;
  renderMenus();
}

function renderMenus() {
  const grid = document.getElementById('menuGrid');
  const empty = document.getElementById('menuEmpty');
  const countEl = document.getElementById('menuCount');

  let filtered = allMenus;

  if (currentFilter === 'makanan') filtered = filtered.filter(m => m.kategori === 'makanan');
  else if (currentFilter === 'minuman') filtered = filtered.filter(m => m.kategori === 'minuman');
  else if (currentFilter === 'tersedia') filtered = filtered.filter(m => m.tersedia);

  if (currentSearch) {
    const q = currentSearch.toLowerCase();
    filtered = filtered.filter(m =>
      m.nama.toLowerCase().includes(q) || m.deskripsi.toLowerCase().includes(q)
    );
  }

  if (countEl) countEl.textContent = `Menampilkan ${filtered.length} dari ${allMenus.length} menu`;

  if (filtered.length === 0) {
    grid.innerHTML = '';
    if (empty) empty.classList.remove('d-none');
    return;
  }

  if (empty) empty.classList.add('d-none');

  grid.innerHTML = filtered.map(menu => createMenuCard(menu)).join('');
}

function createMenuCard(menu) {
  const imgHTML = createMenuImageHTML(menu.gambar, menu.nama, menu.kategori);
  const categoryLabel = menu.kategori === 'makanan' ? '🍽️ Makanan' : '🥤 Minuman';
  const colClass = isGridView ? 'col-sm-6 col-lg-4' : 'col-12';

  return `
    <div class="${colClass}">
      <div class="menu-card ${!isGridView ? 'flex-row' : ''}">
        <div class="menu-card-img-wrapper ${!isGridView ? 'flex-shrink-0' : ''}" style="${!isGridView ? 'width:120px;height:120px;' : ''}">
          ${imgHTML}
          <span class="menu-badge-category">${categoryLabel}</span>
          ${!menu.tersedia ? '<span class="menu-badge-unavailable">Habis</span>' : ''}
        </div>
        <div class="menu-card-body">
          <h5 class="menu-card-title">${escapeHtml(menu.nama)}</h5>
          <p class="menu-card-desc">${escapeHtml(menu.deskripsi)}</p>
          <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mt-auto">
            <span class="menu-card-price mb-0">${formatRupiah(menu.harga)}</span>
            <div class="d-flex gap-2">
              <button class="btn btn-outline-secondary btn-sm" onclick="showMenuDetail('${menu._id}')" title="Detail">
                <i class="bi bi-eye"></i>
              </button>
              <button class="btn btn-sm btn-add-cart flex-shrink-0" style="width:auto;padding:.4rem 1rem;"
                onclick="addItemToCart('${menu._id}', '${escapeHtml(menu.nama)}', ${menu.harga}, '${menu.gambar}')"
                ${!menu.tersedia ? 'disabled' : ''}>
                <i class="bi bi-cart-plus me-1"></i>${menu.tersedia ? 'Tambah' : 'Habis'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

function showMenuDetail(menuId) {
  const menu = allMenus.find(m => m._id === menuId);
  if (!menu) return;

  selectedMenuForModal = menu;
  const body = document.getElementById('menuDetailBody');
  const detailImg = createMenuImageHTML(menu.gambar, menu.nama, menu.kategori);
  body.innerHTML = `
    <div class="row g-3">
      <div class="col-sm-5">
        <div class="rounded-3 overflow-hidden" style="height:200px;background:#f5f5f5;">
          ${detailImg}
        </div>
      </div>
      <div class="col-sm-7">
        <span class="badge ${menu.kategori === 'makanan' ? 'bg-warning text-dark' : 'bg-info text-dark'} mb-2">
          ${menu.kategori === 'makanan' ? '🍽️ Makanan' : '🥤 Minuman'}
        </span>
        <h4 class="fw-bold">${escapeHtml(menu.nama)}</h4>
        <p class="text-muted">${escapeHtml(menu.deskripsi)}</p>
        <h5 class="text-primary fw-bold">${formatRupiah(menu.harga)}</h5>
        <span class="badge ${menu.tersedia ? 'bg-success' : 'bg-danger'}">
          ${menu.tersedia ? '✓ Tersedia' : '✗ Habis'}
        </span>
      </div>
    </div>`;

  const addBtn = document.getElementById('modalAddToCart');
  if (addBtn) {
    addBtn.disabled = !menu.tersedia;
    addBtn.onclick = () => {
      addItemToCart(menu._id, menu.nama, menu.harga, menu.gambar);
      bootstrap.Modal.getInstance(document.getElementById('menuDetailModal')).hide();
    };
  }

  bootstrap.Modal.getOrCreateInstance(document.getElementById('menuDetailModal')).show();
}

function addItemToCart(menuId, nama, harga, gambar) {
  addToCart({ menuId, nama, harga, gambar, jumlah: 1 });
}

// ==================== FILTER ====================
document.querySelectorAll('[data-filter]').forEach(btn => {
  btn.addEventListener('click', function () {
    document.querySelectorAll('[data-filter]').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    currentFilter = this.dataset.filter;
    renderMenus();
  });
});

function resetFilter() {
  currentFilter = 'semua';
  currentSearch = '';
  document.querySelectorAll('[data-filter]').forEach(b => b.classList.remove('active'));
  document.querySelector('[data-filter="semua"]')?.classList.add('active');
  const searchInput = document.getElementById('searchInput');
  if (searchInput) searchInput.value = '';
  renderMenus();
}

// ==================== SEARCH ====================
function initSearch() {
  const input = document.getElementById('searchInput');
  if (!input) return;
  let debounceTimer;
  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      currentSearch = input.value.trim();
      renderMenus();
    }, 300);
  });
}

// ==================== VIEW TOGGLE ====================
function initViewToggle() {
  document.getElementById('viewGrid')?.addEventListener('click', function () {
    isGridView = true;
    this.classList.add('active');
    document.getElementById('viewList')?.classList.remove('active');
    renderMenus();
  });

  document.getElementById('viewList')?.addEventListener('click', function () {
    isGridView = false;
    this.classList.add('active');
    document.getElementById('viewGrid')?.classList.remove('active');
    renderMenus();
  });
}

// ==================== HELPER ====================
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
