// ==================== CHECKOUT PAGE ====================
let currentStep = 1;
let currentOrderId = null;
let currentOrderTotal = 0;
const ORDER_DRAFT_KEY = 'restoKuOrderDraft';
const PAYMENT_KEY = 'restoKuLastPayment';

document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  initCheckoutForm();
  initKembalianCalc();
  initPaymentMethodRadios();
});

// ==================== STEP NAVIGATION ====================
// FIX: Bootstrap d-none menggunakan display:none !important yang mengoverride
// style.display. Solusi: pakai classList.add/remove('d-none') bukan style.display
function goToStep(step) {
  // Validate before proceeding
  if (step === 2 && getCart().length === 0) {
    showToast('Keranjang Anda kosong! Tambahkan menu terlebih dahulu.', 'danger');
    return;
  }

  currentStep = step;

  // ✅ FIXED: Hapus d-none untuk step aktif, tambahkan untuk yang lain
  const steps = ['cartStep', 'checkoutStep', 'paymentStep', 'successStep'];
  steps.forEach((id, idx) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (idx + 1 === step) {
      el.classList.remove('d-none');
      el.style.display = 'block';
    } else {
      el.classList.add('d-none');
      el.style.display = '';
    }
  });

  // Update step indicators
  for (let i = 1; i <= 4; i++) {
    const indicator = document.getElementById(`step${i}Indicator`);
    if (indicator) {
      indicator.classList.remove('active', 'completed');
      if (i < step) indicator.classList.add('completed');
      if (i === step) indicator.classList.add('active');
    }
  }

  // Update checkout total display
  if (step === 2) {
    const totalEl = document.getElementById('checkoutTotal');
    if (totalEl) totalEl.textContent = formatRupiah(getCartTotal());
  }

  // Update payment total display + panels
  if (step === 3) {
    const total = currentOrderTotal || getCartTotal();
    currentOrderTotal = total; // Pastikan selalu terisi
    const totalEl = document.getElementById('paymentTotal');
    if (totalEl) totalEl.textContent = formatRupiah(total);

    // Set nilai default jumlah bayar = total
    const jumlahBayarInput = document.getElementById('jumlahBayar');
    if (jumlahBayarInput) {
      jumlahBayarInput.min = total;
      jumlahBayarInput.value = total;
      jumlahBayarInput.dispatchEvent(new Event('input'));
    }

    refreshPaymentPanels();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==================== RENDER CART ====================
function renderCart() {
  const cart = getCart();
  const emptyCart = document.getElementById('emptyCart');
  const cartContent = document.getElementById('cartContent');
  const cartList = document.getElementById('cartItemsList');
  const summaryItems = document.getElementById('summaryItems');
  const summarySubtotal = document.getElementById('summarySubtotal');
  const summaryTotal = document.getElementById('summaryTotal');

  if (!cartList) return;

  if (cart.length === 0) {
    if (emptyCart) emptyCart.classList.remove('d-none');
    if (cartContent) cartContent.classList.add('d-none');
    return;
  }

  if (emptyCart) emptyCart.classList.add('d-none');
  if (cartContent) cartContent.classList.remove('d-none');

  // Render cart items
  cartList.innerHTML = cart.map(item => {
    return `
      <div class="cart-item" id="cartItem-${item.menuId}">
        <div class="cart-item-img">
          <span style="font-size:2rem;">🍽️</span>
        </div>
        <div class="cart-item-info">
          <div class="cart-item-name">${escapeHtml(item.nama)}</div>
          <div class="cart-item-price">${formatRupiah(item.harga)} / porsi</div>
        </div>
        <div class="qty-control">
          <button class="qty-btn" onclick="changeQty('${item.menuId}', -1)">−</button>
          <span class="qty-display" id="qty-${item.menuId}">${item.jumlah}</span>
          <button class="qty-btn" onclick="changeQty('${item.menuId}', 1)">+</button>
        </div>
        <div class="cart-item-subtotal">${formatRupiah(item.subtotal)}</div>
        <button class="btn-remove-item" onclick="removeItem('${item.menuId}')" title="Hapus">
          <i class="bi bi-trash3"></i>
        </button>
      </div>`;
  }).join('');

  // Summary items
  if (summaryItems) {
    summaryItems.innerHTML = cart.map(item => `
      <div class="d-flex justify-content-between mb-2">
        <span class="text-muted small">${escapeHtml(item.nama)} x${item.jumlah}</span>
        <span class="small">${formatRupiah(item.subtotal)}</span>
      </div>`).join('');
  }

  const total = getCartTotal();
  if (summarySubtotal) summarySubtotal.textContent = formatRupiah(total);
  if (summaryTotal) summaryTotal.textContent = formatRupiah(total);
}

function changeQty(menuId, delta) {
  updateCartQty(menuId, delta);
  renderCart();
}

function removeItem(menuId) {
  removeFromCart(menuId);
  renderCart();
  showToast('Item dihapus dari keranjang', 'warning');
}

// ==================== CHECKOUT FORM ====================
function initCheckoutForm() {
  const form = document.getElementById('checkoutForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    await submitOrder();
  });
}

