// ==================== HOME PAGE ====================

document.addEventListener('DOMContentLoaded', () => {
  loadFeaturedMenu();
});

async function loadFeaturedMenu() {
  const grid = document.getElementById('featuredMenuGrid');
  const loading = document.getElementById('menuLoading');
  if (!grid) return;

  const { ok, data } = await apiFetch('/menu?tersedia=true');

  if (loading) loading.remove();

  if (!ok || !data.success) {
    grid.innerHTML = `
      <div class="col-12 text-center py-4">
        <p class="text-muted">Gagal memuat menu. Pastikan server berjalan di port 5000.</p>
        <a href="menu.html" class="btn btn-outline-primary">Coba Lagi</a>
      </div>`;
    return;
  }

  const menus = data.data.slice(0, 6); // Show only 6 featured items

  if (menus.length === 0) {
    grid.innerHTML = `
      <div class="col-12 text-center py-4">
        <p class="text-muted">Belum ada menu tersedia.</p>
      </div>`;
    return;
  }

  grid.innerHTML = menus.map(menu => createMenuCard(menu)).join('');
}

function createMenuCard(menu) {
  const imgHTML = createMenuImageHTML(menu.gambar, menu.nama, menu.kategori);
  const categoryLabel = menu.kategori === 'makanan' ? '🍽️ Makanan' : '🥤 Minuman';

  return `
    <div class="col-sm-6 col-lg-4">
      <div class="menu-card">
        <div class="menu-card-img-wrapper">
          ${imgHTML}
          <span class="menu-badge-category">${categoryLabel}</span>
          ${!menu.tersedia ? '<span class="menu-badge-unavailable">Habis</span>' : ''}
        </div>
        <div class="menu-card-body">
          <h5 class="menu-card-title">${escapeHtml(menu.nama)}</h5>
          <p class="menu-card-desc">${escapeHtml(menu.deskripsi)}</p>
          <div class="menu-card-price">${formatRupiah(menu.harga)}</div>
          <button class="btn-add-cart" onclick="addItemToCart('${menu._id}', '${escapeHtml(menu.nama)}', ${menu.harga}, '${menu.gambar}')" ${!menu.tersedia ? 'disabled' : ''}>
            <i class="bi bi-cart-plus me-2"></i>${menu.tersedia ? 'Tambah ke Keranjang' : 'Tidak Tersedia'}
          </button>
        </div>
      </div>
    </div>`;
}

function addItemToCart(menuId, nama, harga, gambar) {
  addToCart({ menuId, nama, harga, gambar, jumlah: 1 });
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
