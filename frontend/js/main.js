// ==================== CONFIG ====================
// Gunakan backend tetap di http://localhost:5000 untuk semua panggilan API,
// supaya tetap jalan walau frontend dibuka dari Live Server (127.0.0.1:5500) atau file://
const API_URL = 'http://localhost:5000/api';
const IMG_URL = 'http://localhost:5000/uploads/';
const CART_KEY = 'restoKuCart';

// ==================== NAVBAR SCROLL ====================
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('mainNavbar');
  if (navbar) {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }
});

// ==================== FORMAT RUPIAH ====================
function formatRupiah(amount) {
  return 'Rp' + Number(amount).toLocaleString('id-ID');
}

// ==================== TOAST NOTIFICATION ====================
function showToast(message, type = 'success') {
  const toastEl = document.getElementById('toastMsg');
  const toastText = document.getElementById('toastText');
  if (!toastEl || !toastText) return;

  toastEl.className = `toast align-items-center text-white border-0 bg-${type}`;
  toastText.textContent = message;

  const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3000 });
  toast.show();
}

// ==================== CART OPERATIONS ====================
function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartUI();
}

function addToCart(item) {
  const cart = getCart();
  const existing = cart.find(c => c.menuId === item.menuId);
  if (existing) {
    existing.jumlah += item.jumlah || 1;
    existing.subtotal = existing.harga * existing.jumlah;
  } else {
    item.jumlah = item.jumlah || 1;
    item.subtotal = item.harga * item.jumlah;
    cart.push(item);
  }
  saveCart(cart);
  showToast(`"${item.nama}" ditambahkan ke keranjang! 🛒`, 'success');
}

function removeFromCart(menuId) {
  const cart = getCart().filter(item => item.menuId !== menuId);
  saveCart(cart);
}

function updateCartQty(menuId, delta) {
  const cart = getCart();
  const item = cart.find(c => c.menuId === menuId);
  if (!item) return;

  item.jumlah += delta;
  if (item.jumlah <= 0) {
    removeFromCart(menuId);
    return;
  }
  item.subtotal = item.harga * item.jumlah;
  saveCart(cart);
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartUI();
}

function getCartTotal() {
  return getCart().reduce((sum, item) => sum + item.subtotal, 0);
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.jumlah, 0);
}

// ==================== CART UI UPDATE ====================
function updateCartUI() {
  const count = getCartCount();

  const cartBadge = document.getElementById('cartBadge');
  if (cartBadge) {
    cartBadge.textContent = count;
    cartBadge.style.display = count > 0 ? 'flex' : 'none';
  }

  const floatingCart = document.getElementById('floatingCart');
  const floatingBadge = document.getElementById('floatingCartBadge');
  if (floatingCart) floatingCart.style.display = count > 0 ? 'flex' : 'none';
  if (floatingBadge) floatingBadge.textContent = count;
}

// ==================== IMAGE HELPER ====================
function getMenuImage(gambar) {
  if (!gambar || gambar === 'default-food.jpg') return null;
  // Support both full URLs (http/https) and local filenames
  if (gambar.startsWith('http://') || gambar.startsWith('https://')) return gambar;
  return IMG_URL + gambar;
}

function getMenuEmoji(nama = '', kategori = '') {
  const n = (nama + ' ' + kategori).toLowerCase();
  if (n.includes('jus') || n.includes('minuman') || n.includes('juice')) {
    if (n.includes('alpukat')) return '🥑';
    if (n.includes('mangga')) return '🥭';
    if (n.includes('jeruk')) return '🍊';
    if (n.includes('strawberry') || n.includes('stroberi')) return '🍓';
    if (n.includes('semangka')) return '🍉';
    if (n.includes('nanas')) return '🍍';
    if (n.includes('jambu')) return '🍈';
    return '🥤';
  }
  if (n.includes('ayam bakar') || n.includes('ikan bakar')) return '🍗';
  if (n.includes('ayam goreng') || n.includes('penyet') || n.includes('karaage')) return '🍗';
  if (n.includes('rendang')) return '🥩';
  if (n.includes('ikan')) return '🐟';
  if (n.includes('telor') || n.includes('telur')) return '🍳';
  if (n.includes('nasi')) return '🍚';
  return '🍽️';
}

function createMenuImageHTML(gambar, alt = 'Menu', kategori = '') {
  const src = getMenuImage(gambar);
  if (src) {
    const emoji = getMenuEmoji(alt, kategori);
    return `<img src="${src}" alt="${alt}" class="menu-card-img"
      onerror="this.outerHTML='<div class=\\'menu-card-img-placeholder\\'>${emoji}</div>'" />`;
  }
  const emoji = getMenuEmoji(alt, kategori);
  return `<div class="menu-card-img-placeholder">${emoji}</div>`;
}

// ==================== API HELPER ====================
async function apiFetch(endpoint, options = {}) {
  try {
    const res = await fetch(API_URL + endpoint, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    });
    const data = await res.json();
    return { ok: res.ok, data };
  } catch (err) {
    console.error('API Error:', err);
    return { ok: false, data: { success: false, message: 'Koneksi ke server gagal. Pastikan server berjalan.' } };
  }
}

// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
});