function submitOrder() {
  const cart = getCart();
  if (cart.length === 0) {
    showToast('Keranjang kosong!', 'danger');
    return;
  }

  const namaPemesan = document.getElementById('namaPemesan')?.value.trim();
  const teleponRaw = document.getElementById('telepon')?.value.trim();
  const telepon = '0' + (teleponRaw || '').replace(/\D/g, '');
  const alamat = document.getElementById('alamat')?.value.trim();
  const catatan = document.getElementById('catatan')?.value.trim() || '';

  if (!namaPemesan || !teleponRaw || !alamat) {
    showToast('Lengkapi semua data yang wajib diisi!', 'danger');
    return;
  }

  const submitBtn = document.querySelector('#checkoutForm button[type="submit"]');
  const originalText = submitBtn?.innerHTML;
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Memproses...';
  }

  // ✅ Simpan draft order ke localStorage - TIDAK perlu backend
  const draft = {
    namaPemesan,
    telepon,
    alamat,
    catatan,
    items: cart.map(item => ({
      menuId: item.menuId,
      nama: item.nama,
      harga: item.harga,
      jumlah: item.jumlah,
      subtotal: item.subtotal,
      gambar: item.gambar || '',
      kategori: item.kategori || '',
    })),
    totalHarga: getCartTotal(),
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(ORDER_DRAFT_KEY, JSON.stringify(draft));

  // Set total dari localStorage (tidak perlu backend)
  currentOrderId = null;
  currentOrderTotal = draft.totalHarga;

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }

  // Coba kirim ke backend jika ada (opsional, tidak blocking)
  apiFetch('/orders', {
    method: 'POST',
    body: JSON.stringify({
      namaPemesan, telepon, alamat, catatan,
      metodePembayaran: 'cash',
      items: cart.map(item => ({ menuId: item.menuId, nama: item.nama, jumlah: item.jumlah })),
    }),
  }).then(({ ok, data }) => {
    if (ok && data.success) {
      currentOrderId = data.data._id;
      currentOrderTotal = data.data.totalHarga;
    }
  }).catch(() => { /* backend tidak tersedia, lanjut offline */ });

  goToStep(3);
}

// ==================== PAYMENT METHOD UI ====================
function initPaymentMethodRadios() {
  document.querySelectorAll('input[name="metodePembayaran"]').forEach(r => {
    r.addEventListener('change', () => {
      localStorage.setItem('restoKuPaymentMethod', getSelectedPaymentMethod());
      refreshPaymentPanels();
    });
  });
}

function getSelectedPaymentMethod() {
  return document.querySelector('input[name="metodePembayaran"]:checked')?.value || 'cash';
}

function refreshPaymentPanels() {
  const method = getSelectedPaymentMethod();
  document.getElementById('cashPanel')?.classList.toggle('d-none', method !== 'cash');
  document.getElementById('transferPanel')?.classList.toggle('d-none', method !== 'transfer');
  document.getElementById('ewalletPanel')?.classList.toggle('d-none', method !== 'ewallet');

  const payBtn = document.getElementById('processPaymentBtn');
  if (payBtn) {
    payBtn.innerHTML =
      method === 'cash'
        ? '<i class="bi bi-check2-circle me-2"></i>Bayar Sekarang'
        : '<i class="bi bi-check2-circle me-2"></i>Konfirmasi Pembayaran';
  }
}

// ==================== KEMBALIAN CALCULATION ====================
function initKembalianCalc() {
  const input = document.getElementById('jumlahBayar');
  const box = document.getElementById('kembalianBox');
  const amount = document.getElementById('kembalianAmount');

  if (!input) return;

  input.addEventListener('input', () => {
    const bayar = Number(input.value);
    if (!box || !amount) return;

    if (bayar >= currentOrderTotal && currentOrderTotal > 0) {
      const kembalian = bayar - currentOrderTotal;
      box.classList.remove('d-none');
      amount.textContent = formatRupiah(kembalian);
    } else {
      box.classList.add('d-none');
    }
  });
}

// ==================== PROCESS PAYMENT ====================
function processPayment() {
  // ✅ Validasi: cek apakah metode pembayaran sudah dipilih
  const metodePembayaran = getSelectedPaymentMethod();

  if (!metodePembayaran) {
    alert('Pilih metode pembayaran');
    return;
  }

  const jumlahBayarEl = document.getElementById('jumlahBayar');
  const jumlahBayar = metodePembayaran === 'cash' ? Number(jumlahBayarEl?.value || 0) : currentOrderTotal;

  if (metodePembayaran === 'cash' && jumlahBayar < currentOrderTotal) {
    showToast(`Jumlah pembayaran kurang. Total: ${formatRupiah(currentOrderTotal)}`, 'danger');
    return;
  }

  const payBtn = document.getElementById('processPaymentBtn');
  if (payBtn) {
    payBtn.disabled = true;
    payBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Memproses...';
  }

  // ✅ Ambil draft order dari localStorage - TIDAK perlu backend
  const draft = safeParse(localStorage.getItem(ORDER_DRAFT_KEY)) || {};
  const paymentRecord = {
    paymentId: `PAY-${Date.now()}`,
    orderId: currentOrderId || `LOCAL-${Date.now()}`,
    namaPemesan: draft.namaPemesan || '-',
    totalHarga: currentOrderTotal,
    metodePembayaran,
    jumlahBayar,
    kembalian: Math.max(0, jumlahBayar - currentOrderTotal),
    createdAt: new Date().toISOString(),
  };

  // Simpan ke localStorage
  localStorage.setItem(PAYMENT_KEY, JSON.stringify(paymentRecord));
  localStorage.setItem('restoKuPaymentMethod', metodePembayaran);

  // Coba kirim ke backend jika ada order ID (tidak blocking)
  if (currentOrderId) {
    apiFetch('/payment', {
      method: 'POST',
      body: JSON.stringify({ orderId: currentOrderId, jumlahBayar }),
    }).catch(() => { /* abaikan jika backend tidak ada */ });
  }

  // ✅ Langsung tampilkan sukses (sesuai permintaan: alert "Pembayaran berhasil")
  setTimeout(() => {
    if (payBtn) {
      payBtn.disabled = false;
      payBtn.innerHTML = '<i class="bi bi-check2-circle me-2"></i>Bayar Sekarang';
    }
    alert('Pembayaran berhasil');
    showSuccessStep(paymentRecord);
    clearCart();
    goToStep(4);
  }, 800);
}

// ==================== SUCCESS STEP ====================
function showSuccessStep(paymentData) {
  const detailEl = document.getElementById('successDetails');
  if (!detailEl) return;

  const metodeName = { cash: 'Tunai', transfer: 'Transfer Bank', ewallet: 'E-Wallet' };

  detailEl.innerHTML = `
    <div class="row g-3">
      <div class="col-12">
        <small class="text-muted d-block">Nama Pelanggan</small>
        <strong>${escapeHtml(paymentData.namaPemesan || '')}</strong>
      </div>
      <div class="col-6">
        <small class="text-muted d-block">Total Bayar</small>
        <strong>${formatRupiah(paymentData.totalHarga)}</strong>
      </div>
      <div class="col-6">
        <small class="text-muted d-block">Metode</small>
        <strong>${metodeName[paymentData.metodePembayaran] || paymentData.metodePembayaran}</strong>
      </div>
      <div class="col-12">
        <div class="alert alert-info mb-0">
          Pesanan Anda sedang diproses.
        </div>
      </div>
      ${paymentData.kembalian > 0 ? `
      <div class="col-12">
        <small class="text-muted d-block">Kembalian</small>
        <strong class="text-success fs-5">${formatRupiah(paymentData.kembalian)}</strong>
      </div>` : ''}
    </div>`;
}

// ==================== HELPER ====================
function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeParse(str) {
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
}

// Init first step
goToStep(1);
